// Bilingual (English & Telugu) astronomical and Vedic reference data
// for interactive Graha/Rashi/Nakshatra inspection, Fun Facts, and Sidereal vs Solar Day simulation.

import { RASIS, NAKSHATRAS } from './calendarNames.js';

export { RASIS as RASI_NAMES, NAKSHATRAS as NAKSHATRA_NAMES };

// Parāśarī Rashi Lordship: index 0 (Aries) .. 11 (Pisces) -> graha key
export const RASI_LORDS = [
    'PLANET_4', // 0: Aries (Mesha) -> Mars
    'PLANET_3', // 1: Taurus (Vrishabha) -> Venus
    'PLANET_2', // 2: Gemini (Mithuna) -> Mercury
    'MOON',     // 3: Cancer (Karka) -> Moon
    'SUN',      // 4: Leo (Simha) -> Sun
    'PLANET_2', // 5: Virgo (Kanya) -> Mercury
    'PLANET_3', // 6: Libra (Tula) -> Venus
    'PLANET_4', // 7: Scorpio (Vrishchika) -> Mars
    'PLANET_5', // 8: Sagittarius (Dhanus) -> Jupiter
    'PLANET_6', // 9: Capricorn (Makara) -> Saturn
    'PLANET_6', // 10: Aquarius (Kumbha) -> Saturn
    'PLANET_5', // 11: Pisces (Mina) -> Jupiter
];

// Canonical order of the 9 Navagrahas
export const NAVAGRAHA_KEYS = [
    'SUN',
    'MOON',
    'PLANET_4', // Mars
    'PLANET_2', // Mercury
    'PLANET_5', // Jupiter
    'PLANET_3', // Venus
    'PLANET_6', // Saturn
    'RAHU',
    'KETU',
];

export const GRAHA_TEAMS = {
    deva: {
        label: { en: "Deva", te: "దేవ వర్గం" },
        head: 'PLANET_5', // Jupiter (Devaguru / Brihaspati)
        headTitle: { en: "Devaguru", te: "దేవగురు" },
        members: ['SUN', 'MOON', 'PLANET_4', 'PLANET_5'],
    },
    asura: {
        label: { en: "Asura", te: "అసుర వర్గం" },
        head: 'PLANET_3', // Venus (Asuraguru / Shukracharya)
        headTitle: { en: "Asuraguru", te: "అసురగురు" },
        members: ['PLANET_3', 'PLANET_6', 'PLANET_2', 'RAHU', 'KETU'],
    }
};

