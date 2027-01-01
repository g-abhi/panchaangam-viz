import test from 'node:test';
import assert from 'node:assert/strict';
import * as names from '../src/data/calendarNames.js';
import { UI_STRINGS } from '../src/data/uiStrings.js';
import { NAVAGRAHA_STOTRAM } from '../src/data/verses.js';
import { FUN_FACTS } from '../src/data/funFacts.js';
import { NAKSHATRA_FIGURES } from '../src/data/constellations.js';
import { FACT_TABLES } from '../src/data/factTables.js';
import { GLOSSARY, GLOSSARY_TERMS } from '../src/data/glossary.js';
import { GRAHA_INFO } from '../src/data/astrologyData.js';
import { GRAHA_ORIGINS, NAKSHATRA_ORIGINS, RASI_ORIGINS } from '../src/data/nameOrigins.js';
import { withoutMarks } from '../src/lib/names.js';
import { PUSHKARALU_RIVERS } from '../src/data/pushkaram.js';

const SIZES = {
    RASIS: 12, NAKSHATRAS: 27, TITHIS: 30, YOGAS: 27, KARANAS: 11, VARAS: 7, MASAS: 12, SAMVATSARAS: 60,
};

test('name tables are complete in both languages', () => {
    for (const [table, size] of Object.entries(SIZES)) {
        for (const lang of ['en', 'te']) {
            assert.equal(names[table][lang].length, size, `${table}.${lang}`);
            assert.equal(new Set(names[table][lang]).size, size, `${table}.${lang} has duplicates`);
        }
    }
    assert.equal(names.MASA_NAKSHATRA_ORIGINS.length, 12);
    assert.equal(PUSHKARALU_RIVERS.length, 12);
});

test('interface strings and articles exist in both languages', () => {
    assert.deepEqual(Object.keys(UI_STRINGS.en).sort(), Object.keys(UI_STRINGS.te).sort());
    assert.deepEqual(FUN_FACTS.en.map((f) => f.id), FUN_FACTS.te.map((f) => f.id));
});

test('every weekday ends in the word for day, so that the graha part can be linked', () => {
    for (const lang of ['en', 'te']) {
        for (const day of names.VARAS[lang]) assert.ok(day.endsWith(names.VARA_SUFFIX[lang]), day);
    }
    assert.equal(new Set(names.VARA_GRAHAS).size, 7);
});

test('every card explains its name in both languages', () => {
    assert.equal(NAKSHATRA_ORIGINS.length, 27);
    assert.equal(RASI_ORIGINS.length, 12);
    assert.deepEqual(Object.keys(GRAHA_ORIGINS).sort(), Object.keys(GRAHA_INFO).sort());
    for (const { en, te } of [...NAKSHATRA_ORIGINS, ...RASI_ORIGINS, ...Object.values(GRAHA_ORIGINS)]) assert.ok(en && te);
});

test('every Nakṣatra has a figure', () => {
    assert.deepEqual(Object.keys(NAKSHATRA_FIGURES), names.NAKSHATRAS.en);
});

test('the Navagraha Stotra has a verse for each graha, in weekday order, in both scripts', () => {
    const { verses } = NAVAGRAHA_STOTRAM;
    assert.deepEqual(verses.map(({ target }) => target), [undefined, 'SUN', 'MOON', 'PLANET_4', 'PLANET_2', 'PLANET_5', 'PLANET_3', 'PLANET_6', 'RAHU', 'KETU', undefined, undefined, undefined]);
    for (const { devanagari, telugu, roman, meaning } of verses) {
        for (const text of [devanagari, telugu, roman]) assert.equal(text.split('\n').length, 2);
        assert.match(devanagari, /^[\u0900-\u097F\s]+$/);
        assert.match(telugu, /^[\u0C00-\u0C7F\u0964\u0965\s]+$/);
        assert.ok(meaning.en && meaning.te);
    }
});

test('each month opens the Nakṣatras it is named after', () => {
    const start = (name) => withoutMarks(name).slice(0, 4).toLowerCase();
    names.MASA_NAKSHATRA_ORIGINS.forEach(({ en, te, nakshatras }, month) => {
        assert.equal(te.split(' / ').length, nakshatras.length);
        const opened = nakshatras.map((i) => names.NAKSHATRAS.en[i]);
        assert.deepEqual(opened.map(start), en.split(' / ').map(start));
        // Purva Ashadha and Purva Bhadrapada both start with Purva, so check the second part against the month.
        if (nakshatras.length === 2) {
            const family = withoutMarks(names.MASAS.en[month]).slice(1, 7).toLowerCase();
            for (const name of opened) assert.ok(withoutMarks(name).toLowerCase().includes(family), name);
        }
    });
});

test('Sanskrit names are spelled in IAST in the interface', () => {
    const plain = /\b(Panch[a-z]+|Nakshatra|Rasi|Rashi|Surya|Chandra|Shukla|Krishna(?! river)|Paksha|Samvatsara|Maasa|Masa|Purnima|Pournami|Amavasya|Ayanamsa|Sankranti|Siddhanta|Rahu(?! Kalam)|Shani|Shukra|Mangala|Grahana|Karana|Vara|Varam)s?\b/;
    const check = (value, path) => {
        if (typeof value === 'string') assert.doesNotMatch(value, plain, path);
        else if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) check(child, `${path}.${key}`);
    };
    check({ UI_STRINGS, FUN_FACTS, GRAHA_INFO, NAKSHATRA_ORIGINS, RASI_ORIGINS, GRAHA_ORIGINS, GLOSSARY, NAKSHATRA_FIGURES, NAVAGRAHA_STOTRAM, FACT_TABLES }, '');
    check(names, 'names');
});

test('every glossary term is complete', () => {
    assert.equal(new Set(GLOSSARY_TERMS.map(({ id }) => id)).size, GLOSSARY_TERMS.length);
    for (const { id, en, te, def } of GLOSSARY_TERMS) assert.ok(/^[a-z-]+$/.test(id) && en && te && def.en && def.te, id);
});
