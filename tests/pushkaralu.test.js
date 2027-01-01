import assert from 'node:assert/strict';
import test, { before } from 'node:test';
import { RASIS } from '../src/data/calendarNames.js';
import { initEphemeris, siderealFlags, swe } from '../src/lib/ephemeris.js';
import { jupiterPath, overtakings, pathAt, rasiCrossings } from '../src/lib/jupiterPath.js';
import { toJD } from '../src/lib/time.js';

before(initEphemeris);

const jupiter = (jd) => swe.calc_ut(jd, swe.SE_JUPITER, siderealFlags())[0];
const midnight = (date) => toJD(Date.parse(`${date}T00:00:00+05:30`));
const rasiAt = (jd) => RASIS.en[Math.floor(jupiter(jd) / 30)];

test('Jupiter changes Rāśi on the days the Pushkaralu article gives', () => {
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

test('the animation crosses into Leo three times, on the days in the article, and back only while seen from Earth', () => {
    const start = midnight('2026-09-01');
    const path = jupiterPath(start, 365);
    const crossings = rasiCrossings(path, 4);
    assert.deepEqual(crossings.map((day) => new Date((start + day - 2440587.5 + 5.5 / 24) * 86400000).toISOString().slice(0, 10)), ['2026-10-31', '2027-01-25', '2027-06-26']);
    assert.deepEqual(crossings.map((day) => Math.sign(pathAt(path, day).seenSpeed)), [1, -1, 1]);
    for (let day = 0; day < 365; day++) assert.ok(pathAt(path, day).orbitSpeed > 0);
    const [overtaking, ...others] = overtakings(path);
    assert.equal(others.length, 0);
    assert.ok(pathAt(path, overtaking).seenSpeed < -0.12); // fastest backward
    // The line drawn from Earth to Jupiter points where Jupiter is seen.
    for (let day = 0; day <= 365; day += 5) {
        const { earth, jupiter, seen } = pathAt(path, day);
        const drawn = (Math.atan2(jupiter[1] - earth[1], jupiter[0] - earth[0]) * 180) / Math.PI;
        assert.ok(Math.abs(((drawn - seen + 540) % 360) - 180) < 0.05, `${drawn} ${seen}`);
    }
});
