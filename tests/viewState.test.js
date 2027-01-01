import test from 'node:test';
import assert from 'node:assert/strict';
import { SKY_FIGURES } from '../src/data/constellations.js';
import { STARS } from '../src/data/stars.js';
import { targetsOfSky } from '../src/lib/sky.js';
import { buildUrl, readUrlState, slugFromTarget, targetFromSlug } from '../src/lib/viewState.js';
import { toJD } from '../src/lib/time.js';
import { sliderToSpeed, speedToSlider, splitSpeed, REAL_TIME_SPEED } from '../src/lib/speed.js';

const loc = (search = '', hash = '') => ({ pathname: '/p/', search, hash });
const defaults = { focus: 'EARTH', sky: null, view: null, tab: 'panchaangam', term: null, tutorial: false, lang: 'en', moment: null, camera: null };

test('defaults give a clean URL', () => {
    assert.equal(buildUrl(loc(), defaults), '/p/?lang=en');
    assert.equal(buildUrl(loc('?utm_source=x'), defaults), '/p/?utm_source=x&lang=en');
});

test('state survives a round trip through the URL', () => {
    const state = { focus: 'PLANET_5', sky: null, view: null, tab: 'funfacts', term: null, tutorial: true, lang: 'te', moment: null, camera: null };
    const url = new URL(buildUrl(loc(), state), 'http://x');
    assert.deepEqual(readUrlState(url), state);
});

test('a star or constellation is in the URL with its Nakshatra or Rashi', () => {
    const urlOf = (focus, sky) => buildUrl(loc(), { ...defaults, focus, sky });
    assert.equal(urlOf('NAK_5', 'STAR_alOri'), '/p/?focus=ardra&star=betelgeuse&lang=en');
    assert.equal(urlOf('RASI_4', 'STAR_alLeo'), '/p/?focus=leo&star=regulus&lang=en');
    assert.equal(urlOf('NAK_14', 'FIGURE_Boötes'), '/p/?focus=svati&constellation=bootes&lang=en');
    const items = [...Object.keys(STARS).map((id) => `STAR_${id}`), ...SKY_FIGURES.map(({ name }) => `FIGURE_${name}`)];
    for (const sky of items) {
        for (const focus of targetsOfSky(sky)) {
            const state = readUrlState(new URL(urlOf(focus, sky), 'http://x'));
            assert.deepEqual([state.focus, state.sky], [focus, sky]);
        }
    }
    assert.equal(readUrlState(loc('?star=betelgeuse')).focus, 'NAK_5');
    assert.equal(readUrlState(loc('?focus=leo&star=betelgeuse')).sky, null);
    assert.equal(readUrlState(loc('?star=nonsense')).focus, 'EARTH');
});

test('a glossary term is in the URL only with the glossary', () => {
    const urlOf = (tab, term) => buildUrl(loc(), { ...defaults, tab, term });
    assert.equal(urlOf('glossary', 'adhika-masa'), '/p/?tab=glossary&term=adhika-masa&lang=en');
    assert.equal(urlOf('funfacts', 'adhika-masa'), '/p/?tab=fun-facts&lang=en');
    assert.equal(readUrlState(loc('?tab=glossary&term=adhika-masa')).term, 'adhika-masa');
    assert.equal(readUrlState(loc('?tab=glossary&term=nonsense')).term, null);
});

test('addresses use plain letters', () => {
    for (let i = 0; i < 27; i++) assert.match(slugFromTarget(`NAK_${i}`), /^[a-z-]+$/);
});

test('older links still work', () => {
    assert.equal(targetFromSlug('dhanista'), 'NAK_22');
    assert.equal(slugFromTarget('NAK_22'), 'dhanishtha');
    for (const [slug, target] of [['ashwini', 'NAK_0'], ['arudra', 'NAK_5'], ['pushyami', 'NAK_7'], ['swati', 'NAK_14'], ['purvashadha', 'NAK_19'], ['ashlesha', 'NAK_8'], ['uttarashadha', 'NAK_20'], ['dhanishta', 'NAK_22']]) {
        assert.equal(targetFromSlug(slug), target);
    }
    assert.equal(readUrlState(loc('', '#/?focus=moon')).focus, 'MOON');
    assert.equal(readUrlState(loc('?focus=nonsense')).focus, 'EARTH');
});

test('a view link without a focus uses the center of that view', () => {
    assert.equal(readUrlState(loc('?view=chakra')).focus, 'EARTH');
});

test('speed slider is reversible and centered on real time', () => {
    assert.equal(sliderToSpeed(0), REAL_TIME_SPEED);
    for (const v of [-80, -10, 25, 100]) assert.ok(Math.abs(speedToSlider(sliderToSpeed(v)) - v) < 1e-6);
    assert.deepEqual(splitSpeed(-1 / 24), { value: -1, unitId: 'hr' });
});

test('a link to a moment opens the same time, place and camera', () => {
    const jd = toJD(Date.parse('1987-08-23T09:35:12Z'));
    const austin = { name: 'Austin, Texas, United States', lat: 30.26715, lon: -97.74306 };
    const camera = { position: [10.4, 200, -3000.2], target: [0, -5, 7] };
    const link = (moment, shot = camera) => new URL(buildUrl(loc('?tutorial=1'), { ...defaults, focus: 'NAK_5', moment, camera: shot }), 'http://x');
    const state = readUrlState(link({ jd, location: austin }));
    assert.ok(Math.abs(state.moment.jd - jd) < 1e-8);
    assert.equal(state.moment.location.timezone, 'America/Chicago');
    assert.equal(state.moment.location.cityName, 'Austin');
    assert.deepEqual([state.moment.location.name, state.moment.location.lat, state.moment.location.lon], [austin.name, austin.lat, austin.lon]);
    assert.deepEqual(state.camera, { position: [10, 200, -3000], target: [0, -5, 7] });
    assert.equal(state.focus, 'NAK_5');
    assert.equal(state.tutorial, false);
    // Once the time or place changes, they leave the address.
    assert.equal(buildUrl(link({ jd, location: austin }), defaults), '/p/?lang=en');
});

test('a link does not give away an exact position', () => {
    const url = buildUrl(loc(), { ...defaults, moment: { jd: 2461000, location: { isCurrentLocation: true, lat: 17.4123456, lon: 78.4567891 } } });
    assert.match(url, /lat=17\.41&lon=78\.46/);
    assert.ok(!url.includes('place'));
    assert.equal(readUrlState(new URL(url, 'http://x')).moment.location.name, '17.41° N, 78.46° E');
});

test('a broken link to a moment is ignored', () => {
    for (const query of ['?time=yesterday', '?time=2027-13-45T00:00Z', '?time=2027-01-01T10:00', '?lat=17&lon=78', '?camera=1_2_3_4_5_6']) {
        const { moment, camera } = readUrlState(loc(query));
        assert.deepEqual([moment, camera], [null, null], query);
    }
    assert.equal(readUrlState(loc('?time=2027-01-01T10:00Z&lat=95&lon=78')).moment.location, null);
    assert.equal(readUrlState(loc('?time=2027-01-01T10:00Z&camera=1_2_x_4_5_6')).camera, null);
});

test('the language is always in the URL', () => {
    for (const lang of ['en', 'te']) {
        const url = new URL(buildUrl(loc(), { ...defaults, lang }), 'http://x');
        assert.equal(url.search, `?lang=${lang}`);
        assert.equal(readUrlState(url).lang, lang);
    }
});