export const GRAHA_INFO = {
    SUN: {
        key: 'SUN',
        isGraha: true,
        name: { en: "Sun", te: "సూర్యుడు" },
        sanskrit: { en: "Sūrya", te: "సూర్య" },
        color: "#fbbf24",
        lordOf: [4], // Leo
        team: 'deva',
        simPlanetId: null,
        science: {
            rotation: { en: "~25.05 d (equator) • ~34 d (poles) [sidereal]", te: "~25.05 రో. (భూమధ్యరేఖ) • ~34 రో. (ధ్రువాలు) [నక్షత్ర]" },
            rotationDir: { en: "CCW (Prograde)", te: "అపసవ్య దిశ (CCW)" },
            revolution: { en: "~230 million yrs (Milky Way orbit)", te: "~23 కోట్ల సం. (పాలపుంత కక్ష్య)" },
            tilt: { en: "7.25° (to ecliptic)", te: "7.25° (క్రాంతివృత్తానికి)" },
            fact: {
                en: "Contains 99.86% of the solar system's mass. Differential rotation means its equator spins faster than its poles.",
                te: "సౌర కుటుంబ ద్రవ్యరాశిలో 99.86% సూర్యునిలోనే ఉంటుంది. ఘనపదార్థం కాకపోవడంతో ధ్రువాల కంటే భూమధ్యరేఖ వేగంగా తిరుగుతుంది."
            }
        }
    },
    MOON: {
        key: 'MOON',
        isGraha: true,
        name: { en: "Moon", te: "చంద్రుడు" },
        sanskrit: { en: "Candra", te: "చంద్ర" },
        color: "#e2e8f0",
        lordOf: [3], // Cancer
        team: 'deva',
        simPlanetId: null,
        science: {
            rotation: { en: "27.32 d (sidereal, tidally locked) • 29.53 d (solar day)", te: "27.32 రో. (నక్షత్ర, టైడల్ లాక్) • 29.53 రో. (సౌర దినం)" },
            rotationDir: { en: "CCW (Prograde)", te: "అపసవ్య దిశ (CCW)" },
            revolution: { en: "27.32 d (sidereal) • 29.53 d (synodic)", te: "27.32 రో. (నక్షత్ర) • 29.53 రో. (చాంద్రమాసం)" },
            tilt: { en: "5.14° orbit tilt (1.54° axial)", te: "5.14° కక్ష్య (1.54° అక్షం)" },
            fact: {
                en: "Moves ~13.2° eastward per day against the stars, causing moonrise to shift ~50 minutes later on average each day.",
                te: "నక్షత్రాలతో పోలిస్తే రోజుకు ~13.2° తూర్పుకు కదులుతుంది; అందుకే చంద్రోదయం సగటున ప్రతిరోజూ ~50 ని. ఆలస్యమవుతుంది."
            }
        }
    },
    EARTH: {
        key: 'EARTH',
        isGraha: false,
        name: { en: "Earth", te: "భూమి" },
        sanskrit: { en: "Pṛthvī / Bhūgola", te: "పృథ్వీ / భూగోళం" },
        color: "#60a5fa",
        lordOf: [],
        team: null,
        simPlanetId: 'earth',
        science: {
            rotation: { en: "23h 56m 04s (sidereal) • 24h 00m 00s (solar day)", te: "23 గం. 56 ని. 04 సె. (నక్షత్ర) • 24 గం. 00 ని. 00 సె. (సౌర దినం)" },
            rotationDir: { en: "CCW (Prograde)", te: "అపసవ్య దిశ (CCW)" },
            revolution: { en: "365.256 d (sidereal) • 365.242 d (tropical)", te: "365.256 రో. (నక్షత్ర) • 365.242 రో. (సాయన)" },
            tilt: { en: "23.44° (causes seasons)", te: "23.44° (ఋతువులకు కారణం)" },
            fact: {
                en: "Earth is the vantage point for Vedic Pañcāṅga rather than one of the 9 Navagrahas. Its ~1° daily orbital advance adds ~4 minutes to make a 24-hour solar day.",
                te: "పంచాంగాన్ని భూమి నుండి చూసి లెక్కిస్తాము; భూమి నవగ్రహాలలో ఒకటి కాదు. సూర్యుని చుట్టూ రోజుకు ~1° కదలడం వల్ల సౌర దినం ~4 నిమిషాలు ఎక్కువగా (24 గం.) ఉంటుంది."
            }
        }
    },
    PLANET_2: {
        key: 'PLANET_2',
        isGraha: true,
        name: { en: "Mercury", te: "బుధుడు" },
        sanskrit: { en: "Budha", te: "బుధ" },
        color: "#a1a1aa",
        lordOf: [2, 5], // Gemini, Virgo
        team: 'asura',
        simPlanetId: 'mercury',
        science: {
            rotation: { en: "58.65 d (sidereal) • 175.94 d (solar day)", te: "58.65 రో. (నక్షత్ర) • 175.94 రో. (సౌర దినం)" },
            rotationDir: { en: "CCW (Prograde)", te: "అపసవ్య దిశ (CCW)" },
            revolution: { en: "87.97 Earth days", te: "87.97 భూమి రోజులు" },
            tilt: { en: "0.03°", te: "0.03°" },
            fact: {
                en: "Locked in a 3:2 spin–orbit resonance: it spins 3 times for every 2 orbits, making a single solar day (175.94 d) twice as long as its year!",
                te: "3:2 భ్రమణ–కక్ష్యా అనునాదం వల్ల 2 సూర్య ప్రదక్షిణలలో 3 సార్లు తన చుట్టూ తిరుగుతుంది — ఒక సౌర దినం (175.94 రో.) దాని సంవత్సరం కంటే రెట్టింపు!"
            }
        }
    },
    PLANET_3: {
        key: 'PLANET_3',
        isGraha: true,
        name: { en: "Venus", te: "శుక్రుడు" },
        sanskrit: { en: "Śukra", te: "శుక్ర" },
        color: "#fef3c7",
        lordOf: [1, 6], // Taurus, Libra
        team: 'asura',
        simPlanetId: 'venus',
        science: {
            rotation: { en: "243.03 d (sidereal) • 116.75 d (solar day)", te: "243.03 రో. (నక్షత్ర) • 116.75 రో. (సౌర దినం)" },
            rotationDir: { en: "CW (Retrograde)", te: "సవ్య దిశ (CW / విలోమ)" },
            revolution: { en: "224.70 Earth days", te: "224.70 భూమి రోజులు" },
            tilt: { en: "177.4° (nearly upside down)", te: "177.4° (దాదాపు తలకిందులుగా)" },
            fact: {
                en: "Spins backward so slowly that its sidereal day (243.03 d) is longer than its year (224.70 d), and the Sun rises in the west and sets in the east.",
                te: "వెనక్కి (సవ్య దిశలో) చాలా నెమ్మదిగా తిరుగుతుంది; నక్షత్ర దినం (243.03 రో.) దాని సంవత్సరం (224.70 రో.) కంటే ఎక్కువ, సూర్యుడు పడమర ఉదయించి తూర్పున అస్తమిస్తాడు."
            }
        }
    },
    PLANET_4: {
        key: 'PLANET_4',
        isGraha: true,
        name: { en: "Mars", te: "కుజుడు" },
        sanskrit: { en: "Maṅgala / Kuja", te: "మంగళ / కుజ" },
        color: "#fb7185",
        lordOf: [0, 7], // Aries, Scorpio
        team: 'deva',
        simPlanetId: 'mars',
        science: {
            rotation: { en: "24h 37m 23s (sidereal) • 24h 39m 35s (solar day)", te: "24 గం. 37 ని. 23 సె. (నక్షత్ర) • 24 గం. 39 ని. 35 సె. (సౌర దినం)" },
            rotationDir: { en: "CCW (Prograde)", te: "అపసవ్య దిశ (CCW)" },
            revolution: { en: "686.98 Earth days (~1.88 yrs)", te: "686.98 భూమి రోజులు (~1.88 సం.)" },
            tilt: { en: "25.19°", te: "25.19°" },
            fact: {
                en: "A Martian solar day (sol) and axial tilt are remarkably close to Earth's, giving Mars four distinct — though nearly twice as long — seasons.",
                te: "కుజుని సౌర దినం (sol), అక్షపు వంపు భూమికి చాలా దగ్గరగా ఉంటాయి; అందుకే అక్కడ భూమి లాగే (దాదాపు రెట్టింపు పొడవైన) నాలుగు ఋతువులు ఉంటాయి."
            }
        }
    },
    PLANET_5: {
        key: 'PLANET_5',
        isGraha: true,
        name: { en: "Jupiter", te: "గురుడు" },
        sanskrit: { en: "Guru / Bṛhaspati", te: "గురు / బృహస్పతి" },
        color: "#f59e0b",
        lordOf: [8, 11], // Sagittarius, Pisces
        team: 'deva',
        simPlanetId: 'jupiter',
        science: {
            rotation: { en: "9h 55m 30s (sidereal) • 9h 55m 33s (solar day)", te: "9 గం. 55 ని. 30 సె. (నక్షత్ర) • 9 గం. 55 ని. 33 సె. (సౌర దినం)" },
            rotationDir: { en: "CCW (Prograde)", te: "అపసవ్య దిశ (CCW)" },
            revolution: { en: "11.86 Earth years (4,333 d)", te: "11.86 భూమి సం. (4,333 రో.)" },
            tilt: { en: "3.13°", te: "3.13°" },
            fact: {
                en: "Fastest-spinning planet in the solar system. Its ~11.86-year orbit sets the 12-year Pushkaralu river festival cycle.",
                te: "సౌర కుటుంబంలో అత్యంత వేగంగా తిరిగే గ్రహం. దీని ~11.86 ఏళ్ల కక్ష్య 12 ఏళ్ల పుష్కరాల చక్రాన్ని నిర్ణయిస్తుంది."
            }
        }
    },
    PLANET_6: {
        key: 'PLANET_6',
        isGraha: true,
        name: { en: "Saturn", te: "శని" },
        sanskrit: { en: "Śani", te: "శని" },
        color: "#fcd34d",
        lordOf: [9, 10], // Capricorn, Aquarius
        team: 'asura',
        simPlanetId: 'saturn',
        science: {
            rotation: { en: "~10h 33m 38s (sidereal, Cassini 2019) • ~10h 33m 40s (solar day)", te: "~10 గం. 33 ని. 38 సె. (నక్షత్ర, Cassini 2019) • ~10 గం. 33 ని. 40 సె. (సౌర దినం)" },
            rotationDir: { en: "CCW (Prograde)", te: "అపసవ్య దిశ (CCW)" },
            revolution: { en: "29.46 Earth years (10,759 d)", te: "29.46 భూమి సం. (10,759 రో.)" },
            tilt: { en: "26.73°", te: "26.73°" },
            fact: {
                en: "Saturn and Jupiter meet about every 20 years; every third meeting (~60 years: ~2 Saturn and ~5 Jupiter orbits) falls in nearly the same part of the sky, a pattern often linked to the cycle of 60 named years (Saṃvatsara).",
                te: "శని, గురుడు ~20 ఏళ్లకు ఒకసారి కలుస్తాయి; ప్రతి మూడవ కలయిక (~60 ఏళ్లు: శని ~2, గురుడు ~5 ప్రదక్షిణలు) దాదాపు ఒకే చోట జరుగుతుంది — 60 సంవత్సరాల చక్రానికి దీనితో సంబంధం ఉందని తరచూ చెబుతారు."
            }
        }
    },
    RAHU: {
        key: 'RAHU',
        isGraha: true,
        isNode: true,
        name: { en: "Rāhu", te: "రాహువు" },
        sanskrit: { en: "North Lunar Node", te: "ఉత్తర చంద్ర పాతం" },
        color: "#4ade80",
        lordOf: [],
        lordNote: {
            en: "None (Chāyā Graha / shadow node)",
            te: "లేదు (ఛాయా గ్రహం)"
        },
        team: 'asura',
        simPlanetId: null,
        eclipseUse: {
            en: "An eclipse needs two things at once: a New or Full Moon, and the Moon close to Rāhu or Ketu.\n\nSolar eclipse (Sūrya Grahaṇa), as the New Moon day (Amāvāsyā) ends: if the Moon is within about 15° of Rāhu or Ketu, there is always one somewhere on Earth. From 15° to 18° there may be. Beyond 18° there is none.\n\nLunar eclipse (Candra Grahaṇa), as the Full Moon day (Pūrṇimā) ends: within about 9° there is always one. From 9° to 12° there may be. Beyond 12° the Moon misses Earth's dark shadow.\n\nWhy distance matters: at Rāhu or Ketu the Moon is exactly on the Sun's path. Farther away it is above or below that path, and this gap is its latitude (vikṣepa). At 12° the gap is about 1°, which is twice the width of the Moon.\n\nRāhu is the point that is calculated (the texts call it pāta, the node), and it moves backward through the Rāśis. Both kinds of eclipse can happen near Rāhu. Examples: the solar eclipse of April 8, 2024, and the lunar eclipse of September 7, 2025.",
            te: "గ్రహణానికి రెండు విషయాలు ఒకేసారి జరగాలి: అమావాస్య లేదా పౌర్ణమి కావాలి, చంద్రుడు రాహువు లేదా కేతువు దగ్గర ఉండాలి.\n\nసూర్య గ్రహణం (అమావాస్య ముగిసే సమయం): చంద్రుడు రాహువు లేదా కేతువుకు సుమారు 15° లోపు ఉంటే భూమిపై ఎక్కడో ఒక చోట తప్పక గ్రహణం ఉంటుంది. 15° నుండి 18° మధ్య ఉండవచ్చు, ఉండకపోవచ్చు. 18° దాటితే ఉండదు.\n\nచంద్ర గ్రహణం (పౌర్ణమి ముగిసే సమయం): సుమారు 9° లోపు ఉంటే తప్పక ఉంటుంది. 9° నుండి 12° మధ్య ఉండవచ్చు, ఉండకపోవచ్చు. 12° దాటితే చంద్రుడు భూమి ముదురు నీడలోకి రాడు.\n\nదూరం ఎందుకు ముఖ్యం: రాహువు లేదా కేతువు వద్ద చంద్రుడు సరిగ్గా సూర్యుని మార్గంపై ఉంటాడు. దూరం పెరిగే కొద్దీ ఆ మార్గానికి పైన లేదా కింద ఉంటాడు; ఈ తేడానే విక్షేపం. 12° వద్ద ఈ తేడా సుమారు 1°, అంటే చంద్రుని వెడల్పుకు రెండింతలు.\n\nగణనలో కనుగొనే బిందువు రాహువే (గ్రంథాలలో దీని పేరు పాతం); ఇది రాశులలో వెనుకకు కదులుతుంది. రెండు రకాల గ్రహణాలూ రాహువు దగ్గర రావచ్చు. ఉదాహరణలు: 2024 ఏప్రిల్ 8 సూర్య గ్రహణం, 2025 సెప్టెంబర్ 7 చంద్ర గ్రహణం."
        },
        science: {
            rotation: { en: "N/A (mathematical orbital point)", te: "వర్తించదు (గణిత కక్ష్యా బిందువు)" },
            rotationDir: { en: "CW / Retrograde drift", te: "సవ్య / వక్ర గమనం (CW)" },
            revolution: { en: "18.61 yrs (retrograde nodal cycle)", te: "18.61 సం. (వక్ర పాత చక్రం)" },
            tilt: { en: "5.14° (Moon–ecliptic intersection)", te: "5.14° (చంద్ర–సూర్య మార్గ ఖండన)" },
            fact: {
                en: "Ascending point where the Moon crosses north of the ecliptic. Eclipses happen when a New or Full Moon occurs near Rāhu or Ketu.",
                te: "చంద్రుడు క్రాంతివృత్తాన్ని దక్షిణం నుండి ఉత్తరానికి దాటే బిందువు. అమావాస్య లేదా పూర్ణిమ రాహు–కేతువుల వద్ద వచ్చినప్పుడు గ్రహణాలు సంభవిస్తాయి."
            }
        }
    },
    KETU: {
        key: 'KETU',
        isGraha: true,
        isNode: true,
        name: { en: "Ketu", te: "కేతువు" },
        sanskrit: { en: "South Lunar Node", te: "దక్షిణ చంద్ర పాతం" },
        color: "#f87171",
        lordOf: [],
        lordNote: {
            en: "None (Chāyā Graha / shadow node)",
            te: "లేదు (ఛాయా గ్రహం)"
        },
        team: 'asura',
        simPlanetId: null,
        eclipseUse: {
            en: "An eclipse needs two things at once: a New or Full Moon, and the Moon close to Rāhu or Ketu.\n\nSolar eclipse (Sūrya Grahaṇa), as the New Moon day (Amāvāsyā) ends: if the Moon is within about 15° of Rāhu or Ketu, there is always one somewhere on Earth. From 15° to 18° there may be. Beyond 18° there is none.\n\nLunar eclipse (Candra Grahaṇa), as the Full Moon day (Pūrṇimā) ends: within about 9° there is always one. From 9° to 12° there may be. Beyond 12° the Moon misses Earth's dark shadow.\n\nWhy distance matters: at Rāhu or Ketu the Moon is exactly on the Sun's path. Farther away it is above or below that path, and this gap is its latitude (vikṣepa). At 12° the gap is about 1°, which is twice the width of the Moon.\n\nKetu is always exactly opposite Rāhu, so its place is Rāhu's plus 180°. Both kinds of eclipse can happen near Ketu. Examples: the lunar eclipse of March 3, 2026, and the solar eclipse of August 2, 2027.",
            te: "గ్రహణానికి రెండు విషయాలు ఒకేసారి జరగాలి: అమావాస్య లేదా పౌర్ణమి కావాలి, చంద్రుడు రాహువు లేదా కేతువు దగ్గర ఉండాలి.\n\nసూర్య గ్రహణం (అమావాస్య ముగిసే సమయం): చంద్రుడు రాహువు లేదా కేతువుకు సుమారు 15° లోపు ఉంటే భూమిపై ఎక్కడో ఒక చోట తప్పక గ్రహణం ఉంటుంది. 15° నుండి 18° మధ్య ఉండవచ్చు, ఉండకపోవచ్చు. 18° దాటితే ఉండదు.\n\nచంద్ర గ్రహణం (పౌర్ణమి ముగిసే సమయం): సుమారు 9° లోపు ఉంటే తప్పక ఉంటుంది. 9° నుండి 12° మధ్య ఉండవచ్చు, ఉండకపోవచ్చు. 12° దాటితే చంద్రుడు భూమి ముదురు నీడలోకి రాడు.\n\nదూరం ఎందుకు ముఖ్యం: రాహువు లేదా కేతువు వద్ద చంద్రుడు సరిగ్గా సూర్యుని మార్గంపై ఉంటాడు. దూరం పెరిగే కొద్దీ ఆ మార్గానికి పైన లేదా కింద ఉంటాడు; ఈ తేడానే విక్షేపం. 12° వద్ద ఈ తేడా సుమారు 1°, అంటే చంద్రుని వెడల్పుకు రెండింతలు.\n\nకేతువు ఎప్పుడూ రాహువుకు సరిగ్గా ఎదురుగా ఉంటుంది, కాబట్టి రాహువు స్థానానికి 180° కలిపితే కేతువు స్థానం వస్తుంది. రెండు రకాల గ్రహణాలూ కేతువు దగ్గర రావచ్చు. ఉదాహరణలు: 2026 మార్చి 3 చంద్ర గ్రహణం, 2027 ఆగస్టు 2 సూర్య గ్రహణం."
        },
        science: {
            rotation: { en: "N/A (mathematical orbital point)", te: "వర్తించదు (గణిత కక్ష్యా బిందువు)" },
            rotationDir: { en: "CW / Retrograde drift", te: "సవ్య / వక్ర గమనం (CW)" },
            revolution: { en: "18.61 yrs (always 180° from Rāhu)", te: "18.61 సం. (రాహువుకు ఎప్పుడూ 180°)" },
            tilt: { en: "5.14° (Moon–ecliptic intersection)", te: "5.14° (చంద్ర–సూర్య మార్గ ఖండన)" },
            fact: {
                en: "Descending point where the Moon crosses south of the ecliptic. The slow turning of the Rāhu–Ketu line produces the 18.6-year Lunar Standstill cycle.",
                te: "చంద్రుడు క్రాంతివృత్తాన్ని ఉత్తరం నుండి దక్షిణానికి దాటే బిందువు. రాహు–కేతువుల కదలికే 18.6 ఏళ్ల చంద్ర స్తంభన (Lunar Standstill) చక్రానికి కారణం."
            }
        }
    }
};

