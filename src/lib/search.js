// Search over everything that can be opened: things in the 3D view, glossary terms, articles, views and animations.
// Both languages are searched whichever is shown, and Sanskrit is found in any usual spelling.

import { GRAHA_INFO } from '../data/astrologyData.js';
import { NAKSHATRAS, RASIS } from '../data/calendarNames.js';
import { CONSTELLATION_NAMES, SKY_FIGURES } from '../data/constellations.js';
import { FUN_FACTS } from '../data/funFacts.js';
import { GLOSSARY_TERMS } from '../data/glossary.js';
import { STARS } from '../data/stars.js';
import { UI_STRINGS } from '../data/uiStrings.js';
import { grahaName, rashiName, withoutMarks } from './names.js';
import { targetsOfSky } from './sky.js';
import { starName } from './starNames.js';

/** Other names that people may type. */
const ALIASES = {
    EARTH: 'bhumi', NAK_4: 'mrigasira', NAK_5: 'arudra', NAK_9: 'makha', NAK_24: 'purvabhadra', NAK_25: 'uttarabhadra', RASI_3: 'karkataka', RASI_8: 'dhanu',
    purnima: 'pournami', amavasya: 'amavasai', masa: 'month', samvatsara: 'year', grahana: 'eclipse', pushkaralu: 'pushkaram', node: 'rahu ketu',
    star: 'difference', vara: 'day of the week',
};

const VIEWS = [['chakra', 'viewZodiac'], ['solar', 'viewSolar'], ['earth-moon', 'viewEarthMoon']];
const ANIMATIONS = [['day', 'dayAnimation'], ['moon', 'moonAnimation'], ['jupiter', 'jupiterAnimation']];

/**
 * Plain letters for comparing. Spellings of the same Sanskrit word mostly differ in long vowels, h, v or w, and double
 * letters, so these are made the same: Swathi, Swati and Svātī are all "svati".
 */
export const searchKey = (text) => withoutMarks(text.normalize('NFC')).toLowerCase()
    .replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/w/g, 'v')
    .replace(/(?<=[bcdgjkpst])h/g, '')
    .replace(/([a-z])\1/g, '$1')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();

const entry = (kind, title, action, id = '', text = '') => ({
    kind, title, action,
    keys: [title.en, title.te, ...title.en.split(/[()]/), ...title.te.split(/[()]/), ALIASES[id]].filter(Boolean).map(searchKey).filter(Boolean),
    text: searchKey(text),
});
const capitalized = (text) => text[0].toUpperCase() + text.slice(1);
const inBoth = (name) => ({ en: name('en'), te: name('te') });

export const SEARCH_ENTRIES = [
    ...Object.values(GRAHA_INFO).map(({ key, sanskrit }) => {
        const item = entry('graha', inBoth((lang) => grahaName(key, lang)), { target: key }, key);
        return { ...item, keys: [...item.keys, searchKey(sanskrit.en), searchKey(sanskrit.te)] };
    }),
    ...RASIS.en.map((_, i) => entry('rashi', inBoth((lang) => rashiName(i, lang)), { target: `RASI_${i}` }, `RASI_${i}`)),
    ...NAKSHATRAS.en.map((_, i) => entry('nakshatra', inBoth((lang) => NAKSHATRAS[lang][i]), { target: `NAK_${i}` }, `NAK_${i}`)),
    ...GLOSSARY_TERMS.map(({ id, en, te }) => entry('term', { en, te }, { term: id }, id)),
    ...VIEWS.map(([view, key]) => entry('view', inBoth((lang) => UI_STRINGS[lang][key]), { view })),
    ...ANIMATIONS.map(([animation, key]) => entry('animation', inBoth((lang) => capitalized(UI_STRINGS[lang][key].replace(/^[^:]+: /, ''))), { animation })),
    ...FUN_FACTS.en.map(({ id, title, badge, body }, i) => {
        const te = FUN_FACTS.te[i];
        return entry('article', { en: title, te: te.title }, { article: id }, '', [badge, body, te.badge, te.body].join(' '));
    }),
    ...SKY_FIGURES.map(({ name }) => entry('constellation', { en: name, te: CONSTELLATION_NAMES[name]?.te ?? name }, { target: targetsOfSky(`FIGURE_${name}`)[0], sky: `FIGURE_${name}` })),
    ...Object.keys(STARS).map((id) => entry('star', inBoth(() => starName(id)), { target: targetsOfSky(`STAR_${id}`)[0], sky: `STAR_${id}` })),
];

/** What is offered before anything is typed. */
export const SUGGESTIONS = SEARCH_ENTRIES.filter(({ kind }) => kind === 'view' || kind === 'animation');

/** 0 is best; null is no match. */
const rank = ({ keys, text }, query) => {
    const words = keys.flatMap((key) => key.split(' '));
    if (keys.includes(query)) return 0;
    if (words.includes(query)) return 1;
    if (keys.some((key) => key.startsWith(query))) return 2;
    if (words.some((word) => word.startsWith(query))) return 3;
    // With an ending added, as in Panchangam, Ayanam and Lagnam.
    if (words.some((word) => word.length > 3 && query.startsWith(word) && query.length - word.length <= 2)) return 4;
    if (query.length > 2 && keys.some((key) => key.includes(query))) return 5;
    const parts = query.split(' ');
    if (parts.length > 1 && parts.every((part) => words.some((word) => word.startsWith(part) || (word.length > 3 && part.startsWith(word))))) return 6;
    return query.length > 3 && text.includes(query) ? 7 : null;
};

/** The best matches first; equal ones keep the order above. */
export const search = (text, limit = 12) => {
    const query = searchKey(text);
    if (!query) return [];
    return SEARCH_ENTRIES
        .map((item) => ({ item, score: rank(item, query) }))
        .filter(({ score }) => score !== null)
        .sort((a, b) => a.score - b.score)
        .slice(0, limit)
        .map(({ item }) => item);
};
