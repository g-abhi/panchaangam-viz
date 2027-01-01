// What the Surya Siddhanta says about the size of the Earth and of the orbits, in yojanas.
// Text: GRETIL (input by Michio Yano), compared with E. Burgess's translation (1860). The translations are our own.
// It describes orbits around the Earth and gives their circumference, not a distance from the Sun.

export const SIDDHANTA_URL = 'http://gretil.sub.uni-goettingen.de/gretil/1_sanskr/6_sastra/8_jyot/surysidu.htm';
export const EARTH_DIAMETER_YOJANAS = 1600; // 1.59
const EARTH_DIAMETER_KM = 12742;
export const KM_PER_AU = 149597870.7;
export const KM_PER_YOJANA = EARTH_DIAMETER_KM / EARTH_DIAMETER_YOJANAS;

/** Distance above the Earth by the rule of 12.84, with the circumference of 1.59 (diameter × √10). */
export const siddhantaDistance = (orbit) => (orbit / Math.sqrt(10) - EARTH_DIAMETER_YOJANAS) / 2;

// `words` are the number words of the verse in order, units first: [roman, Telugu, value].
const SUN_ORBIT = {
    number: '12.86',
    devanagari: 'ततोऽर्कबुधशुक्राणां खखार्थैकसुरार्णवाः ॥',
    telugu: 'తతోఽర్కబుధశుక్రాణాం ఖఖార్థైకసురార్ణవాః ॥',
    roman: "tato 'rkabudhaśukrāṇāṃ khakhārthaikasurārṇavāḥ ||",
    words: [['kha', 'ఖ', 0], ['kha', 'ఖ', 0], ['artha', 'అర్థ', 5], ['eka', 'ఏక', 1], ['sura', 'సుర', 33], ['arṇava', 'అర్ణవ', 4]],
    value: 4331500,
    meaning: { en: 'The orbit of the Sun, Mercury and Venus: 4,331,500 yojanas.', te: 'సూర్యుడు, బుధుడు, శుక్రుల కక్ష్య: 43,31,500 యోజనాలు.' },
};

