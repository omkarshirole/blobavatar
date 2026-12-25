import { compose, faceFit, type Band } from "./compose";
import {
  apple, bear, boxy, bunny, capsule, cat, cloud, diamond, droplet, flower, ghost, heart, hexagon, nub, organic,
  round, star, sun, triangle,
} from "./shapes";

/**
 * The ten-shape vocabulary introduced by Blobavatar 2.
 *
 * Weighted rather than uniform: round and organic are the everyday shapes,
 * while the louder silhouettes stay finds. These bands, the layout ranges in
 * `compose.ts`, and the tone set together form gen2's frozen seed→look mapping.
 *
 * Hashes stop short of 1, so the bands above it are reached only by stating
 * `traits.shape`: adding one there moves nobody's face.
 */
const BANDS: Band[] = [
  [round, 0.22], [organic, 0.48], [boxy, 0.6], [capsule, 0.7], [nub, 0.79],
  [cloud, 0.86], [droplet, 0.915], [hexagon, 0.95], [sun, 0.98], [triangle, 1],
  [heart, 1.1], [star, 1.2], [flower, 1.3], [diamond, 1.4], [bear, 1.5], [ghost, 1.6],
  [cat, 1.7], [bunny, 1.8], [apple, 1.9],
];

export const style = compose(BANDS, faceFit);
