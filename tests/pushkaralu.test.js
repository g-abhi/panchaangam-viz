import assert from 'node:assert/strict';
import test, { before } from 'node:test';
import { RASIS } from '../src/data/calendarNames.js';
import { initEphemeris, siderealFlags, swe } from '../src/lib/ephemeris.js';
import { toJD } from '../src/lib/time.js';

before(initEphemeris);

const jupiter = (jd) => swe.calc_ut(jd, swe.SE_JUPITER, siderealFlags())[0];
const midnight = (date) => toJD(Date.parse(`${date}T00:00:00+05:30`));
const rasiAt = (jd) => RASIS.en[Math.floor(jupiter(jd) / 30)];

test('Jupiter changes Rasi on the days the Pushkaralu article gives', () => {
    for (const [date, from, to] of [
        ['2020-03-30', 'Sagittarius', 'Capricorn'], ['2020-11-20', 'Sagittarius', 'Capricorn'], // Tungabhadra
        ['2026-10-31', 'Cancer', 'Leo'], ['2027-01-25', 'Leo', 'Cancer'], ['2027-06-26', 'Cancer', 'Leo'], // Godavari
    ]) {
        assert.deepEqual([rasiAt(midnight(date)), rasiAt(midnight(date) + 1)], [from, to], date);
    }
});

test('Jupiter seems to move backward for about four months, about every 13 months', () => {
    const turns = [];
    const isBackward = (jd) => ((jupiter(jd + 1) - jupiter(jd) + 540) % 360) - 180 < 0;
    for (let jd = midnight('2015-01-01'); jd < midnight('2039-01-01'); jd++) {
        if (!isBackward(jd - 1) && isBackward(jd)) turns.push({ start: jd });
        else if (isBackward(jd - 1) && !isBackward(jd) && turns.length > 0) turns.at(-1).end = jd;
    }
    const whole = turns.filter(({ end }) => end);
    assert.ok(whole.length > 15);
    for (const { start, end } of whole) assert.ok(end - start > 110 && end - start < 130, `${end - start} days`);
    const months = (whole.at(-1).start - whole[0].start) / (whole.length - 1) / 30.44;
    assert.ok(Math.abs(months - 13.1) < 0.3, `${months} months`);
});
