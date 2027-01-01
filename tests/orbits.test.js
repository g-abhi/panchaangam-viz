import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { PLANET_DATA } from '../src/data/planets.js';
import { initEphemeris, siderealFlags, swe } from '../src/lib/ephemeris.js';
import { distanceAt, fromSun, orbitAround } from '../src/lib/orbits.js';
import { auToVisual, R_MOON_ORBIT, R_SUN_VIS, R_VIS_NAK, SKY_SCALE } from '../src/components/scene/sceneScale.js';

const START = 2461041.5; // January 1, 2026
const RAD = Math.PI / 180;
const place = ({ long, dist }) => [auToVisual(dist) * Math.cos(long * RAD), auToVisual(dist) * Math.sin(long * RAD)];

before(initEphemeris);

test('a straight line from Earth to the true longitude of a planet passes through it, inside the rings', () => {
    for (let day = 0; day < 11000; day += 41) {
        const [ex, ey] = place(fromSun(START + day, swe.SE_EARTH));
        for (const { id, name, visRadius } of PLANET_DATA) {
            const [px, py] = place(fromSun(START + day, id));
            const [dx, dy] = [px - ex, py - ey];
            const longitude = swe.calc_ut(START + day, id, siderealFlags())[0] * RAD;
            const miss = Math.abs(dx * Math.sin(longitude) - dy * Math.cos(longitude));
            assert.ok(miss < visRadius * 0.1, `${name.en} missed by ${miss}`);
            assert.ok(dx * Math.cos(longitude) + dy * Math.sin(longitude) > 0, name.en);
            assert.ok(Math.hypot(dx, dy) < R_VIS_NAK * SKY_SCALE * 0.95, name.en);
            assert.ok(Math.hypot(dx, dy) > R_MOON_ORBIT + visRadius, `${name.en} touches the Moon's orbit`);
            assert.ok(Math.hypot(px, py) > R_SUN_VIS + visRadius, `${name.en} touches the Sun`);
        }
    }
});

test('planets stay on their drawn orbits', () => {
    for (const { id, name, visRadius, orbitalPeriod } of PLANET_DATA) {
        const orbit = orbitAround(START, id, orbitalPeriod);
        for (let day = -1095; day <= 1095; day += 73) {
            const { long, dist } = fromSun(START + day, id);
            assert.ok(Math.abs(auToVisual(distanceAt(orbit, long) - dist)) < visRadius / 5, `${name.en} ${day}`);
        }
    }
});
