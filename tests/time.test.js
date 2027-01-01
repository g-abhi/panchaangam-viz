import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTime, fromJD, getLocalDate, getLocalTime, hour24, localMidnightToJD, localTimeToJDs, toJD, zoneName } from '../src/lib/time.js';
import { toDMS } from '../src/lib/angles.js';

const iso = (jd) => new Date(Math.round(fromJD(jd).getTime() / 1000) * 1000).toISOString();

test('local midnight in assorted zones', () => {
    assert.equal(iso(localMidnightToJD(2025, 1, 15, 'Asia/Kolkata')), '2025-01-14T18:30:00.000Z');
    // Zones at UTC+0 used to come out a day early ("24:00" from Intl).
    assert.equal(iso(localMidnightToJD(2025, 1, 15, 'Europe/London')), '2025-01-15T00:00:00.000Z');
    assert.equal(iso(localMidnightToJD(2025, 1, 15, 'UTC')), '2025-01-15T00:00:00.000Z');
    assert.equal(iso(localMidnightToJD(2025, 7, 1, 'America/New_York')), '2025-07-01T04:00:00.000Z');
});

test('local midnight on the day DST begins', () => {
    assert.equal(iso(localMidnightToJD(2025, 3, 9, 'America/New_York')), '2025-03-09T05:00:00.000Z');
});

test('weekday uses the observer date', () => {
    const jd = toJD(Date.parse('2025-03-29T20:00:00Z'));
    assert.equal(getLocalDate(jd, 'Asia/Kolkata').weekday, 0);
    assert.equal(getLocalDate(jd, 'America/New_York').weekday, 6);
});

test('later days are counted', () => {
    const ref = toJD(Date.parse('2025-01-01T06:00:00Z'));
    assert.equal(formatTime(ref + 1, 'UTC', { refJD: ref }), '06:00 AM (+1)');
    assert.equal(formatTime(ref + 2, 'UTC', { refJD: ref }), '06:00 AM (+2)');
    assert.equal(formatTime(ref - 1, 'UTC', { refJD: ref }), '06:00 AM (−1)');
});

test('event times are given to the nearest minute', () => {
    const time = (text) => formatTime(toJD(Date.parse(text)), 'UTC', { refJD: toJD(Date.parse('2025-01-01T06:00:00Z')) });
    assert.equal(time('2025-01-01T06:48:29Z'), '06:48 AM');
    assert.equal(time('2025-01-01T06:48:31Z'), '06:49 AM');
    assert.equal(time('2025-01-01T23:59:45Z'), '12:00 AM (+1)');
});

test('degrees never lose an arcminute to rounding error', () => {
    assert.equal(toDMS(360 / 27), "13° 20'");
    assert.equal(toDMS((360 / 27) * 7), "93° 20'");
    assert.equal(toDMS(30), "30° 00'");
});

test('clock times in assorted zones, and back', () => {
    for (const zone of ['Asia/Kolkata', 'Asia/Kathmandu', 'America/New_York', 'Europe/London', 'UTC', 'Pacific/Apia']) {
        for (let minutes = 0; minutes < 1440; minutes += 7) {
            const time = { hour: Math.floor(minutes / 60), minute: minutes % 60 };
            const { jds, skipped } = localTimeToJDs(1995, 6, 15, time.hour, time.minute, zone);
            assert.equal(jds.length, 1);
            assert.equal(skipped, false);
            assert.deepEqual(getLocalTime(jds[0], zone), time, zone);
            assert.equal(getLocalDate(jds[0], zone).key, '1995-6-15');
        }
    }
    assert.equal(iso(localTimeToJDs(2027, 1, 1, 15, 5, 'Asia/Kolkata').jds[0]), '2027-01-01T09:35:00.000Z');
});

test('clock times that a clock change skips or repeats', () => {
    const skippedTime = localTimeToJDs(2025, 3, 9, 2, 30, 'America/New_York');
    assert.equal(skippedTime.skipped, true);
    assert.deepEqual(skippedTime.jds.map(iso), ['2025-03-09T07:30:00.000Z']); // 3:30 EDT
    const repeated = localTimeToJDs(2025, 11, 2, 1, 30, 'America/New_York');
    assert.deepEqual(repeated.jds.map(iso), ['2025-11-02T05:30:00.000Z', '2025-11-02T06:30:00.000Z']);
    assert.deepEqual(repeated.jds.map((jd) => zoneName(jd, 'America/New_York')), ['EDT', 'EST']);
});

test('a typed hour is read as 12-hour or 24-hour time', () => {
    const cases = [['3', false, 3], ['3', true, 15], ['12', false, 0], ['12', true, 12], ['15', false, 15], ['00', true, 0], ['05', true, 17], ['0', true, null], ['', false, null], ['24', false, null]];
    for (const [text, isPM, hour] of cases) assert.equal(hour24(text, isPM), hour, `${text} ${isPM}`);
});
