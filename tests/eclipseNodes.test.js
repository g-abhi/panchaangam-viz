import assert from 'node:assert/strict';
import test, { before } from 'node:test';
import { RASIS } from '../src/data/calendarNames.js';
import { FACT_TABLES } from '../src/data/factTables.js';
import { initEphemeris, moonLongitude, siderealFlags, sunLongitude, swe } from '../src/lib/ephemeris.js';
import { toJD } from '../src/lib/time.js';

// Greatest eclipse, in the order of the article's table.
const MAXIMA = ['2024-04-08T18:17:00Z', '2025-09-07T18:12:00Z', '2026-03-03T11:34:00Z', '2027-08-02T10:07:00Z'];
const NODES = { en: ['Rahu', 'Ketu'], te: ['రాహువు', 'కేతువు'] };

before(initEphemeris);

test('the Rahu and Ketu article lists the positions the ephemeris gives', () => {
    const { rows } = FACT_TABLES.rahu_ketu_eclipses;
    assert.equal(rows.length, MAXIMA.length);
    MAXIMA.forEach((date, i) => {
        const jd = toJD(Date.parse(date));
        const sun = sunLongitude(jd);
        const moon = moonLongitude(jd);
        const rahu = swe.calc_ut(jd, swe.SE_MEAN_NODE, siderealFlags())[0];
        const fromRahu = Math.abs(((moon - rahu + 540) % 360) - 180);
        const node = fromRahu < 90 ? 0 : 1;
        const distance = Math.round(node === 0 ? fromRahu : 180 - fromRahu);
        for (const lang of ['en', 'te']) {
            const place = (longitude) => `${RASIS[lang][Math.floor(longitude / 30)]} ${Math.floor(longitude % 30)}°`;
            assert.equal(rows[i][1][lang], place(sun));
            assert.equal(rows[i][2][lang], place(moon));
            assert.ok(rows[i][3][lang].startsWith(`${NODES[lang][node]}, ${distance}°`), rows[i][3][lang]);
        }
    });
});
