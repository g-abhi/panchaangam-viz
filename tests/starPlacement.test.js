import assert from 'node:assert/strict';
import test from 'node:test';
import { NAKSHATRAS } from '../src/data/calendarNames.js';
import { NAKSHATRA_FIGURES } from '../src/data/constellations.js';
import { starNote } from '../src/data/starNotes.js';
import { STARS } from '../src/data/stars.js';
import { starPlacement } from '../src/lib/starPlacement.js';

const all = NAKSHATRAS.en.map((name, index) => ({ name, index, placement: starPlacement(index) }));
const named = (kind) => all.filter(({ placement }) => placement?.kind === kind).map(({ name }) => name);

test('only Mūla has its stars in the constellation of a different Rāśi', () => {
    assert.deepEqual(named('other'), ['Mūla']);
    assert.match(starNote(18, 'en'), /constellation Scorpius, yet it is counted in Sagittarius/);
});

test('nine Nakṣatras have stars outside the zodiac, and six are cut by a Rāśi boundary', () => {
    assert.deepEqual(named('outside'), ['Mṛgaśirā', 'Ārdrā', 'Āśleṣā', 'Hasta', 'Svātī', 'Śravaṇa', 'Dhaniṣṭhā', 'Pūrva Bhādrapadā', 'Uttara Bhādrapadā']);
    assert.deepEqual(named('shared'), ['Kṛttikā', 'Punarvasu', 'Uttara Phalgunī', 'Citrā', 'Viśākhā', 'Uttarāṣāḍhā']);
    assert.match(starNote(2, 'en'), /Taurus, but Pāda 1 is counted in Aries/);
    assert.match(starNote(13, 'en'), /^Its star is in the constellation Virgo, but Pādas 3–4 are counted in Libra/);
});

test('the notes put the stars on the right side of the path, in both languages', () => {
    for (const { index, name } of all.filter((n) => n.placement?.kind === 'outside')) {
        const north = NAKSHATRA_FIGURES[name].stars.every((id) => STARS[id][1] > 0);
        const south = NAKSHATRA_FIGURES[name].stars.every((id) => STARS[id][1] < 0);
        assert.ok(north || south, name);
        assert.ok(starNote(index, 'en').includes(north ? 'north of' : 'south of'), name);
        assert.ok(starNote(index, 'te').includes(north ? 'ఉత్తరాన' : 'దక్షిణాన'), name);
    }
    for (const { index } of all) assert.ok(!/undefined/.test(`${starNote(index, 'en')}${starNote(index, 'te')}`));
});
