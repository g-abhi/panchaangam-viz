// What the camera is looking at, and how that maps to shareable URLs such as
// ?focus=jupiter, ?focus=ardra&star=betelgeuse, ?view=chakra, ?tab=fun-facts, ?tab=glossary&term=tithi, ?lang=te and ?tutorial=1.
// A link to a moment also has ?time=2027-01-01T09:35:12Z&lat=17.385&lon=78.4867&place=…&camera=…. It is made only when asked
// for, since the time and place can be someone's birth details.

import tzlookup from 'tz-lookup';
import { NAKSHATRAS, RASIS } from '../data/calendarNames.js';
import { SKY_FIGURES } from '../data/constellations.js';
import { GLOSSARY_TERMS } from '../data/glossary.js';
import { PLANET_DATA } from '../data/planets.js';
import { STARS } from '../data/stars.js';
import { withoutMarks } from './names.js';
import { targetsOfSky } from './sky.js';
import { plainSlug, starSlug } from './starNames.js';
import { fromJD, toJD } from './time.js';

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

const MAX_PLACE_LENGTH = 120;
const MAX_CAMERA_COORDINATE = 20000;
const readNumber = (text, limit) => (text && Math.abs(Number(text)) <= limit ? Number(text) : null);
const coordinatesName = (lat, lon) => `${Math.abs(lat)}° ${lat < 0 ? 'S' : 'N'}, ${Math.abs(lon)}° ${lon < 0 ? 'W' : 'E'}`;

const readPlace = (params) => {
    const [lat, lon] = [readNumber(params.get('lat'), 90), readNumber(params.get('lon'), 180)];
    if (lat === null || lon === null) return null;
    const name = (params.get('place') ?? '').trim().slice(0, MAX_PLACE_LENGTH);
    const parts = name.split(', ');
    const [cityName, stateName, countryName] = parts.length === 3 ? parts : [];
    return { name: name || coordinatesName(lat, lon), cityName, stateName, countryName, lat, lon, alt: 0, timezone: tzlookup(lat, lon) };
};

/** { jd, location } of a link to a moment, or null. `location` is null if the link has no usable place. */
const readMoment = (params) => {
    const time = params.get('time') ?? '';
    const ms = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?Z$/.test(time) ? Date.parse(time) : NaN;
    return Number.isNaN(ms) ? null : { jd: toJD(ms), location: readPlace(params) };
};

/** Where the camera is and what it looks at, both from Earth. */
const readCamera = (params) => {
    const numbers = (params.get('camera') ?? '').split('_').map((text) => readNumber(text, MAX_CAMERA_COORDINATE));
    return numbers.length === 6 && !numbers.includes(null) ? { position: numbers.slice(0, 3), target: numbers.slice(3) } : null;
};

/** One's own position is rounded to about a kilometer, which changes sunrise by only a few seconds. */
const sharedPlace = ({ isCurrentLocation, lat, lon, name }) => (isCurrentLocation
    ? { lat: Number(lat.toFixed(2)), lon: Number(lon.toFixed(2)), name: '' }
    : { lat, lon, name });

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
    const moment = readMoment(params);
    return {
        moment,
        camera: moment && readCamera(params),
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

/** The URL for a state; defaults other than the language are left out, unrelated query parameters are kept. */
export const buildUrl = (location, { focus, sky, view, tab, term, tutorial, lang, moment = null, camera = null }) => {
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
    set('lang', lang); // always, so that a link looks the same to everyone, whatever language they used last
    const place = moment?.location && sharedPlace(moment.location);
    set('time', moment && `${new Date(Math.round(fromJD(moment.jd) / 1000) * 1000).toISOString().slice(0, 19)}Z`);
    set('lat', place && String(place.lat));
    set('lon', place && String(place.lon));
    set('place', place?.name);
    set('camera', moment && camera && [...camera.position, ...camera.target].map(Math.round).join('_'));
    const query = params.toString();
    const queryStart = location.hash.indexOf('?');
    const hash = queryStart === -1 ? location.hash : location.hash.slice(0, queryStart);
    return `${location.pathname}${query ? `?${query}` : ''}${hash === '#' || hash === '#/' ? '' : hash}`;
};
