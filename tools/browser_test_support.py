"""Explicit low-resolution WebGL fixture for software-only CI; production is untouched."""
import json
import os


def render_scale_preload():
    scale = float(os.environ.get('HUE_TEST_RENDER_SCALE', '1'))
    if not 0.0625 <= scale <= 1:
        raise ValueError('HUE_TEST_RENDER_SCALE must be between 0.0625 and 1')
    return r"""
(() => {
  const scale = __SCALE__;
  window.__hueTestRenderScale = scale;
  if (scale === 1) return;
  let init;
  Object.defineProperty(window, '__initHue3DEngine', {
    configurable: true,
    get() { return init; },
    set(fn) {
      init = function (...args) {
        const Original = THREE.WebGLRenderer;
        if (!Original.__hueScaledTestRenderer) {
          const Wrapped = new Proxy(Original, {
            construct(Target, args, NewTarget) {
              const renderer = Reflect.construct(Target, args, NewTarget);
              const originalSize = renderer.setSize.bind(renderer);
              const originalRatio = renderer.setPixelRatio.bind(renderer);
              const scaledSize = function (width, height, updateStyle = true) {
                originalSize(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)), false);
                if (updateStyle) {
                  renderer.domElement.style.width = width + 'px';
                  renderer.domElement.style.height = height + 'px';
                }
              };
              renderer.setSize = scaledSize;
              renderer.setPixelRatio = function (ratio) {
                // Three internally resizes using its already-scaled dimensions.
                renderer.setSize = originalSize;
                try { originalRatio(ratio); }
                finally { renderer.setSize = scaledSize; }
              };
              return renderer;
            }
          });
          Object.defineProperty(Wrapped, '__hueScaledTestRenderer', {value:true});
          THREE.WebGLRenderer = Wrapped;
        }
        return fn.apply(this, args);
      };
    }
  });
})();
""".replace('__SCALE__', json.dumps(scale))
