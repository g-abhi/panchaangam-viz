import assert from 'node:assert/strict';
import test, { before } from 'node:test';
import { RASIS } from '../src/data/calendarNames.js';
import { FACT_TABLES } from '../src/data/factTables.js';
import { findNewMoon, initEphemeris, moonLongitude, siderealFlags, sunLongitude, swe } from '../src/lib/ephemeris.js';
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

const DEG = Math.PI / 180;
const AU_KM = 149597870.7;
const wrap = (angle) => ((((angle % 360) + 540) % 360) - 180);

/** Moon against the Sun (New Moon) or against the centre of Earth's shadow (Full Moon), in degrees. */
const compare = (jd, full) => {
    const sun = swe.calc_ut(jd, swe.SE_SUN, siderealFlags());
    const moon = swe.calc_ut(jd, swe.SE_MOON, siderealFlags());
    const along = wrap(moon[0] - sun[0] - (full ? 180 : 0));
    return { along, gap: Math.hypot(along * Math.cos(moon[1] * DEG), moon[1]), sun, moon };
};

/** Largest gap that still gives an eclipse: the discs touch, seen from somewhere on Earth. */
const contactGap = ({ sun, moon }, full) => {
    const moonParallax = Math.asin(6378.137 / (moon[2] * AU_KM)) / DEG;
    const moonRadius = Math.asin(1737.4 / (moon[2] * AU_KM)) / DEG;
    const sunParallax = 8.794 / 3600 / sun[2];
    const sunRadius = 0.26656 / sun[2];
    return full
        ? 1.02 * (0.99834 * moonParallax + sunParallax - sunRadius) + moonRadius
        : moonParallax - sunParallax + sunRadius + moonRadius;
};

test('the distance limits hold for every New and Full Moon from 2001 to 2100', () => {
    const end = toJD(Date.parse('2101-01-01T00:00:00Z'));
    const limits = [{ always: 15, never: 18, count: 0 }, { always: 9, never: 12, count: 0 }];
    for (let newMoon = findNewMoon(toJD(Date.parse('2001-01-01T00:00:00Z')), 1); newMoon < end; newMoon = findNewMoon(newMoon + 1, 1)) {
        [false, true].forEach((full, kind) => {
            let jd = newMoon + (full ? 14.77 : 0);
            for (let i = 0; i < 8; i++) jd -= compare(jd, full).along / 12.19;
            let closest = { gap: Infinity };
            for (let offset = -0.12; offset <= 0.12; offset += 0.01) {
                const sample = compare(jd + offset, full);
                if (sample.gap < closest.gap) closest = sample;
            }
            const eclipse = closest.gap < contactGap(closest, full);
            const rahu = swe.calc_ut(jd, swe.SE_MEAN_NODE, siderealFlags())[0];
            const fromRahu = Math.abs(wrap(moonLongitude(jd) - rahu));
            const distance = Math.min(fromRahu, 180 - fromRahu);
            if (distance < limits[kind].always) assert.ok(eclipse, `no eclipse at ${distance}°, JD ${jd}`);
            if (distance > limits[kind].never) assert.ok(!eclipse, `eclipse at ${distance}°, JD ${jd}`);
            if (eclipse) limits[kind].count++;
        });
    }
    // Published catalogues list 224 solar and 143 partial or total lunar eclipses for the century.
    assert.ok(Math.abs(limits[0].count - 224) <= 1, `${limits[0].count} solar`);
    assert.ok(Math.abs(limits[1].count - 143) <= 1, `${limits[1].count} lunar`);
});

test("the Surya Siddhanta's own values give the average limits quoted in the article", () => {
    const moonMotion = 790.58; // mean daily motions, in arcminutes
    const sunMotion = 59.14;
    const greatestLatitude = 21600 / 80;                                 // 1.68
    const [sun, moon, earth] = [6500, 480, 1600];                        // yojanas: 4.1, 1.59
    const moonDisc = moon / 15;                                          // 4.3: 15 yojanas to 1'
    const sunDisc = (sun * 324000) / 4331500 / 15;                       // 4.2-3, orbits from 12.85-86
    const shadowDisc = (earth - ((sun - earth) * moon) / sun) / 15;      // 4.4-5
    const parallax = (moonMotion - sunMotion) / 15;                      // 5.10, at its greatest
    const limit = (gap) => Math.asin(gap / greatestLatitude) / DEG;
    assert.equal(greatestLatitude, 270);
    assert.equal(Math.round(limit((moonDisc + shadowDisc) / 2)), 12);
    assert.equal(Math.round(limit((moonDisc + sunDisc) / 2 + parallax) * 2) / 2, 17.5);
});
