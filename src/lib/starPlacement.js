import { NAKSHATRAS } from '../data/calendarNames.js';
import { NAKSHATRA_FIGURES } from '../data/constellations.js';
import { padasOfTarget } from './padas.js';

// The constellations of the zodiac, in the order of the Rashis named after them.
const ZODIAC = ['Ari', 'Tau', 'Gem', 'Cnc', 'Leo', 'Vir', 'Lib', 'Sco', 'Sgr', 'Cap', 'Aqr', 'Psc'];

/**
 * How the stars of a Nakshatra sit against the Rashis it is counted in, or null if they agree:
 * - `outside`: its stars are in constellations that are not in the zodiac (Hasta, in Corvus);
 * - `other`: they are in the constellation of a different Rashi (Mula, in Scorpius);
 * - `shared`: they are in the constellation of one of its Rashis, but `padas` fall in the other (Krittika).
 */
export const starPlacement = (index) => {
    const { stars } = NAKSHATRA_FIGURES[NAKSHATRAS.en[index]];
    const constellations = [...new Set(stars.map((id) => id.slice(-3)))];
    const padaRasis = padasOfTarget(`NAK_${index}`).map((pada) => Math.floor(pada / 9));
    const rasis = [...new Set(padaRasis)];
    const single = stars.length === 1;
    const starRasi = ZODIAC.indexOf(constellations[0]);

    if (starRasi < 0) return { kind: 'outside', single, constellations, rasis };
    if (!rasis.includes(starRasi)) return { kind: 'other', starRasi, rasis };
    if (rasis.length === 1) return null;
    return {
        kind: 'shared',
        single,
        starRasi,
        rasis: rasis.filter((rasi) => rasi !== starRasi),
        padas: [1, 2, 3, 4].filter((pada) => padaRasis[pada - 1] !== starRasi),
    };
};
