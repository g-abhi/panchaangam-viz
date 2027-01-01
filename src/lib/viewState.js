// What the camera is looking at, and how that maps to shareable URLs such as
// ?focus=jupiter, ?focus=ardra&star=betelgeuse, ?view=chakra, ?tab=fun-facts, ?tab=glossary&term=tithi, ?lang=te and ?tutorial=1.

import { NAKSHATRAS, RASIS } from '../data/calendarNames.js';
import { SKY_FIGURES } from '../data/constellations.js';
import { GLOSSARY_TERMS } from '../data/glossary.js';
import { PLANET_DATA } from '../data/planets.js';
import { STARS } from '../data/stars.js';
import { withoutMarks } from './names.js';
import { targetsOfSky } from './sky.js';
import { plainSlug, starSlug } from './starNames.js';

export const DEFAULT_FOCUS = 'EARTH';
export const TABS = ['panchaangam', 'glance', 'funfacts', 'glossary'];

export const VIEW_PRESETS = {
    chakra: { position: [0, 6450, 485], followTarget: 'EARTH', focus: 'EARTH' },
    solar: { position: [0, 360, 575], target: [0, 0, 0], focus: 'SUN' },
    'earth-moon': { position: [0, 72, 112], followTarget: 'EARTH', focus: 'EARTH' },
};

const slugify = (name) => name.toLowerCase().trim().replace(/[\s_]+/g, '-');

const SLUG_TO_TARGET = new Map([
    ...['EARTH', 'SUN', 'MOON', 'RAHU', 'KETU', 'TITHI'].map((t) => [t.toLowerCase(), t]),
    ...[1, 2, 3, 4].map((p) => [`pada-${p}`, `PADA_${p}`]),
    ...PLANET_DATA.map((p) => [slugify(p.name.en), `PLANET_${p.id}`]),
    ...RASIS.en.map((name, i) => [slugify(name), `RASI_${i}`]),
    ...NAKSHATRAS.en.map((name, i) => [slugify(withoutMarks(name)), `NAK_${i}`]),
]);
const TARGET_TO_SLUG = new Map([...SLUG_TO_TARGET].map(([slug, target]) => [target, slug]));

// Spellings used by links shared before they were corrected.
for (const [old, slug] of Object.entries({
    ashwini: 'ashvini', arudra: 'ardra', pushyami: 'pushya', swati: 'svati',
    dhanishta: 'dhanishtha', dhanista: 'dhanishtha',
})) SLUG_TO_TARGET.set(old, SLUG_TO_TARGET.get(slug));

const SLUG_TO_STAR = new Map(Object.keys(STARS).map((id) => [starSlug(id), `STAR_${id}`]));
const SLUG_TO_FIGURE = new Map(SKY_FIGURES.map(({ name }) => [plainSlug(name), `FIGURE_${name}`]));
const readSky = (params) => SLUG_TO_STAR.get(plainSlug(params.get('star') ?? ''))
    ?? SLUG_TO_FIGURE.get(plainSlug(params.get('constellation') ?? '')) ?? null;

const TAB_SLUGS = { glance: 'at-a-glance', funfacts: 'fun-facts', glossary: 'glossary' };
const SLUG_TO_TAB = {
    glance: 'glance', 'at-a-glance': 'glance', funfacts: 'funfacts', 'fun-facts': 'funfacts', glossary: 'glossary',
};

export const targetFromSlug = (slug) => {
    const key = slugify(slug ?? '').replace(/^(rasi|nak|nakshatra)-/, '');
    return SLUG_TO_TARGET.get(key) ?? DEFAULT_FOCUS;
};
export const slugFromTarget = (target) => TARGET_TO_SLUG.get(target) ?? '';

/** Targets that open the details card when selected. */
export const hasDetails = (target) => /^(SUN|MOON|EARTH|RAHU|KETU|PLANET_|RASI_|NAK_)/.test(target ?? '');

/** Query values, also accepting the older `#/?focus=…` form. */
const readParams = ({ search, hash }) => {
    const params = new URLSearchParams(search);
    const queryStart = hash.indexOf('?');
    if (queryStart !== -1) {
        for (const [key, value] of new URLSearchParams(hash.slice(queryStart))) {
            if (!params.has(key)) params.set(key, value);
        }
    }
    return params;
};

export const readUrlState = (location) => {
    const params = readParams(location);
    const view = slugify(params.get('view') ?? '');
    const tour = (params.get('tutorial') ?? params.get('tour') ?? '').toLowerCase();
    const lang = params.get('lang');
    const preset = Object.hasOwn(VIEW_PRESETS, view) ? VIEW_PRESETS[view] : null;
    const sky = readSky(params);
    let focus = preset && !params.has('focus') ? preset.focus : targetFromSlug(params.get('focus'));
    if (sky && !params.has('focus')) [focus] = targetsOfSky(sky);
    const tab = SLUG_TO_TAB[slugify(params.get('tab') ?? '')] ?? 'panchaangam';
    const term = tab === 'glossary' && GLOSSARY_TERMS.find(({ id }) => id === params.get('term'))?.id;
    return {
        focus,
        // A star or constellation only goes with its own Nakshatra or Rashi.
        sky: sky && targetsOfSky(sky).includes(focus) ? sky : null,
        view: preset ? view : null,
        tab,
        term: term || null,
        tutorial: ['1', 'true', 'open', 'yes'].includes(tour),
        lang: lang === 'te' || lang === 'en' ? lang : null,
    };
};

/** The URL for a state; defaults are left out, unrelated query parameters are kept. */
export const buildUrl = (location, { focus, sky, view, tab, term, tutorial, lang }) => {
    const params = readParams(location);
    params.delete('tour');
    const set = (key, value) => (value ? params.set(key, value) : params.delete(key));
    set('focus', focus === DEFAULT_FOCUS ? '' : slugFromTarget(focus));
    set('star', sky?.startsWith('STAR_') && starSlug(sky.slice(5)));
    set('constellation', sky?.startsWith('FIGURE_') && plainSlug(sky.slice(7)));
    set('view', view);
    set('tab', TAB_SLUGS[tab]);
    set('term', tab === 'glossary' && term);
    set('tutorial', tutorial ? '1' : '');
    set('lang', lang === 'en' ? '' : lang);
    const query = params.toString();
    const queryStart = location.hash.indexOf('?');
    const hash = queryStart === -1 ? location.hash : location.hash.slice(0, queryStart);
    return `${location.pathname}${query ? `?${query}` : ''}${hash === '#' || hash === '#/' ? '' : hash}`;
};
