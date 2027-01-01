// Names used by the calendar, in English (romanised) and Telugu.
// Array order is astronomical: index 0 always starts at 0° (or at the first item of the cycle).
// Every `en` / `te` pair must have the same length (enforced by tests/content.test.js).

/** 12 sidereal zodiac signs, 30° each. */
export const RASIS = {
    en: ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"],
    sanskrit: ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrishchika", "Dhanus", "Makara", "Kumbha", "Meena"],
    te: ["మేష", "వృషభ", "మిథున", "కర్కాటక", "సింహ", "కన్య", "తుల", "వృశ్చిక", "ధనుస్సు", "మకర", "కుంభ", "మీన"]
};

/** 27 lunar mansions, 13°20' each. */
export const NAKSHATRAS = {
    en: ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Arudra", "Punarvasu", "Pushyami", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purvashadha", "Uttarashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"],
    te: ["అశ్విని", "భరణి", "కృత్తిక", "రోహిణి", "మృగశిర", "ఆరుద్ర", "పునర్వసు", "పుష్యమి", "ఆశ్లేష", "మఖ", "పూర్వ ఫల్గుణి", "ఉత్తర ఫల్గుణి", "హస్త", "చిత్ర", "స్వాతి", "విశాఖ", "అనూరాధ", "జ్యేష్ఠ", "మూల", "పూర్వాషాఢ", "ఉత్తరాషాఢ", "శ్రవణం", "ధనిష్ఠ", "శతభిషం", "పూర్వాభాద్ర", "ఉత్తరాభాద్ర", "రేవతి"]
};

/** 30 lunar days: 0–14 Shukla Paksha (waxing), 15–29 Krishna Paksha (waning). */
export const TITHIS = {
    en: ["Shukla Padyami", "Shukla Vidiya", "Shukla Tadiya", "Shukla Chavithi", "Shukla Panchami", "Shukla Shashthi", "Shukla Saptami", "Shukla Ashtami", "Shukla Navami", "Shukla Dashami", "Shukla Ekadashi", "Shukla Dwadashi", "Shukla Trayodashi", "Shukla Chaturdashi", "Pournami",
         "Krishna Padyami", "Krishna Vidiya", "Krishna Tadiya", "Krishna Chavithi", "Krishna Panchami", "Krishna Shashthi", "Krishna Saptami", "Krishna Ashtami", "Krishna Navami", "Krishna Dashami", "Krishna Ekadashi", "Krishna Dwadashi", "Krishna Trayodashi", "Krishna Chaturdashi", "Amavasya"],
    te: ["శుక్ల పాడ్యమి", "శుక్ల విదియ", "శుక్ల తదియ", "శుక్ల చవితి", "శుక్ల పంచమి", "శుక్ల షష్ఠి", "శుక్ల సప్తమి", "శుక్ల అష్టమి", "శుక్ల నవమి", "శుక్ల దశమి", "శుక్ల ఏకాదశి", "శుక్ల ద్వాదశి", "శుక్ల త్రయోదశి", "శుక్ల చతుర్దశి", "పూర్ణిమ",
         "కృష్ణ పాడ్యమి", "కృష్ణ విదియ", "కృష్ణ తదియ", "కృష్ణ చవితి", "కృష్ణ పంచమి", "కృష్ణ షష్ఠి", "కృష్ణ సప్తమి", "కృష్ణ అష్టమి", "కృష్ణ నవమి", "కృష్ణ దశమి", "కృష్ణ ఏకాదశి", "కృష్ణ ద్వాదశి", "కృష్ణ త్రయోదశి", "కృష్ణ చతుర్దశి", "అమావాస్య"]
};

