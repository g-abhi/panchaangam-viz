// Scale of the 3D view. Distances from the Sun are true to each other; the globes and the Moon's orbit are enlarged.
export const AU_SCALE = 200;
export const auToVisual = (au) => AU_SCALE * au;

// Radii of the enlarged bodies. Venus at its closest (0.27 AU, 53 units) still passes outside the Moon's orbit.
export const R_EARTH = 15.0;
export const R_MOON = 5.4;
export const R_MOON_ORBIT = 31.0;
export const R_NODE_ORBIT = R_MOON_ORBIT * 1.24; // Rahu and Ketu, just outside the Moon's orbit
export const R_SUN_VIS = 28.0;

// The rings and stars are centered on Earth, because Rashis and Nakshatras are directions seen from Earth. They must
// enclose Saturn at its farthest from Earth (11.1 AU). They are laid out in their own units, and the group that
// holds them is enlarged by SKY_SCALE.
export const SKY_SCALE = 2;
export const R_VIS_NAK = 1225;
export const R_VIS_RASI = 1321;
export const R_VIS_CONSTELLATION = 1436;
