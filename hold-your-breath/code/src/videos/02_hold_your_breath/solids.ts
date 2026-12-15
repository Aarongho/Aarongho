// Solids for the checkers: cemetery fence line, bus body.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [[-30, 0, 3.4, 30, 2.2, 3.6, 'fence']];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
