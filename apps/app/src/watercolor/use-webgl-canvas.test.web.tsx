import { act, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { useWebGlCanvas } from "./use-webgl-canvas";

const attributes: WebGLContextAttributes = { alpha: true };

// The web test environment has no WebGL: each canvas hands back a fake
// context that records when it's freed.
const loseContext = jest.fn();
const fakeContext = {
  getExtension: (name: string) =>
    name === "WEBGL_lose_context" ? { loseContext } : null,
};
const getContext = jest.fn(() => fakeContext);
Object.assign(HTMLCanvasElement.prototype, { getContext });
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

// A dot-like component: prepares the canvas each time `size` changes.
function Dot({
  size,
  onPrepared,
}: {
  size: number;
  onPrepared: (
    prepared: ReturnType<ReturnType<typeof useWebGlCanvas>["prepare"]>,
  ) => void;
}) {
  const { canvasRef, prepare } = useWebGlCanvas(attributes);
  useEffect(() => {
    onPrepared(prepare(size));
  }, [prepare, size, onPrepared]);
  return <canvas ref={canvasRef} />;
}

describe("useWebGlCanvas", () => {
  beforeEach(() => {
    loseContext.mockClear();
    getContext.mockClear();
  });

  it("sizes the canvas for the screen's pixel ratio", () => {
    Object.assign(window, { devicePixelRatio: 2 });
    const container = document.createElement("div");
    const root = createRoot(container);
    const prepared: unknown[] = [];

    act(() => {
      root.render(<Dot size={67} onPrepared={(p) => prepared.push(p)} />);
    });

    const canvas = container.querySelector("canvas");
    expect(canvas?.width).toBe(134);
    expect(prepared[0]).toMatchObject({ ratio: 2, gl: fakeContext });
    act(() => {
      root.unmount();
    });
  });

  it("keeps one context when props change, and frees it when the canvas goes", () => {
    Object.assign(window, { devicePixelRatio: 1 });
    const container = document.createElement("div");
    const root = createRoot(container);
    const onPrepared = jest.fn();

    act(() => {
      root.render(<Dot size={40} onPrepared={onPrepared} />);
    });
    act(() => {
      root.render(<Dot size={80} onPrepared={onPrepared} />);
    });

    expect(onPrepared).toHaveBeenCalledTimes(2);
    expect(getContext).toHaveBeenCalledTimes(1);
    expect(loseContext).not.toHaveBeenCalled();
    expect(container.querySelector("canvas")?.width).toBe(80);

    act(() => {
      root.unmount();
    });
    expect(loseContext).toHaveBeenCalledTimes(1);
  });
});