// Format integer arcminutes into exact D° MM' (eliminates floating-point 13°19' glitches)
export function formatArcminDMS(totalArcmin) {
    const rounded = Math.round(totalArcmin);
    const deg = Math.floor(rounded / 60);
    const min = rounded % 60;
    return `${deg}° ${min.toString().padStart(2, '0')}'`;
}

// Exact degree within a Rashi (0..30) formatted as D° MM'
export function formatDegInRasi(lonDeg) {
    const normLon = ((lonDeg % 360) + 360) % 360;
    const degInRasi = normLon % 30;
    const totalArcmin = Math.round(degInRasi * 60);
    const d = Math.floor(totalArcmin / 60) % 30;
    const m = totalArcmin % 60;
    return `${d}° ${m.toString().padStart(2, '0')}'`;
}

// Returns the 4 padas of a Nakshatra (0..26) with exact Rashi mapping and degree ranges
export function getNakshatraPadas(nakIdx) {
    const safeIdx = ((nakIdx % 27) + 27) % 27;
    const nakStartMin = safeIdx * 800; // 13° 20' = 800 arcmin
    const padas = [];

    for (let p = 0; p < 4; p++) {
        const absStartMin = nakStartMin + p * 200; // 3° 20' = 200 arcmin
        const absEndMin = absStartMin + 200;
        const rasiIdx = Math.floor(absStartMin / 1800); // 30° = 1800 arcmin
        const rasiStartMin = absStartMin - rasiIdx * 1800;
        const rasiEndMin = absEndMin - rasiIdx * 1800;

        padas.push({
            pada: p + 1,
            rasiIdx,
            absStart: formatArcminDMS(absStartMin),
            absEnd: formatArcminDMS(absEndMin),
            rasiStart: formatArcminDMS(rasiStartMin),
            rasiEnd: formatArcminDMS(rasiEndMin),
        });
    }

    const spansTwoRasis = padas[0].rasiIdx !== padas[3].rasiIdx;
    return {
        nakIdx: safeIdx,
        absStart: formatArcminDMS(nakStartMin),
        absEnd: formatArcminDMS(nakStartMin + 800),
        spansTwoRasis,
        padas,
    };
}

