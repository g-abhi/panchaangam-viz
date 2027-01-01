// Tables shown under some articles in the "Fun facts" tab. Cells are { en, te } or plain strings. A `home` is the Nakshatra
// to open with the stars and constellations named in the cell.

import { NAKSHATRAS } from './calendarNames.js';
import { rashiName } from '../lib/names.js';
import { NAKSHATRA_FIGURES } from './constellations.js';

const cell = (en, te) => ({ en, te });

/** Nakshatras whose stars are outside the twelve zodiac constellations (checked in tests/stars.test.js). */
export const NAKSHATRAS_OFF_ZODIAC = [4, 5, 8, 12, 14, 21, 22, 24, 25];

const rasisOfNakshatra = (index, lang) => {
    const first = Math.floor((index * 4) / 9);
    const last = Math.floor((index * 4 + 3) / 9);
    return [...new Set([first, last])].map((rasi) => rashiName(rasi, lang)).join(' / ');
};

export const FACT_TABLES = {
    // Both eclipse tables are checked against the ephemeris in tests/eclipseNodes.test.js.
    eclipse_limits: {
        columns: [
            { en: 'Moon to Rāhu or Ketu', te: 'చంద్రునికి, రాహు/కేతువుకు దూరం' },
            { en: 'New Moon (Amāvāsyā): solar eclipse (Sūrya Grahaṇa)', te: 'అమావాస్య: సూర్య గ్రహణం' },
            { en: 'Full Moon (Pūrṇimā): lunar eclipse (Candra Grahaṇa)', te: 'పౌర్ణమి: చంద్ర గ్రహణం' },
        ],
        rows: [
            ['0°–9°', { en: 'Always', te: 'తప్పక ఉంటుంది' }, { en: 'Always', te: 'తప్పక ఉంటుంది' }],
            ['9°–12°', { en: 'Always', te: 'తప్పక ఉంటుంది' }, { en: 'Sometimes', te: 'కొన్నిసార్లు' }],
            ['12°–15°', { en: 'Always', te: 'తప్పక ఉంటుంది' }, { en: 'No', te: 'ఉండదు' }],
            ['15°–18°', { en: 'Sometimes', te: 'కొన్నిసార్లు' }, { en: 'No', te: 'ఉండదు' }],
            [{ en: 'Over 18°', te: '18° పైన' }, { en: 'No', te: 'ఉండదు' }, { en: 'No', te: 'ఉండదు' }],
        ],
    },
    rahu_ketu_eclipses: {
        columns: [
            { en: 'Eclipse', te: 'గ్రహణం' }, { en: 'Sun', te: 'సూర్యుడు' }, { en: 'Moon', te: 'చంద్రుడు' },
            { en: "Node nearest the Moon", te: 'చంద్రునికి దగ్గరి పాతం' },
        ],
        rows: [
            [{ en: 'Solar (Sūrya Grahaṇa)\nApr 8, 2024', te: 'సూర్య, 8 ఏప్రిల్ 2024' }, { en: 'Pisces (Mīna) 25°', te: 'మీన 25°' }, { en: 'Pisces (Mīna) 25°', te: 'మీన 25°' }, { en: 'Rāhu, 4° away', te: 'రాహువు, 4° దూరం' }],
            [{ en: 'Lunar (Candra Grahaṇa)\nSep 7, 2025', te: 'చంద్ర, 7 సెప్టెంబర్ 2025' }, { en: 'Leo (Siṃha) 21°', te: 'సింహ 21°' }, { en: 'Aquarius (Kumbha) 21°', te: 'కుంభ 21°' }, { en: 'Rāhu, 3° away', te: 'రాహువు, 3° దూరం' }],
            [{ en: 'Lunar (Candra Grahaṇa)\nMar 3, 2026', te: 'చంద్ర, 3 మార్చి 2026' }, { en: 'Aquarius (Kumbha) 18°', te: 'కుంభ 18°' }, { en: 'Leo (Siṃha) 18°', te: 'సింహ 18°' }, { en: 'Ketu, 4° away', te: 'కేతువు, 4° దూరం' }],
            [{ en: 'Solar (Sūrya Grahaṇa)\nAug 2, 2027', te: 'సూర్య, 2 ఆగస్టు 2027' }, { en: 'Cancer (Karka) 15°', te: 'కర్కాటక 15°' }, { en: 'Cancer (Karka) 15°', te: 'కర్కాటక 15°' }, { en: 'Ketu, 2° away', te: 'కేతువు, 2° దూరం' }],
        ],
        // Where each one is seen, in the order of the rows.
        rowNotes: [
            cell('Total in parts of Mexico, the USA and Canada. Not visible from India.', 'మెక్సికో, అమెరికా, కెనడాలలోని కొన్ని ప్రాంతాలలో సంపూర్ణం. భారతదేశంలో కనిపించదు.'),
            cell('Totality visible from India and most of Asia, East Africa and Australia.', 'భారతదేశం, ఆసియాలో ఎక్కువ భాగం, తూర్పు ఆఫ్రికా, ఆస్ట్రేలియాలలో సంపూర్ణ దశ కనిపిస్తుంది.'),
            cell('Totality visible from East Asia, Australia and western North America. In most of India, only the end is visible, at moonrise.', 'తూర్పు ఆసియా, ఆస్ట్రేలియా, పశ్చిమ ఉత్తర అమెరికాలలో సంపూర్ణ దశ కనిపిస్తుంది. భారతదేశంలో ఎక్కువ ప్రాంతాలలో చంద్రోదయ సమయంలో గ్రహణం చివరి భాగం మాత్రమే కనిపిస్తుంది.'),
            cell('Total in parts of southern Spain, North Africa, Saudi Arabia and Yemen. Partial in most of India.', 'దక్షిణ స్పెయిన్, ఉత్తర ఆఫ్రికా, సౌదీ అరేబియా, యెమెన్‌లలోని కొన్ని ప్రాంతాలలో సంపూర్ణం. భారతదేశంలో ఎక్కువ ప్రాంతాలలో పాక్షికం.'),
        ],
    },
    nakshatra_stars: {
        columns: [cell('Nakṣatra', 'నక్షత్రం'), cell('Its stars', 'దాని తారలు'), cell('Its Rāśi', 'దాని రాశి')],
        rows: NAKSHATRAS_OFF_ZODIAC.map((i) => [
            cell(NAKSHATRAS.en[i], NAKSHATRAS.te[i]),
            { ...NAKSHATRA_FIGURES[NAKSHATRAS.en[i]].label, home: `NAK_${i}` },
            cell(rasisOfNakshatra(i, 'en'), rasisOfNakshatra(i, 'te')),
        ]),
    },
    leap_year_adhika_comparison: {
        columns: [cell('Aspect', 'అంశం'), cell('Gregorian leap day', 'గ్రెగోరియన్ లీప్ రోజు'), cell('Vedic leap month (Adhika Māsa)', 'వైదిక అధిక మాసం')],
        rows: [
            [cell('Cause of drift', 'కారణం'), cell('365.2422 − 365 ≈ +5.8 h/yr', '365.2422 − 365 ≈ +5.8 గం./ఏడాది'), cell('365.256 − 354.37 ≈ +10.9 d/yr', '365.256 − 354.37 ≈ +10.9 రో./ఏడాది')],
            [cell('What is added', 'చేర్చేది'), cell('1 day (Feb 29)', '1 రోజు (ఫిబ్రవరి 29)'), cell('1 lunar month (~29.53 d)', '1 చాంద్రమాసం (~29.53 రో.)')],
            [cell('What triggers it', 'నిర్ణయ విధానం'), cell('Fixed rule (÷4; centuries ÷400)', 'స్థిర గణిత నియమం (÷4; శతాబ్దం ÷400)'), cell('Astronomy: a lunar month with no Saṅkrānti', 'ఖగోళ గణన: సూర్య సంక్రమణం లేని చాంద్రమాసం')],
            [cell('How often', 'ఎంత తరచుగా'), cell('97 times in 400 years', '400 ఏళ్లలో 97 సార్లు'), cell('About 7 times in 19 years', '19 ఏళ్లలో సుమారు 7 సార్లు')],
            [cell('Stays tied to', 'దేనితో ముడిపడి ఉంటుంది'), cell('Seasons and solstices', 'ఋతువులు, అయనాంతాలు'), cell('Moon phases and sidereal Rāśis', 'చంద్ర కళలు, నిరయన రాశులు')],
        ],
    },
    moon_motion_phases: {
        columns: [cell('Phase', 'కళ'), cell('Angle', 'కోణం'), cell('Lit', 'కాంతి'), cell('Tithi', 'తిథి')],
        rows: [
            [cell('New Moon (Amāvāsyā)', 'అమావాస్య'), '0°', '0%', cell('End of Amāvāsyā', 'అమావాస్య ముగింపు')],
            [cell('Waxing Crescent', 'పెరిగే నెలవంక'), '0°–90°', '0–50%', cell('Śukla 1–8', 'శుక్ల 1–8')],
            [cell('First Quarter', 'మొదటి అర్ధచంద్రుడు'), '90°', '50%', cell('Middle of Śukla Aṣṭamī', 'శుక్ల అష్టమి మధ్య')],
            [cell('Waxing Gibbous', 'పెరిగే చంద్రుడు (సగానికి పైగా)'), '90°–180°', '50–100%', cell('Śukla 8–15', 'శుక్ల 8–15')],
            [cell('Full Moon (Pūrṇimā)', 'పూర్ణిమ'), '180°', '100%', cell('End of Pūrṇimā', 'పూర్ణిమ ముగింపు')],
            [cell('Waning Gibbous', 'తరిగే చంద్రుడు (సగానికి పైగా)'), '180°–270°', '100–50%', cell('Kṛṣṇa 1–8', 'కృష్ణ 1–8')],
            [cell('Last Quarter', 'చివరి అర్ధచంద్రుడు'), '270°', '50%', cell('Middle of Kṛṣṇa Aṣṭamī', 'కృష్ణ అష్టమి మధ్య')],
            [cell('Waning Crescent', 'తరిగే నెలవంక'), '270°–360°', '50–0%', cell('Kṛṣṇa 8–15', 'కృష్ణ 8–15')],
        ],
    },
    calendar_comparison: {
        highlightRow: 2,
        columns: [cell('Calendar', 'క్యాలెండర్'), cell('Follows', 'ఆధారం'), cell('Year', 'సంవత్సరం'), cell('Drifts from the seasons?', 'ఋతువుల నుండి జరుగుతుందా?')],
        rows: [
            [cell('Gregorian (solar)', 'గ్రెగోరియన్ (సౌర)'), cell('Seasons (tropical)', 'ఋతువులు (సాయన)'), cell('365 or 366 d', '365 / 366 రో.'), cell('No: leap days hold it', 'లేదు: లీప్ రోజులు సరిచేస్తాయి')],
            [cell('Chinese (lunisolar)', 'చైనీస్ (చాంద్రసౌర)'), cell('Moon phases and seasons (tropical)', 'చంద్ర కళలు, ఋతువులు (సాయన)'), cell('~354 or ~384 d', '~354 / ~384 రో.'), cell('No: leap months hold it', 'లేదు: అధిక మాసాలు సరిచేస్తాయి')],
            [cell('Vedic (lunisolar)', 'వైదిక (చాంద్రసౌర)'), cell('Moon phases and stars (sidereal)', 'చంద్ర కళలు, నక్షత్రాలు (నిరయన)'), cell('~354 or ~384 d', '~354 / ~384 రో.'), cell('Yes: ~1 day per ~71 years', 'అవును: ~71 ఏళ్లకు ~1 రో.')],
            [cell('Islamic (lunar)', 'ఇస్లామిక్ (చాంద్రమాన)'), cell('Moon phases only', 'చంద్ర కళలు మాత్రమే'), cell('~354 d', '~354 రో.'), cell('Yes: ~11 days every year', 'అవును: ఏటా ~11 రో.')],
        ],
    },
};
