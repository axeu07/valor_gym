/** Everything you might want to change about the barbell picture. */
export const CONTAINER_W = 660; // mm that map to 100cqw of the .bell container
const margin = 1.08; // the picture is a little larger than the container, so nothing is cut off
export default {
  CONTAINER_W,
  FRAME_W: CONTAINER_W * margin,
  FRAME_H: CONTAINER_W * 0.8 * margin,
  DISTANCE: 1300, // camera distance in mm: closer shows more of the plate faces
  words: ["Courage", "Discipline", "Power", "Determination"],
  kg: 20,
  red: "#b8100a",
  black: "#232427",
  enamel: "#e0140c",
  exposure: 1.15,
  denoise: { sigma: 1.8, threshold: 0.07, kSigma: 1 },
  // the two halves of the logo V, from src/components/Mark.tsx
  v: [
    [[13, 0], [311, 0], [608, 383], [464, 559]],
    [[988, 0], [1289, 0], [644, 776], [494, 595]],
  ],
  // softboxes: position, size and strength (origin = middle of the bar, +z = towards the viewer)
  lights: [
    // long overhead bank: the bright band across the top of every plate
    { at: [-1.2, 6, 5], w: 9, h: 2.6, power: 13, color: "#fff4e8" },
    // big soft front fill, a little above the lens: keeps the words white
    { at: [0, 3.2, 8.5], w: 11, h: 4, power: 3.4, color: "#ffffff", soft: 0.7 },
    // two front corners: reach the recessed faces between the plates
    { at: [-6.5, 1.6, 5.5], w: 2, h: 6, power: 8, color: "#ffffff", soft: 0.5 },
    { at: [6.5, 1.6, 5.5], w: 2, h: 6, power: 8, color: "#eef4ff", soft: 0.5 },
    // behind: separates the black plates from the black page
    { at: [0, 6, -4.5], w: 12, h: 2.4, power: 26, color: "#ffffff" },
    { at: [-8, 0.5, -3], w: 2, h: 8, power: 16, color: "#ffffff" },
    { at: [8, 0.5, -3], w: 2, h: 8, power: 16, color: "#e6efff" },
    // the hero's red glow, bounced up from below
    { at: [0, -6, 2.5], w: 9, h: 3, power: 0.8, color: "#ff8a7d", soft: 0.6 },
  ],
};
