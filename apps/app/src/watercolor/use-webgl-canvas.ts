import { FULLSCREEN_VERTEX_GLSL } from "@it/watercolor/shaders";
import { useCallback, useEffect, useRef } from "react";

// The WebGL canvas both web dots draw on (webgl-dot.web.tsx, gather-dot.web.tsx).
export function useWebGlCanvas(attributes: WebGLContextAttributes) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glRef = useRef<WebGL2RenderingContext | null>(null);

  // One context for the canvas's whole life, kept when a dot's props change
  // and freed only when the canvas goes: browsers allow only a few per page,
  // and a canvas whose context was freed hands back the dead one.
  useEffect(
    () => () => {
      glRef.current?.getExtension("WEBGL_lose_context")?.loseContext();
      glRef.current = null;
    },
    [],
  );

  // Sizes the canvas for this screen and returns it with its context and
  // pixel ratio; call it in an effect. The ratio has to be read in the
  // browser, not during render: render also runs when the site is built,
  // where it's 1, and React gives "no guarantees that attribute differences
  // will be patched up" on hydration (react.dev/reference/react-dom/client/
  // hydrateRoot, Caveats, checked 2026-11-29), so the canvas could keep a 1x
  // size on a 2x screen.
  const prepare = useCallback(
    (size: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const ratio = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(size * ratio);
      canvas.height = Math.round(size * ratio);
      glRef.current ??= canvas.getContext("webgl2", attributes);
      const gl = glRef.current;
      return gl ? { canvas, gl, ratio } : null;
    },
    [attributes],
  );

  return { canvasRef, prepare };
}

// A program drawing `fragmentSource` over the whole canvas, or null if the
// shader doesn't compile or link.
export function buildProgram(
  gl: WebGL2RenderingContext,
  fragmentSource: string,
) {
  const vertex = compile(gl, gl.VERTEX_SHADER, FULLSCREEN_VERTEX_GLSL);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  // Linked, the program keeps what it needs from the shaders.
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

// The triangle covering the canvas that every full-screen shader draws.
export function bindFullscreenTriangle(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
) {
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const position = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  return buffer;
}
