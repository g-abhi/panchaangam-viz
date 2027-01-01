// Finds the names of things in the 3D view, and the terms in the glossary, inside running text in English and Telugu,
// so that they can be links.

import { GRAHA_INFO } from '../data/astrologyData.js';
import { NAKSHATRAS, RASIS } from '../data/calendarNames.js';
import { CONSTELLATION_NAMES, SKY_FIGURES } from '../data/constellations.js';
import { GLOSSARY_TERMS } from '../data/glossary.js';
import { targetsOfSky } from './sky.js';
import { PROPER } from './starNames.js';

const TE = '[\\u0c00-\\u0c7f]*'; // the rest of a Telugu word, such as a case ending

/** Phrases that contain a name but mean something else. Glossary terms such as Sūrya Siddhānta are also matched before the names. */
const NOT_NAMES = ['(?:New|Full) Moons?'];

// Longer spellings first, so that Adhika Māsa is not taken for Māsa.
const TERM_WORDS = GLOSSARY_TERMS
    .flatMap(({ id, match = [] }) => match.map((source) => ({ source, term: id })))
    .sort((a, b) => b.source.length - a.source.length);

const GRAHA_WORDS = {
    SUN: ['Sūrya', `సూర్యు${TE}`],
    MOON: ['Candra', `చంద్రు${TE}`],
    EARTH: [`భూమి${TE}`],
    PLANET_2: ['Budha', `బుధు${TE}`],
    PLANET_3: ['Śukra', `శుక్రు${TE}`, 'శుక్ర(?=, శను)'],
    PLANET_4: ['Maṅgala', 'Kuja', `కుజు${TE}`, `మంగళు${TE}`],
    PLANET_5: ['Guru', 'Bṛhaspati', `గురు(?:డు|డి|ని)${TE}`, 'గురు(?=, శుక్ర)', `బృహస్పతి${TE}`], // గురువు is also "teacher"
    PLANET_6: ['Śani', `శని(?!వార)${TE}`, `శను${TE}`],
    RAHU: [`రాహు(?!కాల)${TE}`],
    KETU: [`కేతు${TE}`],
};

// Telugu names of stars mentioned in the texts.
const TELUGU_STARS = { alOri: 'బీటెల్‌జూస్', alAql: 'ఆల్టెయిర్', alBoo: 'ఆర్క్‌టురస్', alSco: 'అంటారెస్' };

const entries = [
    ...NOT_NAMES.map((source) => ({ source })),
    ...TERM_WORDS,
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

const entryOf = (match) => entries[match.slice(1).findIndex((group) => group !== undefined)];

/** With the Sanskrit name that follows in parentheses, if it is of the same thing: "Jupiter (Guru)". */
const withSecondName = (name, rest, target) => {
    const [added, second] = rest.match(/^ \(([^()]+)\)/) ?? [];
    const [match] = second ? second.matchAll(NAME) : [];
    return match?.[0] === second && second && entryOf(match).target === target ? name + added : name;
};

/**
 * `text` cut into strings and links: `{ text, target, sky }` to the 3D view and `{ text, term }` to the glossary. Only the
 * first mention of a thing in each paragraph, and of a term in the whole text, is a link.
 * `self` is what the text is about (a target, or `TERM_` and a term), which is not linked. `home` is the Nakshatra or Rashi to open with a star or
 * constellation that goes with more than one.
 */
export const linkNames = (text, { self, home = self } = {}) => {
    const pieces = [];
    let end = 0;
    let checked = 0;
    let seen = new Set();
    const add = (start, name, { target, sky }) => {
        if (start < end) return;
        if (text.slice(checked, start).includes('\n\n')) seen = new Set();
        checked = start;
        const key = sky ?? target;
        if (key === self || seen.has(key)) return;
        seen.add(key);
        const targets = sky ? targetsOfSky(sky) : [target];
        if (start > end) pieces.push(text.slice(end, start));
        const fullName = sky ? name : withSecondName(name, text.slice(start + name.length), target);
        pieces.push({ text: fullName, target: targets.includes(home) ? home : targets[0], ...(sky && { sky }) });
        end = start + fullName.length;
    };
    const seenTerms = new Set();
    const addTerm = (start, name, term) => {
        if (self === `TERM_${term}` || seenTerms.has(term)) return;
        seenTerms.add(term);
        if (start > end) pieces.push(text.slice(end, start));
        pieces.push({ text: name, term });
        end = start + name.length;
    };
    for (const match of text.matchAll(NAME)) {
        const entry = entryOf(match);
        if (entry.term) {
            addTerm(match.index, match[0], entry.term);
        } else if (entry.split) {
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
