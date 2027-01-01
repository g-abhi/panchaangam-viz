// Finds the names of things in the 3D view inside running text, in English and Telugu, so that they can be links.

import { GRAHA_INFO } from '../data/astrologyData.js';
import { NAKSHATRAS, RASIS } from '../data/calendarNames.js';
import { CONSTELLATION_NAMES, SKY_FIGURES } from '../data/constellations.js';
import { targetsOfSky } from './sky.js';
import { PROPER } from './starNames.js';

const TE = '[\\u0c00-\\u0c7f]*'; // the rest of a Telugu word, such as a case ending

/** Phrases that contain a name but mean something else: phases, texts, festivals, months and spans of the day. */
const NOT_NAMES = [
    '(?:New|Full) Moons?', 'Surya Siddhanta', 'Surya Grahana', 'Surya (?=& Chandra Grahana)', 'Chandra Grahana',
    'Makara Sankranti', 'Magha Shukla', 'Rahu Kalam', `మకర సంక్రాంతి${TE}`, `రాహు కాల${TE}`,
];

const GRAHA_WORDS = {
    SUN: ['Surya', `సూర్యు${TE}`],
    MOON: ['Chandra', `చంద్రు${TE}`],
    EARTH: [`భూమి${TE}`],
    PLANET_2: ['Budha', `బుధు${TE}`],
    PLANET_3: ['Shukra', `శుక్రు${TE}`, 'శుక్ర(?=, శను)'],
    PLANET_4: ['Mangala', 'Kuja', `కుజు${TE}`, `మంగళు${TE}`],
    PLANET_5: ['Guru', 'Brihaspati', `గురు(?:డు|డి|ని)${TE}`, 'గురు(?=, శుక్ర)', `బృహస్పతి${TE}`], // గురువు is also "teacher"
    PLANET_6: ['Shani', `శని(?!వార)${TE}`, `శను${TE}`],
    RAHU: [`రాహు(?!కాల)${TE}`],
    KETU: [`కేతు${TE}`],
};

// Telugu names of stars mentioned in the texts.
const TELUGU_STARS = { alOri: 'బీటెల్‌జూస్', alAql: 'ఆల్టెయిర్', alBoo: 'ఆర్క్‌టురస్', alSco: 'అంటారెస్' };

const entries = [
    ...NOT_NAMES.map((source) => ({ source })),
    { source: `సూర్యచంద్రు${TE}`, split: [['సూర్య'.length, 'SUN'], [undefined, 'MOON']] },
    ...Object.entries(GRAHA_WORDS).flatMap(([target, words]) => [GRAHA_INFO[target].name.en, ...words].map((source) => ({ source, target }))),
    ...RASIS.en.flatMap((_, i) => [RASIS.en[i], RASIS.sanskrit[i], `${RASIS.te[i]}[ంా]?`].map((source) => ({ source, target: `RASI_${i}` }))),
    ...NAKSHATRAS.en.flatMap((_, i) => [NAKSHATRAS.en[i], `${NAKSHATRAS.te[i]}(?:కు)?`].map((source) => ({ source, target: `NAK_${i}` }))),
    ...SKY_FIGURES.filter(({ name }) => !RASIS.en.includes(name))
        .flatMap(({ name }) => [name, CONSTELLATION_NAMES[name]?.te].filter(Boolean).map((source) => ({ source, sky: `FIGURE_${name}` }))),
    ...Object.entries({ ...PROPER }).map(([id, source]) => ({ source, sky: `STAR_${id}` })),
    ...Object.entries(TELUGU_STARS).map(([id, source]) => ({ source, sky: `STAR_${id}` })),
    // Only one star of Andromeda is drawn.
    ...['Andromeda', 'ఆండ్రోమెడా'].map((source) => ({ source, sky: 'STAR_alAnd' })),
];

const LETTER = '[\\p{L}\\p{M}\\u200c]';
const NAME = new RegExp(`(?<!${LETTER})(?:${entries.map(({ source }) => `(${source})`).join('|')})(?!${LETTER})`, 'gu');

/**
 * `text` cut into strings and links `{ text, target, sky }`. In each paragraph only the first mention of a thing is a link.
 * `self` is what the text is about, which is not linked. `home` is the Nakshatra or Rasi to open with a star or
 * constellation that goes with more than one.
 */
export const linkNames = (text, { self, home = self } = {}) => {
    const pieces = [];
    let end = 0;
    let checked = 0;
    let seen = new Set();
    const add = (start, name, { target, sky }) => {
        if (text.slice(checked, start).includes('\n\n')) seen = new Set();
        checked = start;
        const key = sky ?? target;
        if (key === self || seen.has(key)) return;
        seen.add(key);
        const targets = sky ? targetsOfSky(sky) : [target];
        if (start > end) pieces.push(text.slice(end, start));
        pieces.push({ text: name, target: targets.includes(home) ? home : targets[0], ...(sky && { sky }) });
        end = start + name.length;
    };
    for (const match of text.matchAll(NAME)) {
        const entry = entries[match.slice(1).findIndex((group) => group !== undefined)];
        if (entry.split) {
            let from = 0;
            for (const [to = match[0].length, target] of entry.split) {
                add(match.index + from, match[0].slice(from, to), { target });
                from = to;
            }
        } else if (entry.target || entry.sky) {
            add(match.index, match[0], entry);
        }
    }
    if (end < text.length) pieces.push(text.slice(end));
    return pieces;
};
