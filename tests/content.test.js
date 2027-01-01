import test from 'node:test';
import assert from 'node:assert/strict';
import * as names from '../src/data/calendarNames.js';
import { UI_STRINGS } from '../src/data/uiStrings.js';
import { FUN_FACTS } from '../src/data/funFacts.js';
import { NAKSHATRA_CONSTELLATIONS } from '../src/data/constellations.js';
import { PUSHKARALU_RIVERS } from '../src/data/pushkaram.js';

const SIZES = {
    RASIS: 12, NAKSHATRAS: 27, TITHIS: 30, YOGAS: 27, KARANAS: 11, VARAMS: 7, MAASAMS: 12, SAMVATSARAMS: 60,
};

test('name tables are complete in both languages', () => {
    for (const [table, size] of Object.entries(SIZES)) {
        for (const lang of ['en', 'te']) {
            assert.equal(names[table][lang].length, size, `${table}.${lang}`);
            assert.equal(new Set(names[table][lang]).size, size, `${table}.${lang} has duplicates`);
        }
    }
    assert.equal(names.MAASAM_NAKSHATRA_ORIGINS.length, 12);
    assert.equal(PUSHKARALU_RIVERS.length, 12);
});

test('interface strings and articles exist in both languages', () => {
    assert.deepEqual(Object.keys(UI_STRINGS.en).sort(), Object.keys(UI_STRINGS.te).sort());
    assert.deepEqual(FUN_FACTS.en.map((f) => f.id), FUN_FACTS.te.map((f) => f.id));
});

test('every weekday ends in the word for day, so that the graha part can be linked', () => {
    for (const lang of ['en', 'te']) {
        for (const day of names.VARAMS[lang]) assert.ok(day.endsWith(names.VARAM_SUFFIX[lang]), day);
    }
    assert.equal(new Set(names.VARAM_GRAHAS).size, 7);
});

test('every Nakshatra has a figure', () => {
    assert.deepEqual(Object.keys(NAKSHATRA_CONSTELLATIONS), names.NAKSHATRAS.en);
});