/** For each body: the orbit around the Earth in yojanas, and the lines that give it. */
export const SIDDHANTA_ORBITS = {
    SUN: { orbit: 4331500, verses: [SUN_ORBIT] },
    MOON: {
        orbit: 324000,
        verses: [{
            number: '12.85',
            devanagari: 'खत्रयाब्धिद्विदहनाः कक्षा तु हिमदीधितेः ।',
            telugu: 'ఖత్రయాబ్ధిద్విదహనాః కక్షా తు హిమదీధితేః ।',
            roman: 'khatrayābdhidvidahanāḥ kakṣā tu himadīdhiteḥ |',
            words: [['kha-traya', 'ఖత్రయ', '000'], ['abdhi', 'అబ్ధి', 4], ['dvi', 'ద్వి', 2], ['dahana', 'దహన', 3]],
            value: 324000,
            meaning: { en: 'The orbit of the cool-rayed Moon: 324,000 yojanas.', te: 'చల్లని కిరణాల చంద్రుని కక్ష్య: 3,24,000 యోజనాలు.' },
        }],
    },
    PLANET_2: {
        orbit: 4331500,
        verses: [{
            number: '12.85',
            devanagari: 'ज्ञशीघ्रस्याङ्कखद्वित्रिकृतशून्येन्दवस्तथा ॥',
            telugu: 'జ్ఞశీఘ్రస్యాంకఖద్విత్రికృతశూన్యేందవస్తథా ॥',
            roman: 'jñaśīghrasyāṅkakhadvitrikṛtaśūnyendavas tathā ||',
            words: [['aṅka', 'అంక', 9], ['kha', 'ఖ', 0], ['dvi', 'ద్వి', 2], ['tri', 'త్రి', 3], ['kṛta', 'కృత', 4], ['śūnya', 'శూన్య', 0], ['indu', 'ఇందు', 1]],
            value: 1043209,
            meaning: { en: "The orbit of Mercury's shighra, the point that sets its faster motion: 1,043,209 yojanas.", te: 'బుధుని శీఘ్రం (వేగవంతమైన చలనాన్ని నిర్ణయించే బిందువు) కక్ష్య: 10,43,209 యోజనాలు.' },
        }, SUN_ORBIT],
    },
    PLANET_3: {
        orbit: 4331500,
        verses: [{
            number: '12.86',
            devanagari: 'शुक्रशीघ्रस्य सप्ताग्निरसाब्धिरसषड्यमाः ।',
            telugu: 'శుక్రశీఘ్రస్య సప్తాగ్నిరసాబ్ధిరసషడ్యమాః ।',
            roman: 'śukraśīghrasya saptāgnirasābdhirasaṣaḍyamāḥ |',
            words: [['sapta', 'సప్త', 7], ['agni', 'అగ్ని', 3], ['rasa', 'రస', 6], ['abdhi', 'అబ్ధి', 4], ['rasa', 'రస', 6], ['ṣaṭ', 'షట్', 6], ['yama', 'యమ', 2]],
            value: 2664637,
            meaning: { en: "The orbit of Venus's shighra, the point that sets its faster motion: 2,664,637 yojanas.", te: 'శుక్రుని శీఘ్రం (వేగవంతమైన చలనాన్ని నిర్ణయించే బిందువు) కక్ష్య: 26,64,637 యోజనాలు.' },
        }, SUN_ORBIT],
    },
    PLANET_4: {
        orbit: 8146909,
        verses: [{
            number: '12.87',
            devanagari: 'कुजस्याप्यङ्कशून्याङ्कषड्वेदैकभुजङ्गमाः ।',
            telugu: 'కుజస్యాప్యంకశూన్యాంకషడ్వేదైకభుజంగమాః ।',
            roman: 'kujasyāpy aṅkaśūnyāṅkaṣaḍvedaikabhujaṅgamāḥ |',
            words: [['aṅka', 'అంక', 9], ['śūnya', 'శూన్య', 0], ['aṅka', 'అంక', 9], ['ṣaṭ', 'షట్', 6], ['veda', 'వేద', 4], ['eka', 'ఏక', 1], ['bhujaṅgama', 'భుజంగమ', 8]],
            value: 8146909,
            meaning: { en: 'The orbit of Mars: 8,146,909 yojanas.', te: 'కుజుని కక్ష్య: 81,46,909 యోజనాలు.' },
        }],
    },
    PLANET_5: {
        orbit: 51375764,
        verses: [{
            number: '12.88',
            devanagari: 'कृतर्तुमुनिपञ्चाद्रिगुणेन्दुविषया गुरोः ।',
            telugu: 'కృతర్తుమునిపంచాద్రిగుణేందువిషయా గురోః ।',
            roman: 'kṛtartumunipañcādriguṇenduviṣayā guroḥ |',
            words: [['kṛta', 'కృత', 4], ['ṛtu', 'ఋతు', 6], ['muni', 'ముని', 7], ['pañca', 'పంచ', 5], ['adri', 'అద్రి', 7], ['guṇa', 'గుణ', 3], ['indu', 'ఇందు', 1], ['viṣaya', 'విషయ', 5]],
            value: 51375764,
            meaning: { en: 'The orbit of Jupiter: 51,375,764 yojanas.', te: 'గురుని కక్ష్య: 5,13,75,764 యోజనాలు.' },
        }],
    },
    PLANET_6: {
        orbit: 127668255,
        verses: [{
            number: '12.89',
            devanagari: 'पञ्चबाणाक्षिनागर्तुरसाद्र्यर्काः शनेस्ततः ।',
            telugu: 'పంచబాణాక్షినాగర్తురసాద్ర్యర్కాః శనేస్తతః ।',
            roman: 'pañcabāṇākṣināgarturasādryarkāḥ śanes tataḥ |',
            words: [['pañca', 'పంచ', 5], ['bāṇa', 'బాణ', 5], ['akṣi', 'అక్షి', 2], ['nāga', 'నాగ', 8], ['ṛtu', 'ఋతు', 6], ['rasa', 'రస', 6], ['adri', 'అద్రి', 7], ['arka', 'అర్క', 12]],
            value: 127668255,
            meaning: { en: 'Then the orbit of Saturn: 127,668,255 yojanas.', te: 'తరువాత శని కక్ష్య: 12,76,68,255 యోజనాలు.' },
        }],
    },
    EARTH: {
        orbit: null,
        verses: [{
            number: '1.59',
            devanagari: 'योजनानि शतान्यष्टौ भूकर्णो द्विगुणानि तु ।\nतद्वर्गतो दशगुणात्पदं भूपरिधिर्भवेत् ॥',
            telugu: 'యోజనాని శతాన్యష్టౌ భూకర్ణో ద్విగుణాని తు ।\nతద్వర్గతో దశగుణాత్పదం భూపరిధిర్భవేత్ ॥',
            roman: 'yojanāni śatāny aṣṭau bhūkarṇo dviguṇāni tu |\ntadvargato daśaguṇāt padaṃ bhūparidhir bhavet ||',
            meaning: { en: "The Earth's diameter is twice eight hundred yojanas. The square root of ten times its square is the Earth's circumference.", te: 'భూమి వ్యాసం ఎనిమిది వందల యోజనాలకు రెట్టింపు (1600). దాని వర్గాన్ని పదితో గుణించి వర్గమూలం తీస్తే భూపరిధి వస్తుంది.' },
        }],
    },
};
