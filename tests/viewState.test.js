import test from 'node:test';
import assert from 'node:assert/strict';
import { buildUrl, readUrlState, slugFromTarget, targetFromSlug } from '../src/lib/viewState.js';
import { sliderToSpeed, speedToSlider, splitSpeed, REAL_TIME_SPEED } from '../src/lib/speed.js';

const loc = (search = '', hash = '') => ({ pathname: '/p/', search, hash });
const defaults = { focus: 'EARTH', view: null, tab: 'panchaangam', tutorial: false, lang: 'en' };

test('defaults give a clean URL', () => {
    assert.equal(buildUrl(loc(), defaults), '/p/');
    assert.equal(buildUrl(loc('?utm_source=x'), defaults), '/p/?utm_source=x');
});

test('state survives a round trip through the URL', () => {
    const state = { focus: 'PLANET_5', view: null, tab: 'funfacts', tutorial: true, lang: 'te' };
    const url = new URL(buildUrl(loc(), state), 'http://x');
    assert.deepEqual(readUrlState(url), state);
});

test('older links still work', () => {
    assert.equal(targetFromSlug('dhanista'), 'NAK_22');
    assert.equal(slugFromTarget('NAK_22'), 'dhanishta');
    assert.equal(readUrlState(loc('', '#/?focus=moon')).focus, 'MOON');
    assert.equal(readUrlState(loc('?focus=nonsense')).focus, 'EARTH');
});

test('a view link without a focus uses the centre of that view', () => {
    assert.equal(readUrlState(loc('?view=chakra')).focus, 'EARTH');
});

test('speed slider is reversible and centred on real time', () => {
    assert.equal(sliderToSpeed(0), REAL_TIME_SPEED);
    for (const v of [-80, -10, 25, 100]) assert.ok(Math.abs(speedToSlider(sliderToSpeed(v)) - v) < 1e-6);
    assert.deepEqual(splitSpeed(-1 / 24), { value: -1, unitId: 'hr' });
});
