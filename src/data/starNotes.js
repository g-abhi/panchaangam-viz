import { RASIS } from './calendarNames.js';
import { rashiName } from '../lib/names.js';
import { starPlacement } from '../lib/starPlacement.js';

// The constellations of the zodiac have the names of the Rashis, but for the Latin spelling of these two.
const zodiacName = (rasi) => ({ Scorpio: 'Scorpius', Capricorn: 'Capricornus' })[RASIS.en[rasi]] ?? RASIS.en[rasi];

const OTHERS = {
    Ori: { en: 'Orion', te: 'ఓరియన్ (Orion)', side: 'south' },
    Hya: { en: 'Hydra', te: 'హైడ్రా (Hydra)', side: 'south' },
    Crv: { en: 'Corvus', te: 'కార్వస్ (Corvus)', side: 'south' },
    Boo: { en: 'Boötes', te: 'బోవోటీస్ (Boötes)', side: 'north' },
    Aql: { en: 'Aquila', te: 'అక్విలా (Aquila)', side: 'north' },
    Del: { en: 'Delphinus', te: 'డెల్ఫినస్ (Delphinus)', side: 'north' },
    Peg: { en: 'Pegasus', te: 'పెగాసస్ (Pegasus)', side: 'north' },
    And: { en: 'Andromeda', te: 'ఆండ్రోమెడా (Andromeda)', side: 'north' },
};

const NOTES = {
    en: {
        outside: ({ single, constellations, rasis }) => {
            const names = constellations.map((id) => OTHERS[id].en).join(' and ');
            return `${single ? 'Its star is' : 'Its stars are'} in ${names}, ${OTHERS[constellations[0]].side} of the Sun's yearly path and outside the 12 zodiac constellations. Rāśis and Nakṣatras are both equal parts of that path, so it is counted in ${rasis.map((i) => rashiName(i, 'en')).join(' and ')} by its place along the path.`;
        },
        other: ({ starRasi, rasis }) =>
            `Its stars are in the constellation ${zodiacName(starRasi)}, yet it is counted in ${rashiName(rasis[0], 'en')}. A Rāśi is an equal 30° part of the Sun's yearly path, not the constellation it is named after. Real constellations differ in size, and this one reaches past its own 30°.`,
        shared: ({ single, starRasi, rasis, padas }) =>
            `${single ? 'Its star is' : 'Its stars are'} in the constellation ${zodiacName(starRasi)}, but ${padas.length > 1 ? `Pādas ${padas[0]}–${padas.at(-1)} are` : `Pāda ${padas[0]} is`} counted in ${rashiName(rasis[0], 'en')}. Rāśis are equal 30° parts of the Sun's yearly path, so a boundary between two of them can cut through a Nakṣatra.`,
    },
    te: {
        outside: ({ single, constellations, rasis }) => {
            const names = constellations.map((id) => OTHERS[id].te).join(', ');
            const side = OTHERS[constellations[0]].side === 'north' ? 'ఉత్తరాన' : 'దక్షిణాన';
            return `${single ? 'దీని తార' : 'దీని తారలు'} ${names} ${constellations.length > 1 ? 'తారామండలాలలో' : 'తారామండలంలో'} ${single ? 'ఉంది. అది' : 'ఉన్నాయి. అవి'} సూర్యుని వార్షిక మార్గానికి ${side}, రాశిచక్రంలోని 12 తారామండలాలకు బయట ${single ? 'ఉంది' : 'ఉన్నాయి'}. రాశులు, నక్షత్రాలు రెండూ ఆ మార్గంలోని సమాన భాగాలు; అందుకే ఆ మార్గంలో దీని స్థానాన్ని బట్టి దీన్ని ${rasis.map((i) => RASIS.te[i]).join(', ')} ${rasis.length > 1 ? 'రాశులలో' : 'రాశిలో'} లెక్కిస్తారు.`;
        },
        other: ({ starRasi, rasis }) =>
            `దీని తారలు ${RASIS.te[starRasi]} తారామండలంలో ఉన్నాయి, కానీ దీన్ని ${RASIS.te[rasis[0]]} రాశిలో లెక్కిస్తారు. రాశి అంటే సూర్యుని వార్షిక మార్గంలో 30° ఉన్న సమాన భాగం; అదే పేరున్న తారామండలం కాదు. ఆకాశంలోని తారామండలాలు వేర్వేరు పరిమాణాలలో ఉంటాయి; ఈ తారామండలం తన 30° భాగాన్ని దాటి విస్తరించింది.`,
        shared: ({ single, starRasi, rasis, padas }) =>
            `${single ? 'దీని తార' : 'దీని తారలు'} ${RASIS.te[starRasi]} తారామండలంలో ${single ? 'ఉంది' : 'ఉన్నాయి'}, కానీ దీని ${padas.length > 1 ? `${padas[0]}–${padas.at(-1)} పాదాలను` : `${padas[0]}వ పాదాన్ని`} ${RASIS.te[rasis[0]]} రాశిలో లెక్కిస్తారు. రాశులు సూర్యుని వార్షిక మార్గంలో 30° ఉన్న సమాన భాగాలు; అందుకే రెండు రాశుల సరిహద్దు ఒక నక్షత్రం మధ్యలో రావచ్చు.`,
    },
};

/** Why a Nakshatra's stars are not all in the constellation of its Rashi, or null if they are. */
export const starNote = (index, lang) => {
    const placement = starPlacement(index);
    return placement && NOTES[lang][placement.kind](placement);
};
