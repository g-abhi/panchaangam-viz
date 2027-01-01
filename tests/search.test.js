import test from 'node:test';
import assert from 'node:assert/strict';
import { search, SEARCH_ENTRIES } from '../src/lib/search.js';

const first = (text) => search(text)[0]?.action;

test('English, Sanskrit and Telugu names find the same thing', () => {
    for (const text of ['Jupiter', 'guru', 'Brihaspati', 'bṛhaspati', 'గురుడు']) assert.deepEqual(first(text), { target: 'PLANET_5' }, text);
    for (const text of ['leo', 'simha', 'Siṃha', 'సింహ']) assert.deepEqual(first(text), { target: 'RASI_4' }, text);
    assert.equal(first('betelgeuse').sky, 'STAR_alOri');
    assert.equal(first('orion').sky, 'FIGURE_Orion');
    assert.deepEqual(first('zodiac'), { view: 'chakra' });
});

test('usual spellings of Sanskrit are found', () => {
    const spellings = {
        NAK_14: ['Swati', 'Swathi', 'svati'], NAK_0: ['Ashwini', 'Aswini'], NAK_5: ['Arudra', 'Ardra'], NAK_7: ['Pushyami', 'Pushya'],
        NAK_22: ['Dhanishta'], NAK_15: ['Vishakha', 'Visakha'], NAK_19: ['Purvashada', 'purvashadha'], SUN: ['Surya', 'Soorya'],
    };
    for (const [target, texts] of Object.entries(spellings)) for (const text of texts) assert.ok(search(text).some(({ action }) => action.target === target), text);
    const terms = { panchanga: ['Panchangam', 'Panchaangam', 'panchang'], purnima: ['Pournami', 'Poornima'], ayana: ['Ayanam'], lagna: ['lagnam'], 'rahu-kala': ['Rahu Kalam'], rashi: ['rasi', 'raasi'], tithi: ['thithi'] };
    for (const [term, texts] of Object.entries(terms)) for (const text of texts) assert.ok(search(text).slice(0, 4).some(({ action }) => action.term === term), text);
});

test('articles are found by their text, and nonsense by nothing', () => {
    assert.ok(search('aryabhata').some(({ action }) => action.article === 'bhugol'));
    assert.deepEqual(search('zzqx'), []);
    assert.deepEqual(search('  '), []);
});

test('every entry has a name in both languages and can be opened', () => {
    for (const { title, action } of SEARCH_ENTRIES) assert.ok(title.en && title.te && (action.target || action.term || action.view || action.animation || action.article), title.en);
});
