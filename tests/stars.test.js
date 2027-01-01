import test from 'node:test';
import assert from 'node:assert/strict';
import { NAKSHATRA_FIGURES, SKY_FIGURES } from '../src/data/constellations.js';
import { STARS } from '../src/data/stars.js';
import { starPosition, starsOfTarget } from '../src/lib/sky.js';

test('every star used in a figure has a position', () => {
    for (const { stars = [], lines } of [...Object.values(NAKSHATRA_FIGURES), ...SKY_FIGURES]) {
        for (const id of [...stars, ...lines.flat()]) assert.ok(STARS[id], id);
    }
});

test('well-known stars stand where published sidereal positions put them', () => {
    // Lahiri longitudes: Spica defines 180°; the others are its published separations along the ecliptic.
    for (const [id, longitude, latitude] of [['alVir', 180, -2.05], ['alLeo', 126, 0.46], ['alTau', 45.9, -5.47], ['alSco', 225.9, -4.57]]) {
        assert.ok(Math.abs(STARS[id][0] - longitude) < 0.1, `${id} longitude ${STARS[id][0]}`);
        assert.ok(Math.abs(STARS[id][1] - latitude) < 0.05, `${id} latitude ${STARS[id][1]}`);
    }
});

test('stars lie on the sphere, and every Nakshatra and Rasi has some', () => {
    assert.ok(Math.abs(Math.hypot(...starPosition('alBoo', 100)) - 100) < 1e-9);
    for (let i = 0; i < 27; i++) assert.ok(starsOfTarget(`NAK_${i}`).length > 0);
    for (let i = 0; i < 12; i++) assert.ok(starsOfTarget(`RASI_${i}`).length > 3);
});