/** 27 yogas: (Sun + Moon longitude) in steps of 13°20'. */
export const YOGAS = {
    en: ["Vishkumbha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyan", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"],
    te: ["విష్కుంభం", "ప్రీతి", "ఆయుష్మాన్", "సౌభాగ్యం", "శోభనం", "అతిగండం", "సుకర్మ", "ధృతి", "శూలం", "గండం", "వృద్ధి", "ధ్రువం", "వ్యాఘాతం", "హర్షణం", "వజ్రం", "సిద్ధి", "వ్యతీపాతం", "వరీయాన్", "పరిఘం", "శివం", "సిద్ధం", "సాధ్యం", "శుభం", "శుక్లం", "బ్రహ్మం", "ఐంద్రం", "వైధృతి"]
};

/** 11 karanas: 7 repeating (0–6), then 4 fixed (7–10). */
export const KARANAS = {
    en: ["Bava", "Balava", "Kaulava", "Taitula", "Garaja", "Vanija", "Vishti", "Shakuni", "Chatushpada", "Naga", "Kimstughna"],
    te: ["బవ", "బాలవ", "కౌలవ", "తైతుల", "గరజ", "వణిజ", "విష్టి", "శకుని", "చతుష్పాద", "నాగవ", "కింస్తుఘ్నం"]
};

/** Weekdays, Sunday first (matches Date.getDay()). */
export const VARAMS = {
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    te: ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"]
};

/** The graha each weekday is named after, and the word for "day" that follows its name. */
export const VARAM_GRAHAS = ['SUN', 'MOON', 'PLANET_4', 'PLANET_2', 'PLANET_5', 'PLANET_3', 'PLANET_6'];
export const VARAM_SUFFIX = { en: "day", te: "వారం" };

/** 12 lunar months. Index = the Rasi the Sun enters during that month. */
export const MAASAMS = {
    en: ["Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Ashwayuja", "Karthika", "Margashira", "Pushya", "Magha", "Phalguna"],
    te: ["చైత్రము", "వైశాఖము", "జ్యేష్ఠము", "ఆషాఢము", "శ్రావణము", "భాద్రపదము", "ఆశ్వయుజము", "కార్తీకము", "మార్గశిరము", "పుష్యము", "మాఘము", "ఫాల్గుణము"]
};

/** 60-year cycle. Index 0 (Prabhava) began in 1987 CE. */
export const SAMVATSARAMS = {
    en: [
        "Prabhava", "Vibhava", "Shukla", "Pramoduta", "Prajotpatti", "Angirasa", "Srimukha", "Bhava", "Yuva", "Dhata",
        "Ishvara", "Bahudhanya", "Pramadi", "Vikrama", "Vrisha", "Chitrabhanu", "Svabhanu", "Tarana", "Parthiva", "Vyaya",
        "Sarvajittu", "Sarvadhari", "Virodhi", "Vikriti", "Khara", "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukhi",
        "Hevilambi", "Vilambi", "Vikari", "Sharvari", "Plava", "Shubhakrutu", "Shobhakrutu", "Krodhi", "Vishvavasu", "Parabhava",
        "Plavanga", "Kilaka", "Saumya", "Sadharana", "Virodhikrutu", "Paridhavi", "Pramadicha", "Ananda", "Rakshasa", "Nala",
        "Pingala", "Kalayukti", "Siddharthi", "Raudri", "Durmati", "Dundubhi", "Rudhirodgari", "Raktakshi", "Krodhana", "Akshaya"
    ],
    te: [
        "ప్రభవ", "విభవ", "శుక్ల", "ప్రమోదూత", "ప్రజోత్పత్తి", "అంగీరస", "శ్రీముఖ", "భావ", "యువ", "ధాత",
        "ఈశ్వర", "బహుధాన్య", "ప్రమాది", "విక్రమ", "వృష", "చిత్రభాను", "స్వభాను", "తారణ", "పార్థివ", "వ్యయ",
        "సర్వజిత్తు", "సర్వధారి", "విరోధి", "వికృతి", "ఖర", "నందన", "విజయ", "జయ", "మన్మథ", "దుర్ముఖి",
        "హేవిళంబి", "విళంబి", "వికారి", "శార్వరి", "ప్లవ", "శుభకృతు", "శోభకృతు", "క్రోధి", "విశ్వావసు", "పరాభవ",
        "ప్లవంగ", "కీలక", "సౌమ్య", "సాధారణ", "విరోధికృతు", "పరీధావి", "ప్రమాదీచ", "ఆనంద", "రాక్షస", "నల",
        "పింగళ", "కాళయుక్తి", "సిద్ధార్థి", "రౌద్రి", "దుర్మతి", "దుందుభి", "రుధిరోద్గారి", "రక్తాక్షి", "క్రోధన", "అక్షయ"
    ]
};

/** The Nakshatra(s) near which each lunar month's Full Moon falls, giving the month its name.
 *  `nakshatras` are their indexes, in the order of the names on either side of a slash. */
export const MAASAM_NAKSHATRA_ORIGINS = [
    { en: "Chitra", te: "చిత్ర", nakshatras: [13] },
    { en: "Vishakha", te: "విశాఖ", nakshatras: [15] },
    { en: "Jyeshtha", te: "జ్యేష్ఠ", nakshatras: [17] },
    { en: "Purva / Uttara", te: "పూర్వ / ఉత్తరాషాఢ", nakshatras: [19, 20] },
    { en: "Shravana", te: "శ్రవణం", nakshatras: [21] },
    { en: "Purva / Uttara", te: "పూర్వ / ఉత్తరాభాద్ర", nakshatras: [24, 25] },
    { en: "Ashwini", te: "అశ్విని", nakshatras: [0] },
    { en: "Krittika", te: "కృత్తిక", nakshatras: [2] },
    { en: "Mrigashira", te: "మృగశిర", nakshatras: [4] },
    { en: "Pushyami", te: "పుష్యమి", nakshatras: [7] },
    { en: "Magha", te: "మఖ", nakshatras: [9] },
    { en: "Purva / Uttara", te: "పూర్వ / ఉత్తర ఫల్గుణి", nakshatras: [10, 11] }
];
