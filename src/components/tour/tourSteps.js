// The quick tour. Six pages; each has a drawing (TourArt.jsx), one idea and a few things to try.
// `points` are [action, explanation] pairs. `seconds` is how long a page stays, if not the usual time.

/** Page 2 stays for exactly one run of its drawing. */
export const MOVE_SECONDS = 12;

export const TOUR_STEPS = [
    {
        id: 'welcome',
        en: {
            title: 'A calendar you can see in the sky',
            body: 'A Vedic almanac (Pañcāṅga) describes where the Sun and Moon are. This app shows both together: the calendar values and the sky they come from, for the same moment.',
            points: [
                ['The panel', 'shows the calendar for the chosen time and place.'],
                ['The black view', 'shows the Sun, Earth, Moon and planets at that moment.'],
                ['Start with now', 'It opens live, in Hyderabad. You can change both.'],
            ],
        },
        te: {
            title: 'ఆకాశంలో కనిపించే క్యాలెండర్',
            body: 'సూర్యుడు, చంద్రుడు ఎక్కడ ఉన్నారో పంచాంగం చెబుతుంది. ఈ యాప్ పంచాంగ విలువలను, అవి ఏర్పడే ఆకాశ దృశ్యాన్ని ఒకే క్షణానికి కలిపి చూపిస్తుంది.',
            points: [
                ['ప్యానెల్', 'ఎంచుకున్న సమయానికి, ప్రదేశానికి పంచాంగాన్ని చూపుతుంది.'],
                ['నల్లని దృశ్యం', 'ఆ క్షణంలో సూర్యుడు, భూమి, చంద్రుడు, గ్రహాల స్థానాలను చూపుతుంది.'],
                ['ఇప్పటి నుండి మొదలు', 'హైదరాబాద్ ప్రస్తుత సమయంతో తెరుచుకుంటుంది. రెండూ మార్చవచ్చు.'],
            ],
        },
    },
    {
        id: 'move',
        seconds: MOVE_SECONDS,
        en: {
            title: 'Move around the 3D view',
            body: 'Look from any angle, or let the app take you to a body and follow it.',
            points: [
                ['Drag to turn, scroll or pinch to zoom', 'Drag with the right button or two fingers to slide.'],
                ['Click or tap any body, Rāśi or Nakṣatra', 'The camera goes there and a card opens with its details.'],
                ['Click or tap a star', 'The shape of its Nakṣatra appears. Choose the star again for its Rāśi: here Maghā, a throne, then Leo (Siṃha), a lion.'],
                ['Use the bar at the bottom', 'Zodiac, Solar System and Earth & Moon are ready-made views. Solar System brings you back to the full view.'],
            ],
        },
        te: {
            title: '3D దృశ్యంలో తిరగండి',
            body: 'ఏ కోణం నుండైనా చూడండి, లేదా ఒక గ్రహాన్ని ఎంచుకుని దానిని అనుసరించండి.',
            points: [
                ['తిప్పడానికి డ్రాగ్, జూమ్‌కు స్క్రోల్ లేదా పించ్', 'పక్కకు జరపడానికి కుడి బటన్‌తో లేదా రెండు వేళ్లతో డ్రాగ్ చేయండి.'],
                ['ఏదైనా గ్రహం, రాశి లేదా నక్షత్రాన్ని క్లిక్ చేయండి', 'కెమెరా అక్కడికి వెళ్తుంది; వివరాల కార్డ్ తెరుచుకుంటుంది.'],
                ['ఒక తారను క్లిక్ చేయండి', 'దాని నక్షత్రపు ఆకారం కనిపిస్తుంది. అదే తారను మళ్లీ క్లిక్ చేస్తే దాని రాశి ఆకారం వస్తుంది: ఇక్కడ మొదట మఖ (సింహాసనం), తర్వాత సింహ రాశి (సింహం).'],
                ['కింది బార్‌ను వాడండి', 'రాశిచక్రం, సౌర కుటుంబం, భూమి & చంద్రుడు సిద్ధంగా ఉన్న దృశ్యాలు. సౌర కుటుంబం నొక్కితే పూర్తి దృశ్యానికి తిరిగి వస్తారు.'],
            ],
        },
    },
    {
        id: 'read',
        en: {
            title: 'Read the rings, beams and wedge',
            body: 'Two beams start at Earth and point past the Sun and the Moon to the rings. Where they land is the calendar.',
            points: [
                ['Gold ring, 12 Rāśis', 'The gold beam shows the Rāśi the Sun is in. This sets the solar month.'],
                ['Blue ring, 27 Nakṣatras', 'The blue beam shows the Nakṣatra the Moon is in.'],
                ['Yellow wedge at Earth', 'The angle between the beams. Every 12° is one Tithi. Legend lists all the colors.'],
            ],
        },
        te: {
            title: 'వలయాలు, కిరణాలు, పసుపు కోణం చదవండి',
            body: 'భూమి నుండి రెండు కిరణాలు సూర్యుడు, చంద్రుని మీదుగా వలయాల వరకు వెళ్తాయి. అవి తాకే చోటే పంచాంగం.',
            points: [
                ['బంగారు వలయం, 12 రాశులు', 'బంగారు కిరణం సూర్యుడు ఉన్న రాశిని చూపుతుంది. దీనితో సౌర మాసం నిర్ణయమవుతుంది.'],
                ['నీలి వలయం, 27 నక్షత్రాలు', 'నీలి కిరణం చంద్రుడు ఉన్న నక్షత్రాన్ని చూపుతుంది.'],
                ['భూమి వద్ద పసుపు భాగం', 'రెండు కిరణాల మధ్య కోణం. ప్రతి 12° ఒక తిథి. అన్ని రంగుల అర్థం “వివరణ”లో ఉంది.'],
            ],
        },
    },
    {
        id: 'time',
        en: {
            title: 'Travel to any date and place',
            body: 'Tithis and Nakṣatras change at the same instant everywhere, but the clock time, sunrise and visible eclipses depend on where you are.',
            points: [
                ['Speed slider', 'Right runs time forward, left runs it backward. The middle is real time.'],
                ['Calendar and pin buttons', 'Pick any date from 1800 to 2399 and a time, or search for your city. The link button copies that moment.'],
                ['Circular arrow', 'Returns to the present, live.'],
            ],
        },
        te: {
            title: 'ఏ తేదీకైనా, ఏ ప్రదేశానికైనా వెళ్లండి',
            body: 'తిథి, నక్షత్రం ప్రపంచమంతటా ఒకే క్షణంలో మారతాయి. కానీ గడియారం సమయం, సూర్యోదయం, కనిపించే గ్రహణాలు మీ ప్రదేశాన్ని బట్టి ఉంటాయి.',
            points: [
                ['వేగం స్లైడర్', 'కుడికి జరిపితే కాలం ముందుకు, ఎడమకు జరిపితే వెనక్కి నడుస్తుంది. మధ్యలో నిజ సమయం.'],
                ['క్యాలెండర్, పిన్ బటన్లు', '1800 నుండి 2399 వరకు ఏ తేదీనైనా, సమయాన్నైనా ఎంచుకోండి, లేదా మీ నగరాన్ని వెతకండి. లింక్ బటన్ ఆ క్షణాన్ని కాపీ చేస్తుంది.'],
                ['గుండ్రటి బాణం', 'ప్రస్తుత సమయానికి తిరిగి తెస్తుంది.'],
            ],
        },
    },
    {
        id: 'limbs',
        en: {
            title: 'Follow the five parts',
            body: 'Tithi, day (Vāra), Nakṣatra, Yoga and Karaṇa are the five parts (pañca aṅga). The panel shows each one now, and when it ends.',
            points: [
                ['Point at a value with the mouse', 'Tithi, Nakṣatra and Rāśi light up in the 3D view.'],
                ['Click or tap an underlined value', 'The camera takes you to it.'],
                ['Press the small ?', 'It explains the term. The Five Parts tab lists every name in order, and the Glossary explains the other terms.'],
            ],
        },
        te: {
            title: 'ఐదు అంగాలను అనుసరించండి',
            body: 'తిథి, వారం, నక్షత్రం, యోగం, కరణం — ఇవే పంచాంగంలోని ఐదు అంగాలు. ప్యానెల్ ప్రతి దాని ప్రస్తుత విలువను, అది ముగిసే సమయాన్ని చూపుతుంది.',
            points: [
                ['విలువపై మౌస్ ఉంచండి', 'తిథి, నక్షత్రం, రాశి 3D దృశ్యంలో ప్రకాశిస్తాయి.'],
                ['గీత ఉన్న విలువను క్లిక్ చేయండి', 'కెమెరా మిమ్మల్ని అక్కడికి తీసుకెళ్తుంది.'],
                ['చిన్న ? నొక్కండి', 'ఆ పదానికి వివరణ వస్తుంది. “ఐదు అంగాలు” ట్యాబ్‌లో అన్ని పేర్లు వరుసగా ఉంటాయి; మిగతా పదాల అర్థాలు “పదకోశం”లో ఉన్నాయి.'],
            ],
        },
    },
    {
        id: 'more',
        en: {
            title: 'Eclipses, animations and stories',
            body: 'When an eclipse is visible from your place that day, a card appears with its local timings and the shadow is drawn in 3D.',
            points: [
                ['Try an eclipse', 'Pick September 7, 2025, in Hyderabad, then “Go to the maximum”.'],
                ['Open an animation', 'Click or tap the Moon or a planet to see why the lunar month and the solar day differ from one full turn.'],
                ['Make it yours', 'Read Fun facts, find anything with the magnifying glass, switch to తెలుగు or dark mode, and drag the divider. The book button reopens this tour.'],
            ],
        },
        te: {
            title: 'గ్రహణాలు, యానిమేషన్లు, విశేషాలు',
            body: 'ఆ రోజు మీ ప్రదేశం నుండి గ్రహణం కనిపిస్తే, స్థానిక సమయాలతో ఒక కార్డ్ వస్తుంది; 3D దృశ్యంలో నీడ కూడా కనిపిస్తుంది.',
            points: [
                ['ఒక గ్రహణం చూడండి', 'హైదరాబాద్‌లో 7 సెప్టెంబర్ 2025 ఎంచుకుని, “గరిష్ఠ సమయానికి వెళ్లండి” నొక్కండి.'],
                ['యానిమేషన్ తెరవండి', 'చంద్రుడిని లేదా ఒక గ్రహాన్ని క్లిక్ చేయండి. చాంద్రమాసం, సౌర దినం ఒక పూర్తి భ్రమణ కాలానికి ఎందుకు భిన్నంగా ఉంటాయో తెలుస్తుంది.'],
                ['మీకు నచ్చినట్లు మార్చండి', 'ఆసక్తికర విషయాలు చదవండి, భూతద్దం బటన్‌తో ఏదైనా వెతకండి, భాష లేదా డార్క్ మోడ్ మార్చండి, మధ్య గీతను లాగండి. పుస్తకం బటన్ ఈ పరిచయాన్ని మళ్లీ తెరుస్తుంది.'],
            ],
        },
    },
];
