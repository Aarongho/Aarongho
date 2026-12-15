import { sky, fog, fillAll } from './paint.js';
import { figure, footShadow } from './figure.js';
export function buildStory(stage, B) {
  const sets = { a: { draw2d: (g, t) => { sky(g, t); g.fillStyle = '#55605a'; g.fillRect(-100, 1500, 1300, 600);
      figure(g, 270, 0, 95, { who: 'jake', expr: 'smirk', t, ground: 1600 });
      figure(g, 800, 0, 95, { who: 'leo', expr: 'worried', t, ground: 1600, arms: { l: [-2.4, 4.2], r: [0.4, 0.6] }, hands: { r: { curl: 0.1 } }, legs: { l: [-1.3, 10.3] } });
      } },
    b: { draw2d: (g, t) => { sky(g, t); figure(g, 540, 700, 200, { who: 'jake', expr: 'terror', t, arms: { l: [-0.55, 0.45], r: [0.55, 0.45] }, hands: { l: { curl: 0.1 }, r: { curl: 0.1 } } }); } },
    c: { draw2d: (g, t) => { sky(g, t); figure(g, 300, 500, 110, { who: 'jake', expr: 'cold', t, arms: { l: [1.1, 2.6], r: [-1.1, 2.6] }, hands: { l: { curl: 0.5 }, r: { curl: 0.5 } } });
      figure(g, 780, 500, 100, { who: 'mae', expr: 'serious', t, arms: { l: [-0.6, 3.2], r: [0.9, 1.2] }, hands: { r: { curl: 0.0, rot: 0.5 } }, elbows: { r: [2.6, 3.4] } });
      figure(g, 540, 1350, 110, { who: 'josie', expr: 'neutral', ex: { eye: 'void' }, t, full: true, legs: { l: [-0.5, 10.6], r: [0.5, 10.6] } }); } } };
  return { sets, shots: [{ set: 'a', dur: 1 }, { set: 'b', dur: 1 }, { set: 'c', dur: 1 }], overlay: () => {}, finish: { grain: 0.03, vignette: 0, fadeIn: 0, fadeOut: 0 } };
}
