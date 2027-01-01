// `id` is the Swiss Ephemeris body number (SE_MERCURY = 2 … SE_SATURN = 6).
// `orbitalPeriod` is the sidereal period in Earth days.
// `rotationPeriod` is the sidereal rotation in Earth days (negative = retrograde).
// `brightness` lightens a dark texture and `nightGlow` its unlit side, for contrast with the black sky.
export const PLANET_DATA = [
    { id: 2, name: { en: "Mercury", te: "బుధుడు" }, color: "#9ca3af", relRadius: 0.3829, visRadius: 7.0, orbitalPeriod: 87.969, rotationPeriod: 58.646, brightness: 1.7, nightGlow: 0.3 },       // Sidereal days
    { id: 3, name: { en: "Venus", te: "శుక్రుడు" }, color: "#fff7ed", relRadius: 0.9499, visRadius: 7.5, orbitalPeriod: 224.701, rotationPeriod: -243.025 },     // Retrograde
    { id: 4, name: { en: "Mars", te: "కుజుడు" }, color: "#fb7185", relRadius: 0.5320, visRadius: 8.0, orbitalPeriod: 686.980, rotationPeriod: 1.025957 },
    { id: 5, name: { en: "Jupiter", te: "గురుడు" }, color: "#fbbf24", relRadius: 11.209, visRadius: 19.0, orbitalPeriod: 4332.589, rotationPeriod: 0.41354 },
    { id: 6, name: { en: "Saturn", te: "శని" }, color: "#fcd34d", relRadius: 9.449, visRadius: 16.0, orbitalPeriod: 10759.22, rotationPeriod: 0.44002, ring: true }
];
