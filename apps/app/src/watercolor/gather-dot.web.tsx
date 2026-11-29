import { gatherAt } from "@it/watercolor/gather";
import { PALETTES } from "@it/watercolor/palettes";
import {
  GATHER_SKSL,
  cyclePaletteUniforms,
  gatherUniforms,
  paletteUniforms,
  skslToGlsl,
} from "@it/watercolor/shaders";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { AnimatedPaintedOrb } from "./animated-painted-orb";
import { DOT_TEST_ID, dotAccessibility } from "./types";
import {
  bindFullscreenTriangle,
  buildProgram,
  useWebGlCanvas,
} from "./use-webgl-canvas";

const GLSL = skslToGlsl(GATHER_SKSL);
// With reduced motion: the gathered dot, still.
const STILL_AT_MS = 3600;

export interface GatherDotProps {
  size: number;
  // Without a label the dot is decorative and hidden from assistive tech.
  accessibilityLabel?: string;
}

// The gathering loader on web, drawn with the browser's WebGL (no Skia):
// drops of It's colors gather into one dot, then new drops keep arriving with
// sunrise and dusk colors (packages/watercolor/src/gather.ts). Falls back to
// the painted orb if WebGL is unavailable.
export function GatherDot({ size, accessibilityLabel }: GatherDotProps) {
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  return (
    <View
      style={{ width: size, height: size }}
      pointerEvents="none"
      testID={DOT_TEST_ID}
      {...dotAccessibility(accessibilityLabel)}
    >
      {failed ? (
        <AnimatedPaintedOrb size={size} motion="bloom-once" />
      ) : (
        <GatherCanvas size={size} onFail={onFail} />
      )}
    </View>
  );
}

const contextAttributes: WebGLContextAttributes = {
  alpha: true,
  premultipliedAlpha: true,
  preserveDrawingBuffer: true,
};

function GatherCanvas({ size, onFail }: { size: number; onFail: () => void }) {
  const { canvasRef, prepare } = useWebGlCanvas(contextAttributes);
  const reduce = useReducedMotion();

  useEffect(() => {
    const prepared = prepare(size);
    const program = prepared ? buildProgram(prepared.gl, GLSL) : null;
    if (!prepared || !program) {
      onFail();
      return;
    }
    const { canvas, gl, ratio } = prepared;
    gl.useProgram(program);
    const buffer = bindFullscreenTriangle(gl, program);

    const at = (name: string) => gl.getUniformLocation(program, name);
    const it = paletteUniforms(PALETTES["it-orb"]);
    const guests = [
      paletteUniforms(PALETTES.sunrise),
      paletteUniforms(PALETTES.dusk),
    ];
    gl.uniform2f(at("uSize"), size, size);
    gl.uniform1f(at("uPixelRatio"), ratio);

    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const elapsed = reduce ? STILL_AT_MS : now - start;
      const g = gatherAt(elapsed);
      const u = gatherUniforms(
        it,
        cyclePaletteUniforms(guests, g.guest),
        g.drops,
      );
      for (const [name, value] of Object.entries(u)) {
        if (value.length === 4) gl.uniform4fv(at(name), value);
        else gl.uniform3fv(at(name), value);
      }
      gl.uniform1f(at("uTime"), elapsed / 1000);
      gl.uniform1f(at("uBody"), g.body);
      gl.uniform1f(at("uOpacity"), Math.min(elapsed / 300, 1));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduce) frame = requestAnimationFrame(draw);
    };
    draw(start);
    return () => {
      cancelAnimationFrame(frame);
      // The context stays for the next run (useWebGlCanvas); this run's
      // program and buffer go.
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, [prepare, size, reduce, onFail]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size, display: "block" }}
    />
  );
}