// Physics catalog for the interactive Sidereal Day vs Solar Day animation
export const SIDEREAL_SOLAR_PLANETS = [
    {
        id: 'mercury',
        name: { en: "Mercury", te: "బుధుడు" },
        label: { en: "Mercury (3:2 Resonance / CCW)", te: "బుధుడు (3:2 అనునాదం / CCW)" },
        siderealDays: 58.646,
        orbitalDays: 87.969,
        axialTilt: 0.03,
        color: "#a8a29e",
        litColor: "#e7e5e4",
        darkColor: "#3f3f46",
        accent: "#d6d3d1",
        orbitVisualFactor: 1,
        note: {
            en: "True scale! Mercury's solar day (175.94 d) is exactly 2 full orbits around the Sun.",
            te: "నిజమైన నిష్పత్తి! బుధుని సౌర దినం (175.94 రో.) సరిగ్గా 2 సూర్య ప్రదక్షిణలకు సమానం."
        }
    },
    {
        id: 'venus',
        name: { en: "Venus", te: "శుక్రుడు" },
        label: { en: "Venus (Retrograde / CW)", te: "శుక్రుడు (విలోమ / CW)" },
        siderealDays: -243.025,
        orbitalDays: 224.701,
        axialTilt: 177.4,
        color: "#f59e0b",
        litColor: "#fde68a",
        darkColor: "#78350f",
        accent: "#fbbf24",
        orbitVisualFactor: 1,
        note: {
            en: "True scale! Because Venus spins clockwise (retrograde), it meets the Sun again in just 116.75 d — less than half its 243.03 d sidereal spin.",
            te: "నిజమైన నిష్పత్తి! శుక్రుడు సవ్య దిశలో (విలోమంగా) తిరగడం వల్ల తన 243.03 రో. నక్షత్ర భ్రమణం పూర్తికాకముందే కేవలం 116.75 రోజుల్లోనే మళ్లీ సూర్యుడిని చేరతాడు."
        }
    },
    {
        id: 'earth',
        name: { en: "Earth", te: "భూమి" },
        label: { en: "Earth (Prograde / CCW)", te: "భూమి (అపసవ్య / CCW)" },
        siderealDays: 0.99727,
        orbitalDays: 365.256,
        axialTilt: 23.44,
        color: "#3b82f6",
        litColor: "#93c5fd",
        darkColor: "#172554",
        accent: "#60a5fa",
        orbitVisualFactor: 36, // ~36° visual sweep per sidereal day so the extra ~4 min gap is clearly visible
        note: {
            en: "In reality Earth moves ~0.98° per sidereal rotation (adding ~3m 56s to reach Solar noon). Orbit arc is magnified in Educational mode so the extra turn is visible.",
            te: "వాస్తవానికి భూమి ప్రతి నక్షత్ర భ్రమణానికి ~0.98° కదులుతుంది (మధ్యాహ్నం చేరడానికి ~3 ని. 56 సె. అదనంగా అవసరం). ఆ తేడా స్పష్టంగా కనిపించేందుకు కక్ష్య కోణాన్ని పెద్దదిగా చూపాము."
        }
    },
    {
        id: 'mars',
        name: { en: "Mars", te: "కుజుడు" },
        label: { en: "Mars (Prograde / CCW)", te: "కుజుడు (అపసవ్య / CCW)" },
        siderealDays: 1.025957,
        orbitalDays: 686.98,
        axialTilt: 25.19,
        color: "#ef4444",
        litColor: "#fca5a5",
        darkColor: "#450a0a",
        accent: "#fb7185",
        orbitVisualFactor: 50,
        note: {
            en: "Mars moves ~0.54° per sidereal rotation in real life, making its solar day (sol, 24h 39m 35s) just ~2m 13s longer than its sidereal spin.",
            te: "వాస్తవానికి కుజుడు ప్రతి నక్షత్ర భ్రమణానికి ~0.54° కదులుతాడు; దీని సౌర దినం (24 గం. 39 ని. 35 సె.) నక్షత్ర దినం కంటే ~2 ని. 13 సె. మాత్రమే ఎక్కువ."
        }
    },
    {
        id: 'jupiter',
        name: { en: "Jupiter", te: "గురుడు" },
        label: { en: "Jupiter (Fastest Spin / CCW)", te: "గురుడు (అతి వేగ భ్రమణం / CCW)" },
        siderealDays: 0.41354,
        orbitalDays: 4332.59,
        axialTilt: 3.13,
        color: "#d97706",
        litColor: "#fcd34d",
        darkColor: "#451a03",
        accent: "#fbbf24",
        orbitVisualFactor: 320,
        note: {
            en: "Jupiter spins so fast (9h 55m 30s) and orbits so far (11.86 yrs) that its solar day is only ~3 seconds longer than its sidereal day!",
            te: "గురుడు చాలా వేగంగా (9 గం. 55 ని. 30 సె.) తిరగడం, కక్ష్య పెద్దది కావడం వల్ల సౌర దినం నక్షత్ర దినం కంటే కేవలం ~3 సెకన్లు మాత్రమే ఎక్కువ!"
        }
    },
    {
        id: 'saturn',
        name: { en: "Saturn", te: "శని" },
        label: { en: "Saturn (Prograde / CCW)", te: "శని (అపసవ్య / CCW)" },
        siderealDays: 0.44002,
        orbitalDays: 10759.22,
        axialTilt: 26.73,
        color: "#eab308",
        litColor: "#fef08a",
        darkColor: "#422006",
        accent: "#fde047",
        orbitVisualFactor: 680,
        note: {
            en: "Saturn's solar day differs from its sidereal day by under 2 seconds because it advances only ~0.015° per rotation.",
            te: "శని ప్రతి భ్రమణానికి ~0.015° మాత్రమే కదులుతుంది; అందుకే సౌర మరియు నక్షత్ర దినాల మధ్య తేడా 2 సెకన్ల లోపే ఉంటుంది."
        }
    }
];

