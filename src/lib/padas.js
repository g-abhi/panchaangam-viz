// The zodiac has 108 Padas, numbered here from 0 at the start of Aries: 4 to a Nakshatra, 9 to a Rashi.

const range = (start, count) => Array.from({ length: count }, (_, i) => start + i);

/** Padas inside a selected `NAK_<i>` or `RASI_<i>`; none for any other target. */
export const padasOfTarget = (target) => {
    const [, kind, index] = /^(NAK|RASI)_(\d+)$/.exec(target ?? '') ?? [];
    if (!kind) return [];
    return kind === 'NAK' ? range(index * 4, 4) : range(index * 9, 9);
};

/** The Nakshatras that share a Rashi, each with its first and last Pada (1-4) there. */
export const nakshatrasInRasi = (rasiIdx) => {
    const parts = [];
    for (const pada of range(rasiIdx * 9, 9)) {
        const nakshatra = Math.floor(pada / 4);
        const number = (pada % 4) + 1;
        const last = parts.at(-1);
        if (last?.nakshatra === nakshatra) last.to = number;
        else parts.push({ nakshatra, from: number, to: number });
    }
    return parts;
};
