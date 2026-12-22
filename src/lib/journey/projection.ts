/** The journey map in its own units: north is up, and one degree is the same length in both directions at 36° north. */
export const MAP = { width: 640, height: 800 };
const WEST = 126.6;
const NORTH = 46.1;
const PER_DEGREE = 40;
const NARROW = Math.cos((36 * Math.PI) / 180);

export const project = (lat: number, lon: number): [number, number] => [(lon - WEST) * PER_DEGREE * NARROW, (NORTH - lat) * PER_DEGREE];
