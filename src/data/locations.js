import { UI_STRINGS } from './uiStrings.js';

export const LOCATION_TE_MAP = {
    "Hyderabad": "హైదరాబాద్",
    "Telangana": "తెలంగాణ",
    "India": "భారతదేశం",
    "Andhra Pradesh": "ఆంధ్రప్రదేశ్",
    "Visakhapatnam": "విశాఖపట్నం",
    "Vijayawada": "విజయవాడ",
    "Tirupati": "తిరుపతి",
    "Warangal": "వరంగల్",
    "Amaravati": "అమరావతి",
    "Guntur": "గుంటూరు",
    "Nellore": "నెల్లూరు",
    "Kakinada": "కాకినాడ",
    "Rajahmundry": "రాజమండ్రి",
    "Kurnool": "కర్నూలు",
    "Bengaluru": "బెంగళూరు",
    "Bangalore": "బెంగళూరు",
    "Karnataka": "కర్ణాటక",
    "Chennai": "చెన్నై",
    "Tamil Nadu": "తమిళనాడు",
    "Mumbai": "ముంబై",
    "Maharashtra": "మహారాష్ట్ర",
    "Pune": "పుణె",
    "Delhi": "ఢిల్లీ",
    "New Delhi": "న్యూఢిల్లీ",
    "Kolkata": "కోల్‌కతా",
    "West Bengal": "పశ్చిమ బెంగాల్",
    "Ahmedabad": "అహ్మదాబాద్",
    "Gujarat": "గుజరాత్",
    "Jaipur": "జైపూర్",
    "Rajasthan": "రాజస్థాన్",
    "Kochi": "కొచ్చి",
    "Kerala": "కేరళ",
    "Varanasi": "వారణాసి",
    "Ujjain": "ఉజ్జయిని",
    "United States": "అమెరికా సంయుక్త రాష్ట్రాలు",
    "United Kingdom": "యునైటెడ్ కింగ్‌డమ్",
    "Canada": "కెనడా",
    "Australia": "ఆస్ట్రేలియా",
    "Singapore": "సింగపూర్",
    "Japan": "జపాన్",
    "Germany": "జర్మనీ",
    "France": "ఫ్రాన్స్"
};

let teRegionNames = null;
try {
    teRegionNames = new Intl.DisplayNames(['te'], { type: 'region' });
} catch {
    teRegionNames = null;
}

export const formatLocationName = (loc, lang) => {
    if (!loc) return '';
    if (loc.isCurrentLocation) {
        return lang === 'te' ? UI_STRINGS.te.currentLocation : UI_STRINGS.en.currentLocation;
    }
    if (lang !== 'te') return loc.name || '';
    if (loc.cityName || loc.stateName || loc.countryName) {
        const hasMissingTe =
            (loc.cityName && !LOCATION_TE_MAP[loc.cityName]) ||
            (loc.stateName && !LOCATION_TE_MAP[loc.stateName]);
        // Avoid jarring mixed-script names (e.g. "Austin, Texas, అమెరికా సంయుక్త రాష్ట్రాలు")
        if (hasMissingTe) {
            return [loc.cityName, loc.stateName, loc.countryName].filter(Boolean).join(', ');
        }
        const city = loc.cityName ? LOCATION_TE_MAP[loc.cityName] : '';
        const state = loc.stateName ? LOCATION_TE_MAP[loc.stateName] : '';
        let country = '';
        if (loc.countryCode && teRegionNames) {
            try {
                country = teRegionNames.of(loc.countryCode);
            } catch {
                country = LOCATION_TE_MAP[loc.countryName] || loc.countryName || '';
            }
        } else if (loc.countryName) {
            country = LOCATION_TE_MAP[loc.countryName] || loc.countryName;
        }
        if (loc.countryName && !country) {
            return [loc.cityName, loc.stateName, loc.countryName].filter(Boolean).join(', ');
        }
        return [city, state, country].filter(Boolean).join(', ');
    }
    const parts = (loc.name || '').split(',').map(part => part.trim()).filter(Boolean);
    if (parts.some(part => !LOCATION_TE_MAP[part])) {
        return parts.join(', ');
    }
    return parts.map(part => LOCATION_TE_MAP[part]).join(', ');
};
