// The Glossary tab. `match` holds the spellings that link to a term from running text (see src/lib/skyNames.js).
// A term without `match` is not linked.

const T = '[\\u0c00-\\u0c7f]*'; // the rest of a Telugu word, such as a case ending

export const GLOSSARY = [
    {
        title: { en: 'The calendar', te: 'పంచాంగం' },
        terms: [
            {
                id: 'panchanga', en: 'Vedic almanac (Pañcāṅga)', te: 'పంచాంగం', match: ['Pañcāṅgas?', `పంచాంగ(?:ం|ా)${T}`],
                def: {
                    en: 'A calendar that describes each day by five values: Tithi, Vāra, Nakṣatra, Yoga and Karaṇa. The name joins pañca, “five”, and aṅga, “limb” or “part”.',
                    te: 'ప్రతి రోజును తిథి, వారం, నక్షత్రం, యోగం, కరణం అనే ఐదు అంగాలతో తెలిపే క్యాలెండర్. పంచ అంటే ఐదు, అంగం అంటే భాగం.',
                },
            },
            {
                id: 'tithi', en: 'Lunar day (Tithi)', te: 'తిథి', match: ['Tithis?', `తిథ(?:ి|ు)${T}`],
                def: {
                    en: 'The time the Moon takes to move 12° farther from the Sun. A lunar month has 30. One lasts about 19 to 26 hours, so it can begin and end at any time of day.',
                    te: 'చంద్రుడు సూర్యుని నుండి మరో 12° దూరం జరగడానికి పట్టే కాలం. ఒక చాంద్రమాసంలో 30 తిథులు ఉంటాయి. ఒక తిథి సుమారు 19 నుండి 26 గంటలు ఉంటుంది; అందుకే అది రోజులో ఏ సమయంలోనైనా మొదలై ముగియవచ్చు.',
                },
            },
            {
                id: 'vara', en: 'Weekday (Vāra)', te: 'వారం', match: ['Vāras?'],
                def: {
                    en: 'One of the seven days of the week, each named after a graha. Traditionally it runs from sunrise to sunrise.',
                    te: 'ఏడు రోజులలో ఒకటి; ప్రతి రోజుకు ఒక గ్రహం పేరు ఉంటుంది. సంప్రదాయం ప్రకారం ఇది సూర్యోదయం నుండి మరుసటి సూర్యోదయం వరకు.',
                },
            },
            {
                id: 'nakshatra', en: 'Lunar mansion (Nakṣatra)', te: 'నక్షత్రం', match: ['[Nn]akṣatras?', `నక్షత్ర(?:ం|ా)${T}`],
                def: {
                    en: 'One of 27 equal parts, 13°20′ each, of the Sun’s yearly path, named after stars in that direction. The day’s Nakṣatra is the one the Moon is in. It crosses about one a day.',
                    te: 'సూర్యుని వార్షిక మార్గంలోని 27 సమాన భాగాలలో (ఒక్కోటి 13°20′) ఒకటి. ఆ దిశలోని తారల పేరు దానికి ఉంటుంది. చంద్రుడు ఉన్న నక్షత్రమే ఆ రోజు నక్షత్రం; చంద్రుడు రోజుకు సుమారు ఒకటి దాటుతాడు.',
                },
            },
            {
                id: 'star', en: 'Star (Tārā) and Nakṣatra', te: 'తార, నక్షత్రం: తేడా',
                def: {
                    en: 'A star is a single sun, far away. A Nakṣatra in the calendar is a part of the sky, named after one or more stars near it. Rohiṇī, for example, is a 13°20′ part, and Aldebaran is its main star. So “the Moon is in Rohiṇī” means that it is in that part, not that it touches the star. Some stars even lie outside the part named after them: Arcturus, the star of Svātī, is about 6° before it. In older and everyday use, nakṣatra can also simply mean “star”.',
                    te: 'తార అంటే చాలా దూరంలో ఉన్న ఒక సూర్యుని వంటి గోళం. పంచాంగంలో నక్షత్రం అంటే ఆకాశంలోని ఒక భాగం; దాని దగ్గర ఉన్న ఒకటి లేదా కొన్ని తారల పేరు దానికి ఉంటుంది. ఉదాహరణకు రోహిణి 13°20′ భాగం; అందులో ముఖ్యమైన తార ఆల్డెబరాన్ (Aldebaran). “చంద్రుడు రోహిణిలో ఉన్నాడు” అంటే ఆ భాగంలో ఉన్నాడని అర్థం, ఆ తారను తాకుతున్నాడని కాదు. కొన్ని తారలు తమ పేరున్న భాగానికి బయట కూడా ఉంటాయి: స్వాతి తార ఆర్క్‌టురస్ ఆ భాగానికి సుమారు 6° ముందు ఉంది. వాడుకలో “నక్షత్రం” అంటే తార అని కూడా అర్థం.',
                },
            },
            {
                id: 'yoga', en: 'Yoga', te: 'యోగం', match: ['Yogas?', `యోగ(?:ం|ా)${T}`],
                def: {
                    en: 'In the calendar, one of 27 equal steps of 13°20′ in the sum of the Sun’s and Moon’s longitudes. It is not the practice of postures, though the word, “joining”, is the same.',
                    te: 'పంచాంగంలో యోగం అంటే సూర్య, చంద్ర స్ఫుటాల మొత్తాన్ని 13°20′ చొప్పున 27 సమాన భాగాలు చేస్తే వచ్చే ఒక భాగం. ఇది యోగాసనాల యోగం కాదు; పదం మాత్రం ఒకటే (“కలయిక”).',
                },
            },
            {
                id: 'karana', en: 'Half-Tithi (Karaṇa)', te: 'కరణం', match: ['Karaṇas?', `కరణ(?:ం|ా)${T}`],
                def: {
                    en: 'Half of a Tithi: 6° of the angle between the Moon and the Sun. Eleven names fill the 60 places of a lunar month; seven of them repeat.',
                    te: 'తిథిలో సగం: సూర్యచంద్రుల మధ్య కోణంలో 6°. చాంద్రమాసంలోని 60 కరణాలకు 11 పేర్లు ఉన్నాయి; వాటిలో ఏడు మళ్లీ మళ్లీ వస్తాయి.',
                },
            },
            {
                id: 'rashi', en: 'Zodiac sign (Rāśi)', te: 'రాశి', match: ['(?:Candra |Janma )?Rāśis?', `రాశ(?:ి(?!చక్ర)|ు)${T}`],
                def: {
                    en: 'One of twelve equal parts, 30° each, of the Sun’s yearly path. It shares its name with a constellation but is not the same as it.',
                    te: 'సూర్యుని వార్షిక మార్గంలోని పన్నెండు సమాన భాగాలలో (ఒక్కోటి 30°) ఒకటి. దానికి ఒక తారామండలం పేరే ఉంటుంది, కానీ రెండూ ఒకటి కావు.',
                },
            },
            {
                id: 'pada', en: 'Quarter (Pāda)', te: 'పాదం', match: ['Pādas?', `పాద(?:ం|ా)${T}`],
                def: {
                    en: 'A quarter of a Nakṣatra, 3°20′. Nine Pādas make one Rāśi.',
                    te: 'నక్షత్రంలో నాలుగో వంతు, 3°20′. తొమ్మిది పాదాలు ఒక రాశి.',
                },
            },
            {
                id: 'lagna', en: 'Ascendant (Lagna)', te: 'లగ్నం', match: ['Lagna', `లగ్న(?:ం|ా)${T}`],
                def: {
                    en: 'The Rāśi rising on the eastern horizon at a given time and place. All twelve rise in one day, so it changes about every two hours.',
                    te: 'ఒక సమయంలో, ఒక ప్రదేశంలో తూర్పు దిక్చక్రంపై ఉదయిస్తున్న రాశి. ఒక రోజులో పన్నెండు రాశులూ ఉదయిస్తాయి కాబట్టి ఇది సుమారు రెండు గంటలకు ఒకసారి మారుతుంది.',
                },
            },
        ],
    },
    {
        title: { en: 'Months and years', te: 'మాసాలు, సంవత్సరాలు' },
        terms: [
            {
                id: 'masa', en: 'Month (Māsa)', te: 'మాసం', match: ['(?:Saura )?Māsas?', `చాంద్రమాన మాస${T}`, `సౌరమాన మాస${T}`],
                def: {
                    en: 'A lunar month runs from one New Moon, or one Full Moon, to the next: about 29.5 days. A solar month (Saura Māsa) is the time the Sun spends in one Rāśi.',
                    te: 'చాంద్రమాసం ఒక అమావాస్య నుండి మరో అమావాస్య వరకు, లేదా ఒక పూర్ణిమ నుండి మరో పూర్ణిమ వరకు: సుమారు 29.5 రోజులు. సూర్యుడు ఒక రాశిలో ఉండే కాలం సౌర మాసం.',
                },
            },
            {
                id: 'amavasya', en: 'New Moon day (Amāvāsyā)', te: 'అమావాస్య', match: ['Amāvāsyā', `అమావాస్య${T}`],
                def: {
                    en: 'The last Tithi of the waning fortnight. It ends at the exact New Moon, when the Moon and the Sun are in the same direction.',
                    te: 'కృష్ణ పక్షంలో చివరి తిథి. సూర్యచంద్రులు ఒకే దిశలో ఉన్న క్షణంలో ఇది ముగుస్తుంది.',
                },
            },
            {
                id: 'purnima', en: 'Full Moon day (Pūrṇimā)', te: 'పూర్ణిమ (పౌర్ణమి)', match: ['Pūrṇimā', `పూర్ణిమ(?!ాంత)${T}`, `పౌర్ణమి${T}`],
                def: {
                    en: 'The last Tithi of the waxing fortnight. It ends at the exact Full Moon, when the Moon is opposite the Sun.',
                    te: 'శుక్ల పక్షంలో చివరి తిథి. చంద్రుడు సూర్యునికి సరిగ్గా ఎదురుగా ఉన్న క్షణంలో ఇది ముగుస్తుంది.',
                },
            },
            {
                id: 'paksha', en: 'Fortnight (Pakṣa)', te: 'పక్షం', match: ['(?:(?:Śukla|Kṛṣṇa) )?Pakṣas?', `(?:(?:శుక్ల|కృష్ణ) )పక్ష${T}`],
                def: {
                    en: 'Half of a lunar month, 15 Tithis. The Moon grows in the bright half (Śukla Pakṣa) and shrinks in the dark half (Kṛṣṇa Pakṣa).',
                    te: 'చాంద్రమాసంలో సగం, 15 తిథులు. శుక్ల పక్షంలో చంద్రుడు పెరుగుతాడు, కృష్ణ పక్షంలో తరుగుతాడు.',
                },
            },
            {
                id: 'amanta', en: 'Amānta and Pūrṇimānta', te: 'అమాంతం, పూర్ణిమాంతం', match: ['Amānta', 'Pūrṇimānta', `అమాంత${T}`, `పూర్ణిమాంత${T}`],
                def: {
                    en: 'Two ways to count lunar months. An Amānta month ends at the New Moon, a Pūrṇimānta month at the Full Moon. They give the waning fortnight different month names.',
                    te: 'చాంద్రమాసాలను లెక్కించే రెండు పద్ధతులు. అమాంత మాసం అమావాస్యతో, పూర్ణిమాంత మాసం పూర్ణిమతో ముగుస్తుంది. కృష్ణ పక్షానికి ఈ రెండు పద్ధతులలో వేర్వేరు మాసాల పేర్లు వస్తాయి.',
                },
            },
            {
                id: 'adhika-masa', en: 'Leap month (Adhika Māsa)', te: 'అధిక మాసం', match: ['Adhika Māsas?', `అధిక మాస${T}`],
                def: {
                    en: 'A lunar month in which the Sun does not enter a new Rāśi. It takes the name of the month after it, and comes about 7 times in 19 years. It keeps lunar months in step with the solar year.',
                    te: 'సూర్యుడు కొత్త రాశిలోకి ప్రవేశించని చాంద్రమాసం. దీనికి తర్వాతి మాసం పేరే ఉంటుంది; 19 ఏళ్లలో సుమారు 7 సార్లు వస్తుంది. ఇది చాంద్రమాసాలను సౌర సంవత్సరంతో కలిపి ఉంచుతుంది.',
                },
            },
            {
                id: 'kshaya-masa', en: 'Skipped month (Kṣaya Māsa)', te: 'క్షయ మాసం', match: ['Kṣaya Māsas?', `క్షయ మాస${T}`],
                def: {
                    en: 'A rare lunar month in which the Sun enters two Rāśis, so that one month name is left out.',
                    te: 'సూర్యుడు రెండు రాశులలోకి ప్రవేశించే అరుదైన చాంద్రమాసం. అప్పుడు ఒక మాసం పేరు లోపిస్తుంది.',
                },
            },
            {
                id: 'sankranti', en: 'Sun’s entry into a Rāśi (Saṅkrānti)', te: 'సంక్రాంతి', match: ['(?:Makara )?Saṅkrāntis?', `(?:మకర )?సంక్రాంతి${T}`, `సంక్రమణ(?:ం|ా)${T}`],
                def: {
                    en: 'The moment the Sun crosses into the next Rāśi. Twelve come in a year. Makara Saṅkrānti, the entry into Capricorn, is in mid-January.',
                    te: 'సూర్యుడు తదుపరి రాశిలోకి ప్రవేశించే క్షణం. ఏడాదిలో పన్నెండు ఉంటాయి. మకర రాశిలోకి ప్రవేశించే మకర సంక్రాంతి జనవరి మధ్యలో వస్తుంది.',
                },
            },
            {
                id: 'ayana', en: 'Half-year (Ayana)', te: 'అయనం', match: ['Ayana', 'Uttarāyaṇa', 'Dakṣiṇāyana', `(?:ఉత్తరాయణ|దక్షిణాయన)${T}`, 'అయనం'],
                def: {
                    en: 'Half of the Sun’s yearly course. In Uttarāyaṇa its rising point moves north, in Dakṣiṇāyana south. Calendars that use the sidereal zodiac begin them about 24 days after the solstices.',
                    te: 'సూర్యుని వార్షిక గమనంలో సగం. ఉత్తరాయణంలో సూర్యోదయ బిందువు ఉత్తరానికి, దక్షిణాయనంలో దక్షిణానికి జరుగుతుంది. నిరయన రాశిచక్రాన్ని వాడే పంచాంగాలలో ఇవి అయనాంతాల తర్వాత సుమారు 24 రోజులకు మొదలవుతాయి.',
                },
            },
            {
                id: 'samvatsara', en: 'Named year (Saṃvatsara)', te: 'సంవత్సరం', match: ['Saṃvatsaras?'],
                def: {
                    en: 'One of 60 years that each have a name, from Prabhava to Akṣaya. After the last, the cycle begins again.',
                    te: 'ప్రభవ నుండి అక్షయ వరకు పేర్లు ఉన్న 60 సంవత్సరాలలో ఒకటి. చివరిది ముగిశాక చక్రం మళ్లీ మొదలవుతుంది.',
                },
            },
            {
                id: 'ugadi', en: 'New Year’s Day (Ugadi)', te: 'ఉగాది', match: ['Ugadi', `ఉగాది${T}`],
                def: {
                    en: 'The first day of the lunar year in Telugu and Kannada tradition: the first Tithi of the bright half of Caitra, in March or April. Ugadi is the Telugu form of the name.',
                    te: 'తెలుగు, కన్నడ సంప్రదాయాలలో చాంద్రమాన సంవత్సరపు మొదటి రోజు: చైత్ర శుక్ల పాడ్యమి. ఇది మార్చి లేదా ఏప్రిల్‌లో వస్తుంది.',
                },
            },
            {
                id: 'pushkaralu', en: 'River festivals (Pushkaralu)', te: 'పుష్కరాలు', match: ['Pushkaralu', `పుష్కరాల${T}`],
                def: {
                    en: 'Festivals of twelve rivers, each held about every 12 years when Jupiter enters that river’s Rāśi. Pushkaralu is the Telugu name; in Sanskrit it is Puṣkara.',
                    te: 'పన్నెండు నదులకు జరిగే పండుగలు. ప్రతి నదికి సంబంధించిన రాశిలోకి గురుడు ప్రవేశించినప్పుడు, సుమారు 12 ఏళ్లకు ఒకసారి జరుగుతాయి.',
                },
            },
        ],
    },
    {
        title: { en: 'The sky and its measures', te: 'ఆకాశం, కొలతలు' },
        terms: [
            {
                id: 'graha', en: 'Graha', te: 'గ్రహం', match: ['(?:[Nn]ava|[Cc]hāyā )?[Gg]rahas?', `(?:నవ)?గ్రహ(?:ం|ా)${T}`],
                def: {
                    en: 'One of the nine moving bodies of the calendar: the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rāhu and Ketu. The word means “seizer”. It is wider than “planet”: it includes the Sun, the Moon and two points that have no body.',
                    te: 'పంచాంగంలోని కదిలే తొమ్మిదింటిలో ఒకటి: సూర్యుడు, చంద్రుడు, కుజుడు, బుధుడు, గురుడు, శుక్రుడు, శని, రాహువు, కేతువు. ఈ పదానికి “పట్టుకునేది” అని అర్థం. ఆధునిక “గ్రహం” (planet) కంటే దీని అర్థం విస్తృతం: సూర్యుడు, చంద్రుడు, భౌతిక రూపం లేని రెండు బిందువులూ ఇందులో ఉన్నాయి.',
                },
            },
            {
                id: 'ecliptic', en: 'Ecliptic', te: 'క్రాంతివృత్తం', match: ['ecliptic', `క్రాంతివృత్త${T}`],
                def: {
                    en: 'The path the Sun seems to follow among the stars in a year, as seen from Earth. The Rāśis and Nakṣatras are parts of it.',
                    te: 'భూమి నుండి చూస్తే, ఏడాదిలో సూర్యుడు తారల మధ్య కదులుతున్నట్లు కనిపించే మార్గం. రాశులు, నక్షత్రాలు దీని భాగాలే.',
                },
            },
            {
                id: 'sidereal', en: 'Sidereal (Nirayaṇa)', te: 'నిరయన', match: ['[Ss]idereal', `నిరయన${T}`, 'నక్షత్ర(?= (?:దిన|మాస|భ్రమణ|కక్ష్య|ఆధారిత|•)|\\))'],
                def: {
                    en: 'Measured against the stars. The Vedic calendar places the Rāśis this way. A sidereal day or month is one full turn relative to the stars.',
                    te: 'తారల ఆధారంగా కొలిచేది. వైదిక పంచాంగం రాశులను ఇలాగే లెక్కిస్తుంది. నక్షత్ర దినం, నక్షత్ర మాసం అంటే తారలతో పోల్చితే ఒక పూర్తి చుట్టు.',
                },
            },
            {
                id: 'tropical', en: 'Tropical (Sāyana)', te: 'సాయన', match: ['[Tt]ropical', `సాయన${T}`],
                def: {
                    en: 'Measured from the equinoxes and solstices, and so tied to the seasons. The Gregorian calendar follows the tropical year.',
                    te: 'విషువత్తులు, అయనాంతాల ఆధారంగా కొలిచేది; అందుకే ఋతువులతో ముడిపడి ఉంటుంది. గ్రెగోరియన్ క్యాలెండర్ సాయన సంవత్సరాన్ని అనుసరిస్తుంది.',
                },
            },
            {
                id: 'precession', en: 'Precession', te: 'విషువచ్చలనం', match: ['(?:axial )?precession', `విషువచ్చలన${T}`, `అయన చలన${T}`],
                def: {
                    en: 'A slow turning of Earth’s axis, once in about 26,000 years. It moves the seasons against the stars by 1° in about 72 years.',
                    te: 'భూమి అక్షం నెమ్మదిగా తిరగడం; ఒక చుట్టుకు సుమారు 26,000 ఏళ్లు పడుతుంది. దీనివల్ల తారలతో పోల్చితే ఋతువులు సుమారు 72 ఏళ్లకు 1° జరుగుతాయి.',
                },
            },
            {
                id: 'ayanamsha', en: 'Ayanāṃśa', te: 'అయనాంశ', match: ['(?:Lahiri )?[Aa]yanāṃśa', `అయనాంశ${T}`],
                def: {
                    en: 'The angle between the tropical and sidereal starting points of the zodiac, about 24.2° now. This app uses the Lahiri value, the standard of India’s national calendar.',
                    te: 'సాయన, నిరయన రాశిచక్రాల ప్రారంభ బిందువుల మధ్య కోణం; ఇప్పుడు సుమారు 24.2°. ఈ యాప్ భారత జాతీయ క్యాలెండర్ ప్రమాణమైన లాహిరి విలువను వాడుతుంది.',
                },
            },
            {
                id: 'solstice', en: 'Solstice', te: 'అయనాంతం', match: ['(?:[Ww]inter |[Ss]ummer )?[Ss]olstices?', `అయనాంత${T}`],
                def: {
                    en: 'The two moments in a year when the Sun is farthest north or south, about June 21 and December 21. The day is then longest or shortest.',
                    te: 'ఏడాదిలో సూర్యుడు అత్యంత ఉత్తరాన లేదా దక్షిణాన ఉండే రెండు క్షణాలు, సుమారు జూన్ 21, డిసెంబర్ 21. అప్పుడు పగలు అతి పొడవుగా లేదా అతి చిన్నగా ఉంటుంది.',
                },
            },
            {
                id: 'elongation', en: 'Elongation', te: 'సూర్యచంద్రుల మధ్య కోణం', match: ['[Ee]longation'],
                def: {
                    en: 'Here, the angle from the Sun to the Moon as seen from Earth: 0° at the New Moon, 180° at the Full Moon.',
                    te: 'భూమి నుండి చూస్తే సూర్యుని నుండి చంద్రుని వరకు ఉన్న కోణం: అమావాస్యకు 0°, పూర్ణిమకు 180°.',
                },
            },
            {
                id: 'synodic', en: 'Synodic month', te: 'సంయుతి మాసం', match: ['synodic(?: month)?', `సంయుతి మాస${T}`],
                def: {
                    en: 'The time from one New Moon to the next, 29.53 days on average. It is longer than one orbit of the Moon (27.32 days) because Earth moves on around the Sun meanwhile.',
                    te: 'ఒక అమావాస్య నుండి మరో అమావాస్య వరకు, సగటున 29.53 రోజులు. ఆ లోపు భూమి సూర్యుని చుట్టూ ముందుకు కదులుతుంది కాబట్టి ఇది చంద్రుని ఒక ప్రదక్షిణ కాలం (27.32 రోజులు) కంటే ఎక్కువ.',
                },
            },
            {
                id: 'retrograde', en: 'Backward motion, retrograde (Vakra)', te: 'వక్ర గతి', match: ['[Rr]etrograde', 'vakra', `వక్ర గ(?:తి|మన)${T}`],
                def: {
                    en: 'A planet’s apparent backward movement against the stars when Earth overtakes it, or it overtakes Earth. The same word is used for a planet that spins clockwise, such as Venus. Prograde is the opposite.',
                    te: 'భూమి ఒక గ్రహాన్ని, లేదా ఆ గ్రహం భూమిని దాటి వెళ్లేటప్పుడు అది తారల నేపథ్యంలో వెనుకకు కదులుతున్నట్లు కనిపించడం.',
                },
            },
            {
                id: 'yojana', en: 'Yojana', te: 'యోజనం', match: ['[Yy]ojanas?', `యోజన(?:ం|ా)${T}`],
                def: {
                    en: 'An old Indian unit of distance. Its length differs between texts; the figures here take it as about 8 km, from the Sūrya Siddhānta’s size of Earth.',
                    te: 'ప్రాచీన భారతీయ దూర ప్రమాణం. దీని పొడవు గ్రంథాన్ని బట్టి మారుతుంది; ఇక్కడ సూర్య సిద్ధాంతం చెప్పిన భూమి పరిమాణం ఆధారంగా సుమారు 8 కి.మీ.గా తీసుకున్నాం.',
                },
            },
        ],
    },
    {
        title: { en: 'Eclipses', te: 'గ్రహణాలు' },
        terms: [
            {
                id: 'grahana', en: 'Eclipse (Grahaṇa)', te: 'గ్రహణం', match: ['(?:Sūrya |Candra )?Grahaṇa', `(?:సూర్య|చంద్ర) ?గ్రహణ${T}`],
                def: {
                    en: 'In a solar eclipse (Sūrya Grahaṇa) the Moon covers the Sun, at a New Moon. In a lunar eclipse (Candra Grahaṇa) Earth’s shadow covers the Moon, at a Full Moon.',
                    te: 'సూర్య గ్రహణంలో చంద్రుడు సూర్యుని కప్పుతాడు; ఇది అమావాస్యకు వస్తుంది. చంద్ర గ్రహణంలో భూమి నీడ చంద్రుని కప్పుతుంది; ఇది పూర్ణిమకు వస్తుంది.',
                },
            },
            {
                id: 'node', en: 'Lunar node (Pāta)', te: 'పాతం', match: ['(?:[Ll]unar )?nodes?', 'pāta', `పాత(?:ం|ా)${T}`],
                def: {
                    en: 'A point where the Moon’s path crosses the Sun’s. Rāhu is the crossing to the north, Ketu the one to the south. They go round the zodiac backward in about 18.6 years.',
                    te: 'చంద్రుని మార్గం సూర్యుని మార్గాన్ని దాటే బిందువు. ఉత్తరానికి దాటే చోటు రాహువు, దక్షిణానికి దాటే చోటు కేతువు. ఇవి సుమారు 18.6 ఏళ్లలో రాశిచక్రాన్ని వెనుకకు చుట్టి వస్తాయి.',
                },
            },
            {
                id: 'vikshepa', en: 'Latitude (Vikṣepa)', te: 'విక్షేపం', match: ['vikṣepa', `విక్షేప${T}`],
                def: {
                    en: 'How far the Moon is north or south of the ecliptic, as an angle. It is 0° at Rāhu and Ketu and at most about 5°.',
                    te: 'చంద్రుడు క్రాంతివృత్తానికి ఉత్తరంగా లేదా దక్షిణంగా ఎంత కోణీయ దూరంలో ఉన్నాడో తెలిపేది. రాహువు, కేతువుల వద్ద 0°; గరిష్ఠంగా సుమారు 5°.',
                },
            },
            {
                id: 'penumbral', en: 'Penumbral', te: 'ఉపచ్ఛాయ', match: ['[Pp]enumbral', `ఉపచ్ఛాయ${T}`],
                def: {
                    en: 'Of the faint outer part of a shadow, where the Sun is only partly covered. A penumbral lunar eclipse is hard to notice.',
                    te: 'సూర్యుడు పాక్షికంగా మాత్రమే కప్పబడే, నీడలోని మసక బయటి భాగం. ఉపచ్ఛాయ చంద్ర గ్రహణాన్ని గుర్తించడం కష్టం.',
                },
            },
        ],
    },
    {
        title: { en: 'Texts and traditions', te: 'గ్రంథాలు, సంప్రదాయాలు' },
        terms: [
            {
                id: 'surya-siddhanta', en: 'Sūrya Siddhānta', te: 'సూర్య సిద్ధాంతం', match: ['Sūrya Siddhānta', `సూర్య సిద్ధాంత${T}`],
                def: {
                    en: 'A classical Sanskrit text on astronomy, with rules for the positions of the grahas and for eclipses. Verse numbers here follow E. Burgess’s translation (1860).',
                    te: 'గ్రహాల స్థానాలు, గ్రహణాల గణనకు నియమాలు ఉన్న సంస్కృత ఖగోళ గ్రంథం. ఇక్కడి శ్లోక సంఖ్యలు ఇ. బర్జెస్ అనువాదం (1860) ప్రకారం.',
                },
            },
            {
                id: 'rahu-kala', en: 'Rāhu’s time (Rāhu Kāla)', te: 'రాహు కాలం', match: ['Rāhu Kāla', `రాహు ?కాల${T}`],
                def: {
                    en: 'One of eight equal parts of the time from sunrise to sunset, a different one each weekday. Many people avoid starting new work in it. In Telugu and Tamil it is called Rahu Kalam.',
                    te: 'సూర్యోదయం నుండి సూర్యాస్తమయం వరకు ఉన్న కాలంలో ఎనిమిదో వంతు; వారంలో ఒక్కో రోజు ఒక్కో భాగం. ఈ సమయంలో చాలామంది కొత్త పనులు మొదలుపెట్టరు.',
                },
            },
            {
                id: 'yamaganda', en: 'Yamagaṇḍa', te: 'యమగండం', match: ['Yamagaṇḍa', `యమగండ${T}`],
                def: {
                    en: 'Another eighth of the daytime that many people avoid. It is linked to Ketu, Yama or Jupiter, depending on the source.',
                    te: 'చాలామంది కొత్త పనులకు దూరంగా ఉంచే పగటి సమయంలోని మరో ఎనిమిదో వంతు. మూలాన్ని బట్టి దీన్ని కేతువు, యముడు లేదా గురునితో ముడిపెడతారు.',
                },
            },
        ],
    },
];

export const GLOSSARY_TERMS = GLOSSARY.flatMap(({ terms }) => terms);
