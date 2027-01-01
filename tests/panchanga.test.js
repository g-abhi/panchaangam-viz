import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { initEphemeris, siderealFlags, swe, findNewMoon, findUgadi, sunLongitude } from '../src/lib/ephemeris.js';
import { computePanchanga, karanaIndex, samvatsaraIndex } from '../src/lib/panchanga.js';
import { SAMVATSARAS } from '../src/data/calendarNames.js';
import { norm } from '../src/lib/angles.js';
import { formatTime, fromJD, toJD } from '../src/lib/time.js';

const HYDERABAD = { lat: 17.385, lon: 78.4867, alt: 0, timezone: 'Asia/Kolkata' };
const at = (iso, location = HYDERABAD, lang = 'en') => computePanchanga(toJD(Date.parse(iso)), location, lang);
const iso = (jd) => fromJD(jd).toISOString().slice(0, 16);

before(initEphemeris);

test('month boundaries are right within hours of a new moon', () => {
    const newMoon = toJD(Date.parse('2025-03-29T10:57:40Z'));
    for (const hours of [-20, -10, -2, -0.1]) {
        const jd = newMoon + hours / 24;
        assert.equal(iso(findNewMoon(jd, 1)).slice(0, 13), '2025-03-29T10', `next, ${hours}h`);
        assert.equal(iso(findNewMoon(jd, -1)).slice(0, 10), '2025-02-28', `previous, ${hours}h`);
    }
    for (const hours of [0.1, 2, 10, 20]) {
        const jd = newMoon + hours / 24;
        assert.equal(iso(findNewMoon(jd, -1)).slice(0, 13), '2025-03-29T10', `previous, ${hours}h`);
        assert.equal(iso(findNewMoon(jd, 1)).slice(0, 10), '2025-04-27', `next, ${hours}h`);
    }
});

test('month name does not change before the new moon', () => {
    assert.equal(at('2025-03-29T06:00:00Z').amanta, 'Phālguna');
    assert.equal(at('2025-03-29T12:00:00Z').amanta, 'Caitra');
});

test('Ugadi 2025: published date is March 30, Viśvāvasu begins', () => {
    const sunrise = at('2025-03-30T00:45:00Z');
    assert.equal(sunrise.tithi, 'Śukla Pratipad');
    assert.equal(sunrise.amanta, 'Caitra');
    assert.equal(sunrise.samvatsara, 'Viśvāvasu');
    assert.equal(sunrise.vara, 'Sunday');
    assert.equal(at('2025-03-29T06:00:00Z').samvatsara, 'Krodhī');
});

test('known intercalary months', () => {
    assert.equal(at('2023-08-01T06:00:00Z').amanta, 'Leap (Adhika) Śrāvaṇa');
    assert.equal(at('2026-06-01T06:00:00Z').amanta, 'Leap (Adhika) Jyeṣṭha');
    // Including the first hours of the month, where the old search picked the wrong new moon.
    const start = findNewMoon(toJD(Date.parse('2023-08-01T00:00:00Z')), -1);
    assert.equal(computePanchanga(start + 0.1, HYDERABAD).amanta, 'Leap (Adhika) Śrāvaṇa');
});

test('every year in the supported range has a Samvatsaram name', () => {
    for (let year = 1800; year <= 2399; year += 7) {
        const idx = samvatsaraIndex(toJD(Date.UTC(year, 6, 1)));
        assert.ok(SAMVATSARAS.en[idx], `year ${year}`);
    }
    assert.equal(SAMVATSARAS.en[samvatsaraIndex(toJD(Date.UTC(1927, 6, 1)))], 'Prabhava');
    assert.equal(SAMVATSARAS.en[samvatsaraIndex(toJD(Date.UTC(1867, 6, 1)))], 'Prabhava');
});

test('Makara Saṅkrānti 2025 falls on January 14', () => {
    assert.equal(at('2025-01-13T12:00:00Z').soura, 'Sagittarius (Dhanus)');
    assert.equal(at('2025-01-14T12:00:00Z').soura, 'Capricorn (Makara)');
});

test('karana cycle covers all 60 half-tithis', () => {
    const seq = Array.from({ length: 60 }, (_, i) => karanaIndex(i * 6 + 3));
    assert.equal(seq[0], 10);
    assert.deepEqual(seq.slice(57), [7, 8, 9]);
    for (let k = 0; k < 7; k++) assert.equal(seq.filter((x) => x === k).length, 8);
});

test('sunrise in Hyderabad is close to published times', () => {
    // timeanddate-style sunrise for Jan 1 is about 06:46 IST
    assert.match(at('2025-01-01T06:00:00Z').sunrise, /^06:4[4-8] AM$/);
});

test('polar night has no sunrise', () => {
    const tromso = { lat: 69.65, lon: 18.96, alt: 0, timezone: 'Europe/Oslo' };
    const day = at('2024-12-21T11:00:00Z', tromso);
    assert.ok(day.sunrise === '—' || /\(\+\d+\)/.test(day.sunrise), day.sunrise);
});

