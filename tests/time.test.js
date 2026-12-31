import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTime, fromJD, getLocalDate, localMidnightToJD, toJD } from '../src/lib/time.js';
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

test('degrees never lose an arcminute to rounding error', () => {
    assert.equal(toDMS(360 / 27), "13° 20'");
    assert.equal(toDMS((360 / 27) * 7), "93° 20'");
    assert.equal(toDMS(30), "30° 00'");
});
