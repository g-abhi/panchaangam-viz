import test from 'node:test';
import assert from 'node:assert/strict';
import { SKY_FIGURES } from '../src/data/constellations.js';
import { STARS } from '../src/data/stars.js';
import { targetsOfSky } from '../src/lib/sky.js';
import { buildUrl, readUrlState, slugFromTarget, targetFromSlug } from '../src/lib/viewState.js';
import { sliderToSpeed, speedToSlider, splitSpeed, REAL_TIME_SPEED } from '../src/lib/speed.js';

const loc = (search = '', hash = '') => ({ pathname: '/p/', search, hash });
const defaults = { focus: 'EARTH', sky: null, view: null, tab: 'panchaangam', term: null, tutorial: false, lang: 'en' };

test('defaults give a clean URL', () => {
    assert.equal(buildUrl(loc(), defaults), '/p/');
    assert.equal(buildUrl(loc('?utm_source=x'), defaults), '/p/?utm_source=x');
});

test('state survives a round trip through the URL', () => {
    const state = { focus: 'PLANET_5', sky: null, view: null, tab: 'funfacts', term: null, tutorial: true, lang: 'te' };
    const url = new URL(buildUrl(loc(), state), 'http://x');
    assert.deepEqual(readUrlState(url), state);
});

test('a star or constellation is in the URL with its Nakshatra or Rashi', () => {
    const urlOf = (focus, sky) => buildUrl(loc(), { ...defaults, focus, sky });
    assert.equal(urlOf('NAK_5', 'STAR_alOri'), '/p/?focus=ardra&star=betelgeuse');
    assert.equal(urlOf('RASI_4', 'STAR_alLeo'), '/p/?focus=leo&star=regulus');
    assert.equal(urlOf('NAK_14', 'FIGURE_Boötes'), '/p/?focus=svati&constellation=bootes');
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
    assert.equal(urlOf('glossary', 'adhika-masa'), '/p/?tab=glossary&term=adhika-masa');
    assert.equal(urlOf('funfacts', 'adhika-masa'), '/p/?tab=fun-facts');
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
