// v7 solids: the lab kit's boxes serve ALL THREE main-stage sets (lab / home / hall dress
// the same footprint — back wall, back counter, cabinet band, foreground counter, bed /
// sofa / plant-stand east, pen / sofa / bookcase west), plus the farmyard's own boxes at
// world x>=8 (the farm stage sits at x=+14; the two stages are disjoint in x, so neither
// set of solids ever touches the other stage's staging).
import {labSolids} from '../../engine/kits/lab/labData';
import {farmSolids} from '../../engine/kits/farm/farmData';
type Box = [number, number, number, number, number, number, string];
const ALL: Box[] = [...labSolids(), ...farmSolids()];
export const SOLIDS: Box[] = [...ALL];
export const LOGIC_SOLIDS: Box[] = ALL.filter((b) => b[2] < 1.0);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
