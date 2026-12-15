// Camera for the style frames.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {bus: [[0, 1.5, 7.6], [5.2, 1.6, 1.3]], gate: [[0, 2.2, 3.5], [2.4, 2.4, 0.4]]};
export const TAKES: Take[] = [
  {name: 'bus', why: 'establishing: school bus 9 passing the cemetery gates at dusk', keys: [K(R.bus, ['prop:bus', 'prop:gate'], 'FS', 32, 9, 40, {push: 1.04, sy: -0.12})]},
  {name: 'jake', why: 'Jake on the sidewalk, Josephine watching from the tombs behind him', keys: [K(R.jake, ['jake', 'josie'], 'MS', -14, 4, 36, {push: 1.05})]},
  {name: 'thumb', why: 'thumbnail: Jake in shock, Josephine grinning over his shoulder', keys: [K(R.thumb, 'jake', 'MCU', 14, 6, 34, {push: 1.0, sx: 0.22, sy: -0.18})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
