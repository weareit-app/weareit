import {
  BLOOM_MS,
  SETTLED,
  dotMotionAt,
  type DotMotion,
} from "@it/watercolor/motion";
import { PALETTES, type PaletteId } from "@it/watercolor/palettes";
import {
  DOT_B_GLSL,
  type PaletteUniforms,
  paletteUniforms,
} from "@it/watercolor/shaders";
import { useEffect } from "react";
import { useReducedMotion } from "react-native-reanimated";
import {
  bindFullscreenTriangle,
  buildProgram,
  useWebGlCanvas,
} from "./use-webgl-canvas";

// Dot B drawn with the browser's own WebGL: the same shader as iOS, translated
// from SkSL, so web gets the generated dot for a few KB instead of Skia's
// 3 MB runtime. Calls onFail if WebGL or the shader is unavailable.

const contextAttributes: WebGLContextAttributes = {
  alpha: true,
  premultipliedAlpha: true,
  antialias: false,
  preserveDrawingBuffer: true,
};

export function WebGlDot({
  size,
  palette,
  motion,
  seed,
  onFail,
}: {
  size: number;
  palette: PaletteId;
  motion: DotMotion;
  seed: number;
  onFail: () => void;
}) {
  const { canvasRef, prepare } = useWebGlCanvas(contextAttributes);
  const reduce = useReducedMotion();

  useEffect(() => {
    const prepared = prepare(size);
    const program = prepared ? buildProgram(prepared.gl, DOT_B_GLSL) : null;
    if (!prepared || !program) {
      onFail();
      return;
    }
    const { canvas, gl, ratio } = prepared;

    gl.useProgram(program);
    const buffer = bindFullscreenTriangle(gl, program);

    const at = (name: string) => gl.getUniformLocation(program, name);
    const pal = paletteUniforms(PALETTES[palette]);
    // Every field is a vec3; Object.entries can't know that.
    const entries = Object.entries(pal) as [
      string,
      PaletteUniforms[keyof PaletteUniforms],
    ][];
    for (const [name, value] of entries) {
      gl.uniform3fv(at(name), value);
    }
    gl.uniform2f(at("uSize"), size, size);
    gl.uniform1f(at("uPixelRatio"), ratio);
    gl.uniform1f(at("uSeed"), seed);
    const uTime = at("uTime");
    const uBloom = at("uBloom");
    const uDry = at("uDry");
    const uBreathe = at("uBreathe");
    const uOpacity = at("uOpacity");

    const moving = motion !== "still" && !reduce;
    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const elapsed = now - start;
      const m = moving ? dotMotionAt(motion, elapsed) : SETTLED;
      gl.uniform1f(uTime, elapsed / 1000);
      gl.uniform1f(uBloom, m.bloom);
      gl.uniform1f(uDry, m.dry);
      gl.uniform1f(uBreathe, m.breathe);
      gl.uniform1f(uOpacity, m.opacity);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const done = !moving || (motion === "bloom-once" && elapsed > BLOOM_MS);
      if (!done) frame = requestAnimationFrame(draw);
    };
    draw(start);

    return () => {
      cancelAnimationFrame(frame);
      // The context stays for the next run (useWebGlCanvas); this run's
      // program and buffer go.
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, [prepare, size, palette, motion, seed, reduce, onFail]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size, display: "block" }}
    />
  );
}
