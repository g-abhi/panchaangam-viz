// Tables shown under some articles in the "Fun facts" tab. Cells are { en, te } or plain strings.

const cell = (en, te) => ({ en, te });

export const FACT_TABLES = {
    leap_year_adhika_comparison: {
        columns: [cell('Aspect', 'అంశం'), cell('Gregorian leap day', 'గ్రెగోరియన్ లీప్ రోజు'), cell('Vedic Adhika Maasam', 'వైదిక అధిక మాసం')],
        rows: [
            [cell('Cause of drift', 'కారణం'), cell('365.2422 − 365 ≈ +5.8 h/yr', '365.2422 − 365 ≈ +5.8 గం./ఏడాది'), cell('365.256 − 354.37 ≈ +10.9 d/yr', '365.256 − 354.37 ≈ +10.9 రో./ఏడాది')],
            [cell('What is added', 'చేర్చేది'), cell('1 day (Feb 29)', '1 రోజు (ఫిబ్రవరి 29)'), cell('1 lunar month (~29.53 d)', '1 చాంద్రమాసం (~29.53 రో.)')],
            [cell('What triggers it', 'నిర్ణయ విధానం'), cell('Fixed rule (÷4; centuries ÷400)', 'స్థిర గణిత నియమం (÷4; శతాబ్దం ÷400)'), cell('Astronomy: a lunar month with no Sankranti', 'ఖగోళ గణన: సూర్య సంక్రమణం లేని చాంద్రమాసం')],
            [cell('How often', 'ఎంత తరచుగా'), cell('97 times in 400 years', '400 ఏళ్లలో 97 సార్లు'), cell('About 7 times in 19 years', '19 ఏళ్లలో సుమారు 7 సార్లు')],
            [cell('Stays tied to', 'దేనితో ముడిపడి ఉంటుంది'), cell('Seasons and solstices', 'ఋతువులు, అయనాంతాలు'), cell('Moon phases and sidereal Rasis', 'చంద్ర కళలు, నిరయన రాశులు')],
        ],
    },
    moon_motion_phases: {
        columns: [cell('Phase', 'కళ'), cell('Angle', 'కోణం'), cell('Lit', 'కాంతి'), cell('Tithi', 'తిథి')],
        rows: [
            [cell('New Moon', 'అమావాస్య'), '0°', '0%', cell('End of Amavasya', 'అమావాస్య ముగింపు')],
            [cell('Waxing Crescent', 'పెరిగే నెలవంక'), '0°–90°', '0–50%', cell('Shukla 1–8', 'శుక్ల 1–8')],
            [cell('First Quarter', 'మొదటి అర్ధచంద్రుడు'), '90°', '50%', cell('Middle of Shukla Ashtami', 'శుక్ల అష్టమి మధ్య')],
            [cell('Waxing Gibbous', 'పెరిగే చంద్రుడు (సగానికి పైగా)'), '90°–180°', '50–100%', cell('Shukla 8–15', 'శుక్ల 8–15')],
            [cell('Full Moon', 'పూర్ణిమ'), '180°', '100%', cell('End of Pournami', 'పూర్ణిమ ముగింపు')],
            [cell('Waning Gibbous', 'తరిగే చంద్రుడు (సగానికి పైగా)'), '180°–270°', '100–50%', cell('Krishna 1–8', 'కృష్ణ 1–8')],
            [cell('Last Quarter', 'చివరి అర్ధచంద్రుడు'), '270°', '50%', cell('Middle of Krishna Ashtami', 'కృష్ణ అష్టమి మధ్య')],
            [cell('Waning Crescent', 'తరిగే నెలవంక'), '270°–360°', '50–0%', cell('Krishna 8–15', 'కృష్ణ 8–15')],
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