test('eclipses appear only on the local day they are visible', () => {
    const lunar = at('2025-09-07T12:00:00Z').eclipse;
    assert.equal(lunar.type, 'LUNAR');
    assert.equal(lunar.classification, 'Total');
    assert.equal(lunar.obscuration, null);
    assert.ok(Math.abs(lunar.magnitude - 1.36) < 0.02);
    assert.ok(Math.abs(lunar.totalityDuration / 60 - 82) < 2);
    assert.equal(at('2025-09-06T06:00:00Z').eclipse, null);
    assert.equal(at('2025-09-09T06:00:00Z').eclipse, null);

    const dallas = { lat: 32.7767, lon: -96.797, alt: 0, timezone: 'America/Chicago' };
    const solar = at('2024-04-08T15:00:00Z', dallas).eclipse;
    assert.equal(solar.type, 'SOLAR');
    assert.equal(solar.classification, 'Total');
    assert.equal(solar.obscuration, 100);
    assert.ok(solar.totalityDuration > 200 && solar.totalityDuration < 260);
    assert.equal(at('2024-04-08T15:00:00Z').eclipse, null, 'not visible from Hyderabad');
});

test('Lahiri ayanamsa is about 24.2° today and near zero in 285 CE', () => {
    assert.ok(Math.abs(swe.get_ayanamsa_ut(toJD(Date.UTC(2026, 0, 1))) - 24.22) < 0.02);
    const a = swe.get_ayanamsa_ut(swe.julday(285, 3, 22, 0));
    assert.ok(Math.min(a, 360 - a) < 0.05);
});

test('Telugu output uses Telugu names', () => {
    const te = at('2025-03-30T00:45:00Z', HYDERABAD, 'te');
    assert.equal(te.samvatsara, 'విశ్వావసు');
    assert.equal(te.vara, 'ఆదివారం');
});

test('Ugadi is a new moon with the Sun in Mīna', () => {
    for (const year of [1850, 2000, 2026, 2300]) {
        const lon = sunLongitude(findUgadi(year));
        assert.ok(lon >= 330 || lon < 1, `${year}: ${lon}`);
    }
});

test('a solar eclipse at sunrise or sunset lists only what can be seen', () => {
    const rising = at('2035-09-02T03:00:00Z').eclipse; // from Hyderabad; it begins at 4:54 AM, before sunrise
    assert.deepEqual(Object.keys(rising.contacts), ['sunrise', 'maximum', 'fourthContact']);
    assert.match(rising.contacts.sunrise, /^06:0\d AM$/);
    assert.equal(rising.overallDuration, null);
    const setting = at('2034-03-20T06:00:00Z', { lat: 26.1, lon: 91.8, alt: 0, timezone: 'Asia/Kolkata' }).eclipse; // Guwahati
    assert.deepEqual(Object.keys(setting.contacts), ['firstContact', 'maximum', 'sunset']);
    const whole = at('2027-08-02T06:00:00Z').eclipse;
    // timeanddate.com: 3:58, 4:47 and 5:33 PM, with the seconds cut off.
    assert.deepEqual(whole.contacts, { firstContact: '03:58 PM', maximum: '04:48 PM', fourthContact: '05:33 PM' });
});

test('rise and set times agree with published ones', () => {
    // US Naval Observatory: rise and set times, to the nearest minute.
    const day = at('2027-01-12T06:00:00Z');
    assert.deepEqual([day.sunrise, day.sunset, day.moonrise, day.moonset], ['06:49 AM', '06:00 PM', '09:39 AM', '09:44 PM']);
    const newYork = at('2027-02-10T17:00:00Z', { lat: 40.7128, lon: -74.006, alt: 0, timezone: 'America/New_York' });
    assert.deepEqual([newYork.sunrise, newYork.sunset, newYork.moonrise, newYork.moonset], ['06:56 AM', '05:25 PM', '08:30 AM', '09:42 PM']);
});

test('the Pada changes at the time shown, and the last one ends with the Nakshatra', () => {
    const MINUTE = 1 / 1440;
    let jd = toJD(Date.parse('2027-01-01T18:00:00Z'));
    for (let i = 0; i < 12; i++) {
        const now = computePanchanga(jd, HYDERABAD);
        assert.equal(now.padaUntil === now.nakshatraUntil, now.pada === 4, `Pada ${now.pada}`);
        // Step to the first minute of the next Pada.
        let next = now;
        for (let t = jd; next.pada === now.pada; t += MINUTE) {
            assert.ok(t - jd < 0.35);
            jd = t;
            const moon = norm(swe.calc_ut(t, swe.SE_MOON, siderealFlags())[0]);
            next = { pada: Math.floor((moon % (360 / 27)) / (360 / 108)) + 1 };
        }
        const shown = now.padaUntil.replace(/ \(.*/, '');
        const near = [jd - MINUTE, jd].map((t) => formatTime(t, HYDERABAD.timezone));
        assert.ok(near.includes(shown), `${shown} is not ${near.join(' or ')}`);
    }
});
