// STYLE-FRAME timeline (placeholder word timings). The real file is generated from the ElevenLabs voice with tools/timeline.py.
export const FPS = 30;
export const OLD_TOTAL = 180;
export const WORDS: [string, number, number][] = [['In', 0.2, 0.35], ['New', 0.35, 0.55], ['Orleans,', 0.55, 1.1], ['every', 1.3, 1.55], ['kid', 1.55, 1.8], ['knows', 1.8, 2.1], ['one', 2.1, 2.35], ['rule.', 2.35, 2.8],
  ['Hold', 3.1, 3.4], ['your', 3.4, 3.6], ['breath.', 3.6, 4.3]];
export const CAPS: [number, number][] = [[0, 2], [3, 4], [5, 7], [8, 10]];
export const SHOT_START: Record<string, number> = {bus: 0, jake: 90, thumb: 150};
export const SHOT_REAL: Record<string, number> = {bus: 0, jake: 3.0, thumb: 5.0};
export const WORDS_REAL = WORDS;
export const END_REAL = 6.0;
export const VOICE_END = 6.0;
export const WARP: [number, number][] = [[0, 0], [6, 6]];
export const warp = (t: number) => t;
