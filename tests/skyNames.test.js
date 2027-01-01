import test from 'node:test';
import assert from 'node:assert/strict';
import { NAKSHATRAS, RASIS } from '../src/data/calendarNames.js';
import { GLOSSARY_TERMS } from '../src/data/glossary.js';
import { linkNames } from '../src/lib/skyNames.js';

const links = (text, options) => linkNames(text, options).filter((piece) => piece.target).map(({ text: name, target, sky }) => [name, target, ...(sky ? [sky] : [])]);

test('names in running text become links, and the text stays the same', () => {
    const text = "Jupiter's orbit, seen from Earth: Hasta is in Virgo.";
    assert.deepEqual(links(text), [['Jupiter', 'PLANET_5'], ['Earth', 'EARTH'], ['Hasta', 'NAK_12'], ['Virgo', 'RASI_5']]);
    assert.equal(linkNames(text).map((piece) => piece.text ?? piece).join(''), text);
});

test('every Rāśi and Nakṣatra is recognized in both languages', () => {
    for (const lang of ['en', 'te']) {
        RASIS[lang].forEach((name, i) => assert.deepEqual(links(name), [[name, `RASI_${i}`]]));
        NAKSHATRAS[lang].forEach((name, i) => assert.deepEqual(links(name), [[name, `NAK_${i}`]]));
    }
});

test('a link covers the English and the Sanskrit name', () => {
    assert.deepEqual(links('Jupiter (Guru) is in Leo (Siṃha).'), [['Jupiter (Guru)', 'PLANET_5'], ['Leo (Siṃha)', 'RASI_4']]);
    assert.deepEqual(links('Leo (Jupiter)'), [['Leo', 'RASI_4'], ['Jupiter', 'PLANET_5']]);
});

test('Telugu names are found with their endings', () => {
    assert.deepEqual(links('చంద్రునికి, సూర్యుని, రాహువుకు'), [['చంద్రునికి', 'MOON'], ['సూర్యుని', 'SUN'], ['రాహువుకు', 'RAHU']]);
    assert.deepEqual(links('సూర్యచంద్రుల'), [['సూర్య', 'SUN'], ['చంద్రుల', 'MOON']]);
    assert.deepEqual(links('శనివారం గురువు చెప్పిన సూర్య గ్రహణం'), []); // Saturday, teacher, solar eclipse
});

test('phrases that only contain a name are left alone', () => {
    assert.deepEqual(links('Full Moon, New Moon, Makara Saṅkrānti, the Sūrya Siddhānta, Sunday and Moonrise'), []);
});

test('a name is linked once in each paragraph, and never to itself', () => {
    assert.equal(links('The Moon and the Moon.').length, 1);
    assert.equal(links('The Moon.\n\nThe Moon.').length, 2);
    assert.deepEqual(links('The Moon orbits Earth.', { self: 'MOON' }), [['Earth', 'EARTH']]);
});

test('a constellation opens with the Nakṣatra the text is about', () => {
    assert.deepEqual(links('Betelgeuse, in Orion', { home: 'NAK_5' }), [['Betelgeuse', 'NAK_5', 'STAR_alOri'], ['Orion', 'NAK_5', 'FIGURE_Orion']]);
    assert.deepEqual(links('Orion'), [['Orion', 'NAK_4', 'FIGURE_Orion']]);
});

test('key terms link to the glossary, once in each text', () => {
    const terms = (text, options) => linkNames(text, options).filter((piece) => piece.term).map(({ text: name, term }) => [name, term]);
    assert.deepEqual(terms('A Tithi ends.\n\nAnother Tithi of the Adhika Māsa.'), [['Tithi', 'tithi'], ['Adhika Māsa', 'adhika-masa']]);
    assert.deepEqual(terms('The Sūrya Siddhānta on Candra Grahaṇa'), [['Sūrya Siddhānta', 'surya-siddhanta'], ['Candra Grahaṇa', 'grahana']]);
    assert.deepEqual(terms('అధిక మాసంలో అమావాస్యకు'), [['అధిక మాసంలో', 'adhika-masa'], ['అమావాస్యకు', 'amavasya']]);
    assert.deepEqual(terms('The graha is in the Rāśi Leo'), [['graha', 'graha'], ['Rāśi', 'rashi']]);
    assert.deepEqual(terms('One Tithi', { self: 'TERM_tithi' }), []);
});

test('each glossary term that can be linked is found in its own entry', () => {
    for (const { id, match, en, te, def } of GLOSSARY_TERMS.filter((term) => term.match)) {
        assert.ok(match.some((source) => new RegExp(source, 'u').test(`${en} ${te} ${def.en} ${def.te}`)), id);
    }
});
