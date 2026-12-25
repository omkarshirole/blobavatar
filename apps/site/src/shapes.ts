/** Blobavatar 2's silhouette bands, shared by the landing page and editor. */

export type Shape =
  | "round"
  | "organic"
  | "boxy"
  | "capsule"
  | "nub"
  | "cloud"
  | "droplet"
  | "hexagon"
  | "sun"
  | "triangle"
  | "heart"
  | "star"
  | "flower"
  | "diamond"
  | "bear"
  | "ghost"
  | "cat"
  | "bunny"
  | "apple";

export interface ShapeOption {
  name: Shape;
  /** The position that selects it. Past 1 are the ones no name draws. */
  at: number;
}

/** Midpoints are copied deliberately so a package band change cannot hide. */
export const SHAPES: ShapeOption[] = [
  { name: "round", at: 0.11 },
  { name: "organic", at: 0.35 },
  { name: "boxy", at: 0.54 },
  { name: "capsule", at: 0.65 },
  { name: "nub", at: 0.745 },
  { name: "cloud", at: 0.825 },
  { name: "droplet", at: 0.888 },
  { name: "hexagon", at: 0.933 },
  { name: "sun", at: 0.965 },
  { name: "triangle", at: 0.99 },
  { name: "heart", at: 1.05 },
  { name: "star", at: 1.15 },
  { name: "flower", at: 1.25 },
  { name: "diamond", at: 1.35 },
  { name: "bear", at: 1.45 },
  { name: "ghost", at: 1.55 },
  { name: "cat", at: 1.65 },
  { name: "bunny", at: 1.75 },
  { name: "apple", at: 1.85 },
];
