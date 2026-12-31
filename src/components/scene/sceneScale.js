// Master visualization scale — changing this single value rescales the entire solar system
// (Ephemeris angles, rotation periods, and simulation speed are 100% independent of visual radii.)
export const AU_SCALE = 310;
export const auToVisual = (au) => AU_SCALE * Math.sqrt(au);

// Visual radii tuned so the Sun–Earth–Moon trio stands out unmistakably with zero orbital overlap
export const R_EARTH = 15.0;               // Prominent hero Earth radius (clearly larger than inner planets)
export const R_MOON = 5.4;                 // Prominent Moon radius for clear lunar phase viewing
export const R_MOON_ORBIT = 31.0;          // Clean separation around Earth (zero Venus overlap at conjunction)
export const R_NODE_ORBIT = R_MOON_ORBIT * 1.24; // Rahu/Ketu nodes just outside Moon's orbit (~38.4)
export const R_SUN_VIS = 28.0;             // Largest hero body at the center

// Derived layout constants (all relative to Saturn's orbit ~957.3)
export const R_SATURN_ORBIT = auToVisual(9.537);
export const R_VIS_NAK = R_SATURN_ORBIT * 1.28;           // Nakshatra wheel — ~1225.4 units
export const R_VIS_RASI = R_SATURN_ORBIT * 1.38;          // Rasi wheel — ~1321.1 units (clean concentric gap)
export const R_VIS_CONSTELLATION = R_SATURN_ORBIT * 1.50; // Beams & Constellations — ~1436.0 units
