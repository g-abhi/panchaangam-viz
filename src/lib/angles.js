/** Normalize any angle in degrees to [0, 360). */
export const norm = (deg) => ((deg % 360) + 360) % 360;

/** Format decimal degrees as D° MM' (truncated, never rounded up into the next degree). */
export const toDMS = (deg) => {
    // The epsilon absorbs floating-point error, so 13.333… × k never prints as 19'.
    const totalMinutes = Math.floor(deg * 60 + 1e-6);
    const d = Math.floor(totalMinutes / 60);
    return `${d}° ${String(totalMinutes % 60).padStart(2, '0')}'`;
};