export function computeSolarDayDays(siderealDays, orbitalDays) {
    return 1 / Math.abs(1 / siderealDays - 1 / orbitalDays);
}

export function formatDayDuration(days) {
    const abs = Math.abs(days);
    if (abs >= 10) return `${abs.toFixed(2)} d`;
    const totalSec = Math.round(abs * 86400);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
}

// Planetary rotation & revolution directions table (Earth & classical Navagraha planets)
// Viewed from above the solar system's north pole
export const PLANETARY_DIRECTION_TABLE = [
    {
        id: 'mercury',
        target: 'PLANET_2',
        planet: { en: "Mercury", te: "బుధుడు" },
        spin: { en: "CCW", te: "అపసవ్య (CCW)" },
        orbit: { en: "CCW", te: "అపసవ్య (CCW)" },
        tilt: "0.03°",
        note: { en: "58.65 d sidereal • 175.94 d solar • 87.97 d orbit (3:2 resonance)", te: "58.65 రో. నక్షత్ర • 175.94 రో. సౌర • 87.97 రో. కక్ష్య (3:2 అనునాదం)" },
        retrograde: false
    },
    {
        id: 'venus',
        target: 'PLANET_3',
        planet: { en: "Venus", te: "శుక్రుడు" },
        spin: { en: "CW (Retrograde)", te: "సవ్య (CW / విలోమ)" },
        orbit: { en: "CCW", te: "అపసవ్య (CCW)" },
        tilt: "177.4°",
        note: { en: "243.03 d sidereal • 116.75 d solar • 224.70 d orbit; Sun rises west", te: "243.03 రో. నక్షత్ర • 116.75 రో. సౌర • 224.70 రో. కక్ష్య; పడమర ఉదయం" },
        retrograde: true
    },
    {
        id: 'earth',
        target: 'EARTH',
        planet: { en: "Earth", te: "భూమి" },
        spin: { en: "CCW", te: "అపసవ్య (CCW)" },
        orbit: { en: "CCW", te: "అపసవ్య (CCW)" },
        tilt: "23.44°",
        note: { en: "23h 56m 04s sidereal • 24h solar • 365.26 d orbit; drives seasons", te: "23 గం. 56 ని. 04 సె. నక్షత్ర • 24 గం. సౌర • 365.26 రో. కక్ష్య; ఋతువులు" },
        retrograde: false,
        highlight: true
    },
    {
        id: 'mars',
        target: 'PLANET_4',
        planet: { en: "Mars", te: "కుజుడు" },
        spin: { en: "CCW", te: "అపసవ్య (CCW)" },
        orbit: { en: "CCW", te: "అపసవ్య (CCW)" },
        tilt: "25.19°",
        note: { en: "24h 37m 23s sidereal • 24h 39m 35s solar • 686.98 d orbit", te: "24 గం. 37 ని. 23 సె. నక్షత్ర • 24 గం. 39 ని. 35 సె. సౌర • 686.98 రో. కక్ష్య" },
        retrograde: false
    },
    {
        id: 'jupiter',
        target: 'PLANET_5',
        planet: { en: "Jupiter", te: "గురుడు" },
        spin: { en: "CCW", te: "అపసవ్య (CCW)" },
        orbit: { en: "CCW", te: "అపసవ్య (CCW)" },
        tilt: "3.13°",
        note: { en: "9h 55m 30s sidereal • 9h 55m 33s solar • 11.86 yr orbit (fastest spin)", te: "9 గం. 55 ని. 30 సె. నక్షత్ర • 9 గం. 55 ని. 33 సె. సౌర • 11.86 సం. కక్ష్య" },
        retrograde: false
    },
    {
        id: 'saturn',
        target: 'PLANET_6',
        planet: { en: "Saturn", te: "శని" },
        spin: { en: "CCW", te: "అపసవ్య (CCW)" },
        orbit: { en: "CCW", te: "అపసవ్య (CCW)" },
        tilt: "26.73°",
        note: { en: "~10h 33m 38s sidereal • ~10h 33m 40s solar • 29.46 yr orbit; tilt shows rings", te: "~10 గం. 33 ని. 38 సె. నక్షత్ర • ~10 గం. 33 ని. 40 సె. సౌర • 29.46 సం. కక్ష్య" },
        retrograde: false
    }
];
