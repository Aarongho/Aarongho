// Staging for the style frames: bus passing the cemetery, then Jake on the sidewalk with Josephine behind the fence.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; busX: number | null};
export function stage(f: number): Stage {
  const s = shotAt(f), P: PersonP[] = [], X: string[] = [];
  let busX: number | null = null;
  switch (s.name) {
    case 'bus': busX = 1.5 - s.lf * 0.02; break;
    case 'jake':
      P.push({who: 'jake', p: [4.0, 0, 4.4], act: 'idle', expr: 'surprised', sweat: true, gaze: 'cam'});
      P.push({who: 'josie', p: [3.0, 0, 3.0], act: 'idle', expr: 'smirk', gaze: 'cam'});
      break;
    case 'thumb':
      P.push({who: 'jake', p: [4.0, 0, 4.5], act: 'idle', expr: 'shock', sweat: true, gaze: 'cam'});
      X.push('ghostglow');
      break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: X, cars: [], meters: [], things: {}, clock: 18, nStoryCars: 0, busX};
}
