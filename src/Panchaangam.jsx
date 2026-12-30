import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { detectEclipse, riseTransFixed, calcLagnamFixed } from '@/lib/eclipseHelpers';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars, Html, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import SwissEph from 'swisseph-wasm';
// country-state-city is lazy-loaded on first search (saves ~8.7 MB from initial load)
// import { City, State, Country } from 'country-state-city';
import tzlookup from 'tz-lookup';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import StoryTutorial from "@/components/StoryTutorial";
import FeedbackModal from "@/components/FeedbackModal";
import EntityInfoPopup from "@/components/EntityInfoPopup";
import SiderealSolarModal from "@/components/SiderealSolarModal";
import MoonCycleModal from "@/components/MoonCycleModal";
import { PLANETARY_DIRECTION_TABLE, GRAHA_INFO, GRAHA_TEAMS, NAVAGRAHA_KEYS, RASI_NAMES, formatDegInRasi } from "@/data/astrologyData";
import { Orbit, Crown, Sparkles, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// --- DATA ---
// --- LOCALIZATION & DATA ---
const UI_STRINGS = {
    en: {
        title: "Panchaangam",
        subtitle: "Astronomical Sandbox • Sidereal Lahiri",
        transitParams: "Transit Parameters",
        simTime: "Simulation Local Time",
        samvathsaram: "Year",
        samvathsaramDesc: "The 60-year Jovian cycle in the Vedic calendar, each year having a unique name.",
        amanthaMasam: "Lunar Month",
        amanthaMasamDesc: "Amantha (ends at Amavasya / New Moon, South & West India) and Purnimantha (ends at Pournami / Full Moon, North India). Both match in Shukla Paksha; Purnimantha is one month ahead in Krishna Paksha.",
        amanthaShort: "Amantha",
        purnimanthaShort: "Purnimantha",
        souramanaMasam: "Solar Month",
        tithi: "Tithi",
        tithiDesc: "The Lunar day, calculated based on the angular distance between the Sun and Moon (12° per Tithi).",
        nakshatra: "Nakshatra",
        nakshatraDesc: "The Moon's position relative to 27 specific star groups (asterisms) along the ecliptic. Each Nakshatra spans 13°20' and has 4 Padas (3°20' each).",
        pada: "Pada",
        janmaRasi: "Janma Rasi (Moon)",
        janmaRasiDesc: "The sidereal zodiac sign (Rasi) currently occupied by the Moon. Nine Nakshatra Padas make one Rasi (30°).",
        varam: "Day",
        varamDesc: "The Day of the Week, corresponding to the seven visible celestial bodies.",
        rasi: "Rasi (Sun)",
        rasiDesc: "The Zodiac sign currently occupied by the Sun.",
        yoga: "Yoga",
        yogaDesc: "Calculated from the sum of Sun and Moon longitudes (13°20' per Yoga). Indicates combined planetary energy.",
        karana: "Karana",
        karanaDesc: "Half of a Tithi (6°). There are 60 Karanas in a lunar month.",
        engineStats: "Cosmic Engine Stats",
        precision: "High-Precision",
        sunLong: "Sun Longitude",
        moonLong: "Moon Longitude",
        elongation: "Elongation",
        lagnam: "Lagnam",
        lagnamDesc: "The Ascendant: the Rasi or zodiac sign rising on the eastern horizon at a specific time and location.",
        ayanam: "Ayanam",
        ayanamDesc: "The Sun's six-month course: Uttarayanam (northward, Makara–Mithuna) or Dakshinayanam (southward, Karka–Dhanus).",
        uttarayanam: "Uttarayanam",
        dakshinayanam: "Dakshinayanam",
        sunrise: "Sunrise",
        sunset: "Sunset",
        moonrise: "Moonrise",
        moonset: "Moonset",
        observerLoc: "Observer Location",
        searchCity: "Search City",
        activeStation: "Active Station",
        online: "ONLINE",
        useLocation: "Use My Location",
        locating: "Locating...",
        temporalAnchor: "Temporal Anchor",
        play: "▶ Play",
        pause: "⏸ Pause",
        speed: "Speed",

        obsTarget: "Observation Target",
        systemName: "Earth-Moon-Sun System",
        untilPre: "until",
        untilPost: "",
        sun: "Sun",
        moon: "Moon",
        earth: "Earth",
        realTime: "Real Time",
        sec: "sec",
        min: "min",
        hour: "hr",
        day: "day",
        month: "mo",
        year: "yr",
        adhika: "Adhika",
        solarEclipse: "Solar Eclipse (Surya Grahana)",
        lunarEclipse: "Lunar Eclipse (Chandra Grahana)",
        eclipseTotal: "Total",
        eclipsePartial: "Partial",
        eclipseAnnular: "Annular",
        eclipsePenumbral: "Penumbral",
        eclipseHybrid: "Hybrid",
        eclipseMagnitude: "Magnitude",
        eclipseObscuration: "Obscuration",
        eclipseMaximum: "Maximum",
        eclipseBegin: "Begin",
        eclipseEnd: "End",
        eclipseTotality: "Totality",
        eclipseDuration: "Duration",
        eclipseActive: "Active",
        eclipseGrahana: "Grahana",
        eclipseUnknown: "Unknown",
        eclipseMagShort: "MAG",
        eclipseMinShort: "m",
        eclipseSecShort: "s",
        tabPanchaangam: "Panchaangam",
        tabGlance: "At a Glance",
        tabFunFacts: "Fun Facts",
        glanceTitle: "Panchaangam at a Glance",
        glanceSubtitle: "Pancha (Five) + Angam (Limbs)",
        glanceIntro: "A Panchaangam tracks five astronomical parameters calculated from the sidereal positions of the Sun and Moon for any moment and location on Earth.",
        currentLocation: "Current Location",
        valuesCount: "values",
        showList: "Show list",
        hideList: "Hide list",
        funFactsTitle: "Astronomical Insights",
        funFactsSubtitle: "Where Vedic tradition meets orbital mechanics",
        highlightedValuesNote: "Highlighted values indicate the current applicable values.",
        currentJupiterRasi: "Jupiter's Current Rasi",
        scaleNote: "Inner planets enlarged for visibility; outer planets, Sun & orbital distances compressed proportionally."
    },
    te: {
        title: "పంచాంగం",
        subtitle: "ఖగోళ శాస్త్రం • సైడ్రియల్ లహిరి",
        transitParams: "గ్రహ సంచార వివరాలు",
        simTime: "అనుకరణ స్థానిక సమయం",
        samvathsaram: "సంవత్సరం",
        samvathsaramDesc: "60 సంవత్సరాల గురు గ్రహ చక్రం, ప్రతి సంవత్సరానికి ఒక ప్రత్యేక పేరు ఉంటుంది.",
        amanthaMasam: "చాంద్రమాన మాసం",
        amanthaMasamDesc: "అమాంత (అమావాస్యతో ముగిసేది, దక్షిణ & పశ్చిమ భారతం) మరియు పూర్ణిమాంత (పూర్ణిమతో ముగిసేది, ఉత్తర భారతం). శుక్ల పక్షంలో రెండూ ఒకటే; కృష్ణ పక్షంలో పూర్ణిమాంత ఒక నెల ముందు ఉంటుంది.",
        amanthaShort: "అమాంత",
        purnimanthaShort: "పూర్ణిమాంత",
        souramanaMasam: "సౌరమాన మాసం",
        tithi: "తిథి",
        tithiDesc: "సూర్యచంద్రుల మధ్య దూరం ఆధారంగా లెక్కించబడే చాంద్రమాన దినం (ప్రతి తిథికి 12°).",
        nakshatra: "నక్షత్రం",
        nakshatraDesc: "చంద్రుడు ప్రయాణించే మార్గంలో ఉండే 27 నక్షత్ర సమూహాలలో ఒక దానిలోని చంద్రుని స్థితి. ప్రతి నక్షత్రానికి 4 పాదాలు (ఒక్కోటి 3°20') ఉంటాయి.",
        pada: "పాదం",
        janmaRasi: "జన్మ రాశి (చంద్రుడు)",
        janmaRasiDesc: "చంద్రుడు ప్రస్తుతం సంచరిస్తున్న రాశి చక్రం. 9 నక్షత్ర పాదాలు ఒక రాశికి (30°) సమానం.",
        varam: "వారం",
        varamDesc: "ఏడు గ్రహాల పేర్లతో పిలువబడే వారంలోని దినం.",
        rasi: "రాశి (సూర్యుడు)",
        rasiDesc: "సూర్యుడు ప్రస్తుతం సంచరిస్తున్న రాశి చక్రం.",
        yoga: "యోగం",
        yogaDesc: "సూర్యచంద్రుల రేఖాంశాల మొత్తం నుండి లెక్కించబడుతుంది (ప్రతి యోగానికి 13°20').",
        karana: "కరణం",
        karanaDesc: "ఒక తిథిలో సగభాగం (6°). చంద్ర మాసంలో 60 కరణాలు ఉంటాయి.",
        engineStats: "కాస్మిక్ ఇంజిన్ గణాంకాలు",
        precision: "అధిక ఖచ్చితత్వం",
        sunLong: "సూర్య రేఖాంశం",
        moonLong: "చంద్ర రేఖాంశం",
        elongation: "నిడివి",
        lagnam: "లగ్నం",
        lagnamDesc: "తూర్పు దిగంతంలో ఉదయిస్తున్న రాశి చక్రం.",
        ayanam: "అయనం",
        ayanamDesc: "సూర్యుని ఆరు నెలల గమనం: ఉత్తరాయణం (మకర–మిథున రాశులు) లేదా దక్షిణాయనం (కర్కాటక–ధనుస్సు రాశులు).",
        uttarayanam: "ఉత్తరాయణం",
        dakshinayanam: "దక్షిణాయనం",
        sunrise: "సూర్యోదయం",
        sunset: "సూర్యాస్తమయం",
        moonrise: "చంద్రోదయం",
        moonset: "చంద్రాస్తమయం",
        observerLoc: "వీక్షక స్థానం",
        searchCity: "నగరం వెతకండి",
        activeStation: "క్రియాశీల కేంద్రం",
        online: "ఆన్‌లైన్",
        useLocation: "నా స్థానాన్ని వాడండి",
        locating: "వెతుకుతోంది...",
        temporalAnchor: "సమయ లంగరు",
        play: "▶ ప్లే",
        pause: "⏸ పాజ్",
        speed: "వేగం",
        obsTarget: "వీక్షణ లక్ష్యం",
        systemName: "భూమి-చంద్ర-సూర్య వ్యవస్థ",
        untilPre: "",
        untilPost: " వరకు",
        sun: "సూర్యుడు",
        moon: "చంద్రుడు",
        earth: "భూమి",
        realTime: "వాస్తవ సమయం",
        sec: "సెకను",
        min: "నిమిషం",
        hour: "గంట",
        day: "రోజు",
        month: "నెల",
        year: "సంవత్సరం",
        adhika: "అధిక ",
        solarEclipse: "సూర్య గ్రహణం",
        lunarEclipse: "చంద్ర గ్రహణం",
        eclipseTotal: "సంపూర్ణ",
        eclipsePartial: "పాక్షిక",
        eclipseAnnular: "వలయాకార",
        eclipsePenumbral: "ఛాయా",
        eclipseHybrid: "సంకర",
        eclipseMagnitude: "తీవ్రత",
        eclipseObscuration: "ఆవరణ",
        eclipseMaximum: "గరిష్ఠం",
        eclipseBegin: "ప్రారంభం",
        eclipseEnd: "ముగింపు",
        eclipseTotality: "సంపూర్ణత",
        eclipseDuration: "వ్యవధి",
        eclipseActive: "క్రియాశీలం",
        eclipseGrahana: "గ్రహణం",
        eclipseUnknown: "తెలియదు",
        eclipseMagShort: "తీవ్రత",
        eclipseMinShort: "ని.",
        eclipseSecShort: "సె.",
        tabPanchaangam: "పంచాంగం",
        tabGlance: "ఒక్క చూపులో",
        tabFunFacts: "ఆసక్తికర విషయాలు",
        glanceTitle: "ఒక్క చూపులో పంచాంగం",
        glanceSubtitle: "పంచ (ఐదు) + అంగములు (భాగాలు)",
        glanceIntro: "పంచాంగం అంటే భూమిపై ఏ సమయం మరియు స్థానానికైనా సూర్యచంద్రుల ఖగోళ స్థితుల ఆధారంగా లెక్కించే ఐదు ముఖ్యమైన అంశాలు.",
        currentLocation: "ప్రస్తుత స్థానం",
        valuesCount: "విలువలు",
        showList: "జాబితా చూడండి",
        hideList: "జాబితా దాచండి",
        funFactsTitle: "ఖగోళ విజ్ఞాన విశేషాలు",
        funFactsSubtitle: "భారతీయ సంప్రదాయం మరియు ఆధునిక ఖగోళ శాస్త్రం",
        highlightedValuesNote: "హైలైట్ చేసిన విలువలు ప్రస్తుతం వర్తించే విలువలను సూచిస్తాయి.",
        currentJupiterRasi: "గురుడి ప్రస్తుత రాశి",
        scaleNote: "చిన్న గ్రహాలు స్పష్టంగా కనిపించేందుకు పెద్దవిగా చూపబడ్డాయి; పెద్ద గ్రహాలు, సూర్యుడు & కక్ష్య దూరాలు నిష్పత్తిలో కుదించబడ్డాయి."
    }
};

const PUSHKARALU_RIVERS = [
    { en: "Ganga", te: "గంగ" },
    { en: "Narmada", te: "నర్మద" },
    { en: "Saraswati", te: "సరస్వతి" },
    { en: "Yamuna", te: "యమున" },
    { en: "Godavari", te: "గోదావరి" },
    { en: "Krishna", te: "కృష్ణ" },
    { en: "Kaveri", te: "కావేరి" },
    { en: "Bhima", te: "భీమ" },
    { en: "Tunga", te: "తుంగ" },
    { en: "Tungabhadra", te: "తుంగభద్ర" },
    { en: "Sindhu", te: "సింధు" },
    { en: "Pranahita", te: "ప్రాణహిత" }
];

const LOCATION_TE_MAP = {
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

const formatLocationName = (loc, lang) => {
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

const FUN_FACTS = {
    en: [
        {
            id: "pushkaralu",
            badge: "Orbital Resonance",
            title: "Pushkaralu Are Timed by Jupiter's Rasi",
            body: "Every 12 years, India celebrates sacred river festivals called Pushkaralu for each of twelve major rivers. Which river hosts Pushkaralu is determined directly by which zodiac sign (Rasi) Jupiter (Guru) occupies during its ~11.86-year sidereal orbit around the Sun."
        },
        {
            id: "navagraha",
            badge: "Heliocentric Architecture",
            title: "Navagraha Temples Place the Sun at the Center",
            body: "In any traditional temple (aalayamu), the Navagraha arrangement always places the Sun (Surya) right in the middle, surrounded by the other eight celestial bodies — visually expressing a heliocentric view of the solar system in stone architecture."
        },
        {
            id: "bhugol",
            badge: "Etymology & Geometry",
            title: "The Sanskrit Word \"Bhugol\" Means Round Earth",
            body: "The Sanskrit word for Earth and geography is Bhugol (Bhugola / Bhugolam) — formed from \"Bhu\" (Earth) and \"Gola\" (sphere). Long before orbital photography, the very name encoded the understanding that our planet is spherical."
        },
        {
            id: "shashtipurthi",
            badge: "60-Year Cosmic Cycle",
            title: "Why Shashtipurthi Celebrates 60 Years of Life",
            body: "The Vedic calendar cycles through 60 named years (Samvatsarams), repeating endlessly. This matches the great planetary conjunction of Jupiter (~5 orbits = 59.3 yrs) and Saturn (~2 orbits = 58.9 yrs) returning near the same sky position. Celebrating Shashtipurthi at age 60 honors witnessing a full cycle of all 60 years."
        },
        {
            id: "maasam_names",
            badge: "Star-Named Months",
            title: "How Lunar Months Got Their Names & Order",
            body: "Each of the 12 lunar months (Maasams) is named after the Nakshatra (star group) where the Full Moon (Pournami) typically occurs that month. The order begins with Chaitra — the spring season when the Sun enters sidereal Aries (Mesha) and the Full Moon rises opposite it in Chitra (~180° away). Each month after that, Earth advances ~30° around the Sun, shifting the Full Moon by ~2–3 Nakshatras along the 27-star zodiac wheel (27 ÷ 12 ≈ 2.25)."
        },
        {
            id: "chinese_vedic",
            badge: "Lunisolar Parallels",
            title: "Chinese New Year & the Vedic Calendar",
            body: "Chinese New Year falls on the second New Moon after the Winter Solstice (late January to mid-February) — which in the Amantha Vedic calendar usually lands on Magha Shukla Padyami (occasionally Phalguna), about 1–2 lunar months before Ugadi (Chaitra Shukla Padyami). Remarkably, both traditions share core astronomical architecture: (1) New Moon-based lunar months with a leap month (Adhika Maasam / Rùnyuè) inserted ~7 times every 19 years whenever a month passes without a solar-sign boundary; (2) a 60-year cycle (60 Samvatsarams vs. 60 Ganzhi stems & branches) matching the Jupiter–Saturn orbital resonance; (3) 12-year zodiac divisions tied to Jupiter's orbit (12 Rasis vs. 12 Earthly Branches); and (4) lunar mansions along the Moon's path (27 Nakshatras vs. 28 Xiù)."
        },
        {
            id: "solstice_precession",
            badge: "Precession & Drift",
            title: "Why Makar Sankranti Shifted ~24 Days Past the Solstice",
            body: "The physical Winter Solstice (270° tropical) always occurs on Dec 21–22 — anchored as Dōngzhì in the Chinese calendar (using tropical Zhōngqì). Vedic Rashis are sidereal (fixed to background stars), so Earth's axial precession (~1° every 71.6 years) has shifted the star-based Makara Sankranti forward from ~285 CE (when both coincided) to Jan 14–15 today — a ~24.2° (~24-day) gap matching the Lahiri Ayanamsha."
        },
        {
            id: "nakshatra_27_28",
            badge: "Sacred Geometry",
            title: "Why 27 Nakshatras Replaced the Earlier 28",
            body: "Early Vedic texts counted 28 Nakshatras, including Abhijit (linked to the bright star Vega) between Uttarashadha and Shravana. Classical Siddhantic astronomy standardized on 27 because 360° divides cleanly into 27 equal spans of 13°20' (4 Padas of 3°20' each), aligning seamlessly with the 12 Rasis (27 × 4 = 108 = 12 × 9 Padas), and closely matches the Moon's 27.32-day sidereal orbit. Abhijit is still honored in special systems like Abhijit Muhurta."
        },
        {
            id: "gregorian_leap_years",
            badge: "Solar Precision",
            title: "Why the Gregorian Calendar Uses Leap Years",
            body: "Unlike lunar calendars that follow the Moon, the Gregorian calendar is a purely solar calendar designed to keep solstices and equinoxes from drifting. Earth takes 365.2422 days to complete one tropical year around the Sun, so a 365-day year shifts the Winter Solstice ~6 hours later each year (Dec 21 at 9 AM → 3 PM → 9 PM → Dec 22 at 3 AM). Adding February 29 every 4 years resets the clock by 24 hours — and because 365.2422 is slightly less than 365.25 (~11 min/year overcorrection), century years not divisible by 400 (like 1700, 1800, 1900) skip the leap day. This locks the Winter Solstice to Dec 21–22 (rarely Dec 20 or 23) for millennia."
        },
        {
            id: "leap_year_adhika_comparison",
            badge: "Leap Years vs. Adhika Maasam",
            title: "Gregorian Leap Day vs. Vedic Adhika Maasam",
            body: "Both calendars solve the same astronomical mismatch — integer days or lunar months don't divide evenly into a solar year — but with very different strategies. While the Gregorian calendar inserts one extra day (Feb 29) using a fixed arithmetic rule, the Vedic lunisolar calendar inserts an entire extra lunar month (Adhika Maasam) determined directly from real-time astronomy whenever a lunar month (New Moon to New Moon) passes without a Sankranti (the Sun crossing into a new sidereal Rasi). Rarely, when two Sankrantis fall inside one lunar month, a month is skipped (Kshaya Maasam)."
        },
        {
            id: "calendar_comparison",
            badge: "Side-by-Side",
            title: "How Major Calendars Track the Sky",
            body: "Different calendar systems anchor themselves to different astronomical cycles — the Sun's tilt (seasons), the Moon's phases, or fixed background stars:"
        },
        {
            id: "spin_orbit_directions",
            badge: "Solar System Motion",
            title: "Which Way Planets Spin & Orbit",
            body: "Viewed from above the solar system's north pole, Earth and the five classical Navagraha planets (Mercury, Venus, Mars, Jupiter, and Saturn) all orbit the Sun counterclockwise — and the Moon orbits Earth counterclockwise too. Almost all of them also spin counterclockwise (prograde) on their axes, a leftover from the swirling gas cloud that formed our solar system. The notable exception here is Venus (spins clockwise / retrograde, tilted 177.4°), likely knocked off-axis by a giant ancient collision."
        },
        {
            id: "moon_motion_phases",
            badge: "Lunar Cycle & Tithis",
            title: "Moon Motion, Tidal Locking & Why Phases Happen",
            body: "The Moon doesn't shine on its own — phases occur because our viewing angle of its sunlit half shifts as it orbits Earth counterclockwise. Standard English notation tracks the cycle from New Moon (NM, 0°) → Waxing Crescent (WC) → First Quarter (FQ, 90°) → Waxing Gibbous (WG) → Full Moon (FM, 180°; its ~5.1° orbital tilt usually lets Earth's shadow miss) → Waning Gibbous (NG) → Third/Last Quarter (TQ/LQ, 270°) → Waning Crescent (NC). In Vedic astronomy, this same Sun–Moon angle (elongation) is divided into 30 equal Tithis of 12° each (360° ÷ 30): 15 waxing Tithis in Shukla Paksha (0° → 180°, ending at Pournami) and 15 waning Tithis in Krishna Paksha (180° → 360°, ending at Amavasya). Because the Moon is tidally locked, it rotates once on its axis for each orbit (~27.32 d sidereal month), keeping one face toward Earth — yet a full phase/Tithi cycle takes 29.53 days (synodic month) because Earth moves forward ~26.9° around the Sun, so the Moon needs ~2.2 extra days to realign with the Sun."
        },
        {
            id: "moon_path_changes",
            badge: "Sky Shifts & 18.6-Yr Cycle",
            title: "How the Moon's Path Changes Daily, Monthly & Yearly",
            body: "Tracking the Moon from the same spot, its arc never repeats twice: (1) Daily shift — orbiting counterclockwise in the same direction Earth spins, it moves ~13.2° eastward each day against the stars, so moonrise occurs ~50 minutes later on average each day (varying roughly 30–70 min with latitude and season). (2) Monthly arc — Earth's 23.4° tilt combined with the Moon's 5.1° orbital tilt makes the Moon swing high north and low south each 27.3-day orbit. (3) Seasonal flip — in the Northern Hemisphere, a winter Full Moon sits opposite a low Sun and rides high overhead, while a summer Full Moon stays low. (4) 18.6-year Lunar Standstill — solar gravity slowly rotates the lunar nodes (Rahu & Ketu) backward every 18.61 years, shifting the Moon's maximum monthly swing between ±18.3° (Minor Standstill) and ±28.5° (Major Standstill, as in 2024–2025)."
        }
    ],
    te: [
        {
            id: "pushkaralu",
            badge: "గ్రహ సంచారం",
            title: "పుష్కరాలను నిర్ణయించేది గురుడు ఉన్న రాశి",
            body: "ప్రతి 12 సంవత్సరాలకు ఒకసారి భారతదేశంలోని 12 ప్రధాన నదులకు పుష్కరాలు జరుపుకుంటారు. ఏ నదికి పుష్కరాలు జరుగుతాయో గురుడు సూర్యుని చుట్టూ తన ~11.86 సంవత్సరాల కక్ష్యలో ప్రస్తుతం ఏ రాశిలో సంచరిస్తున్నాడో దాని ఆధారంగా నిర్ణయిస్తారు."
        },
        {
            id: "navagraha",
            badge: "సూర్యకేంద్రక వ్యవస్థ",
            title: "నవగ్రహ ఆలయాలలో సూర్యుడు మధ్యలో ఉంటాడు",
            body: "ఏ ఆలయంలోనైనా నవగ్రహ మండపంలోని అమరికలో సూర్యుడు ఎల్లప్పుడూ మధ్యలో ఉంటాడు, మిగిలిన ఎనిమిది గ్రహాలు సూర్యుని చుట్టూ ఉంటాయి — ఇది సౌర వ్యవస్థ యొక్క సూర్యకేంద్రక (heliocentric) దృశ్యాన్ని సంప్రదాయ వాస్తుశిల్పంలో చూపిస్తుంది."
        },
        {
            id: "bhugol",
            badge: "పద వ్యుత్పత్తి & ఖగోళం",
            title: "సంస్కృతంలో భూమిని \"భూగోళం\" అని పిలుస్తారు",
            body: "భూమిని మరియు భూగోళ శాస్త్రాన్ని సంస్కృతంలో \"భూగోళ\" (भूगोल / Bhugol) అంటారు. ఇందులో \"భూ\" అంటే భూమి, \"గోళ\" అంటే గోళాకారం (గుండ్రంగా ఉండేది) — భూమి గుండ్రంగా ఉందన్న అవగాహన ప్రాచీన భారత ఖగోళ శాస్త్రంలోనే ఉందని ఈ పేరు సూచిస్తుంది."
        },
        {
            id: "shashtipurthi",
            badge: "60 ఏళ్ల కాలచక్రం",
            title: "60 ఏళ్లు నిండినప్పుడు షష్టిపూర్తి ఎందుకు జరుపుతారు?",
            body: "భారతీయ పంచాంగంలో సంవత్సరాలు 60 పేర్లతో (సంవత్సరములు) చక్రంలా తిరుగుతూ ఉంటాయి. గురుడు (~5 ప్రదక్షిణలు = 59.3 సం.) మరియు శని (~2 ప్రదక్షిణలు = 58.9 సం.) దాదాపు 60 ఏళ్లకు ఒకసారి మళ్లీ ఒకే రాశి కలయికకు వస్తాయి. 60 సంవత్సరాల జీవితంలో ఆ మొత్తం 60 సంవత్సరాల చక్రాన్ని పూర్తి చేసినందుకు షష్టిపూర్తి వేడుక జరుపుకుంటారు."
        },
        {
            id: "maasam_names",
            badge: "నక్షత్ర ఆధారిత మాసాలు",
            title: "చాంద్రమాన మాసాల పేర్లు & క్రమం ఎలా వచ్చాయి?",
            body: "12 చాంద్రమాన మాసాలలో ప్రతి మాసం పేరు ఆ నెలలో పూర్ణిమ (పౌర్ణమి) నాడు చంద్రుడు ఉండే నక్షత్రం ఆధారంగా వచ్చింది. వసంత ఋతువులో సూర్యుడు మేష రాశిలోకి ప్రవేశించినప్పుడు, దానికి ఎదురుగా (~180°) చిత్త నక్షత్రంలో పూర్ణిమ వస్తుంది — అందుకే చైత్ర మాసం మొదటి మాసంగా మొదలవుతుంది. ఆ తర్వాత ప్రతి నెలా భూమి సూర్యుని చుట్టూ ~30° ముందుకు కదులుతూ ఉండటంతో, పూర్ణిమ నక్షత్రం 27 నక్షత్రాల చక్రంలో ~2–3 నక్షత్రాలు (27 ÷ 12 ≈ 2.25) చొప్పున ముందుకు జరుగుతుంది."
        },
        {
            id: "chinese_vedic",
            badge: "చాంద్రసౌర పోలికలు",
            title: "చైనీస్ న్యూ ఇయర్ & వైదిక పంచాంగం",
            body: "చైనీస్ న్యూ ఇయర్ శీతాకాల అయనాంతం (డిసెంబర్ 21) తర్వాత వచ్చే రెండవ అమావాస్య రోజున (సాధారణంగా జనవరి చివర నుండి ఫిబ్రవరి మధ్యలో) వస్తుంది — ఇది అమాంత వైదిక పంచాంగంలో చాలాసార్లు మాఘ శుక్ల పాడ్యమి (అప్పుడప్పుడు ఫాల్గుణం) రోజునే పడుతుంది, అంటే ఉగాదికి (చైత్ర శుక్ల పాడ్యమికి) సుమారు 1–2 నెలల ముందు. ఆశ్చర్యకరంగా, ఈ రెండు క్యాలెండర్లూ ఒకే ఖగోళ సిద్ధాంతాలను పంచుకుంటాయి: (1) అమావాస్య నుండి మొదలయ్యే మాసాలు మరియు సూర్య సంక్రమణ జరగని నెలలో అధిక మాసం (Adhika Maasam / Rùnyuè) చేర్చడం (19 ఏళ్లలో ~7 సార్లు); (2) గురు–శని గ్రహ చక్రంపై ఆధారపడిన 60 ఏళ్ల కాలచక్రం (60 సంవత్సరాలు / 60 Ganzhi); (3) గురుడి ~12 ఏళ్ల కక్ష్యకు అనుగుణంగా 12 రాశుల / రాశి జంతువుల విభజన; మరియు (4) చంద్ర మార్గాన్ని నక్షత్ర మండలాలుగా విభజించడం (27 నక్షత్రాలు / 28 Xiù)."
        },
        {
            id: "solstice_precession",
            badge: "అయనాంశ & భ్రమణ విచలనం",
            title: "మకర సంక్రాంతి అయనాంతం కంటే ~24 రోజులు ఎందుకు ఆలస్యంగా వస్తుంది?",
            body: "వాస్తవ శీతాకాల అయనాంతం (270° సాయన/tropical) ఎప్పుడూ డిసెంబర్ 21–22న వస్తుంది — చైనీస్ క్యాలెండర్ దీనిని Dōngzhìగా (సాయన Zhōngqì ద్వారా) ఉపయోగిస్తుంది. కానీ వైదిక రాశులు నిరయన (నక్షత్ర ఆధారిత) విధానంలో ఉండటంతో, భూమి అక్ష విచలనం (ప్రతి ~71.6 ఏళ్లకు ~1°) కారణంగా క్రీ.శ. ~285లో ఒకే రోజు వచ్చిన మకర సంక్రాంతి నేడు జనవరి 14–15కి జరిగింది — ఇదే లాహిరి అయనాంశ (~24.2°) తేడా."
        },
        {
            id: "nakshatra_27_28",
            badge: "ఖగోళ గణితం",
            title: "28 నక్షత్రాలకు బదులుగా 27 నక్షత్రాలను ఎందుకు ఉపయోగిస్తారు?",
            body: "ప్రాచీన వైదిక గ్రంథాలలో ఉత్తరాషాఢ మరియు శ్రవణం మధ్య అభిజిత్ నక్షత్రంతో (Vega నక్షత్రం) కలిపి 28 నక్షత్రాలను లెక్కించారు. కానీ సిద్ధాంత జ్యోతిష్యంలో 360° వృత్తాన్ని 27 సమాన భాగాలుగా విభజిస్తే ప్రతి నక్షత్రానికి 13°20' (4 పాదాలు × 3°20') వస్తుంది, మరియు 12 రాశులతో ఖచ్చితంగా సరిపోతుంది (27 × 4 = 108 = 12 × 9 పాదాలు). అలాగే చంద్రుని నక్షత్ర కక్ష్యా కాలం (27.32 రోజులు) కూడా 27కే దగ్గరగా ఉంటుంది. అభిజిత్ ముహూర్తం వంటి ప్రత్యేక సందర్భాలలో అభిజిత్ నక్షత్రాన్ని ఇప్పటికీ గౌరవిస్తారు."
        },
        {
            id: "gregorian_leap_years",
            badge: "సౌర ఖచ్చితత్వం",
            title: "గ్రెగోరియన్ క్యాలెండర్‌లో లీప్ ఇయర్స్ ఎందుకు ఉంటాయి?",
            body: "చంద్రుని అనుసరించే చాంద్రమాన క్యాలెండర్లకు భిన్నంగా, గ్రెగోరియన్ క్యాలెండర్ పూర్తిగా సౌర క్యాలెండర్ — అయనాంతాలు మరియు విషువత్తులు మారకుండా ఉంచడమే దీని ప్రధాన లక్ష్యం. భూమి సూర్యుని చుట్టూ ఒక సాయన సంవత్సరం (tropical year) పూర్తి చేయడానికి 365.2422 రోజులు పడుతుంది. అందుకే 365 రోజుల సంవత్సరంలో శీతాకాల అయనాంతం ప్రతి ఏటా ~6 గంటలు ఆలస్యంగా వస్తుంది (డిసెంబర్ 21 ఉ.9 → మ.3 → రా.9 → డిసెంబర్ 22 ఉ.3). ప్రతి 4 ఏళ్లకు ఫిబ్రవరి 29 చేర్చడం వల్ల 24 గంటలు వెనక్కి సర్దుబాటు అవుతుంది. అలాగే 365.25 కంటే 365.2422 కొంచెం తక్కువ (~11 ని./ఏడాది) కాబట్టి, 400తో భాగించబడని శతాబ్దపు సంవత్సరాలు (1700, 1800, 1900) లీప్ ఇయర్స్ కావు. దీంతో శీతాకాల అయనాంతం డిసెంబర్ 21–22 (అరుదుగా 20 లేదా 23) వద్దే నిలకడగా ఉంటుంది."
        },
        {
            id: "leap_year_adhika_comparison",
            badge: "లీప్ ఇయర్స్ vs అధిక మాసం",
            title: "గ్రెగోరియన్ లీప్ రోజు vs వైదిక అధిక మాసం",
            body: "రెండు క్యాలెండర్లూ ఒకే ఖగోళ తేడాను సరిచేస్తాయి — పూర్తి రోజులు లేదా చాంద్రమాసాలు సౌర సంవత్సరంలో సరిగ్గా విభజించబడవు. గ్రెగోరియన్ క్యాలెండర్ స్థిర గణిత నియమంతో ప్రతి ~4 ఏళ్లకు ఒక అదనపు రోజు (ఫిబ్రవరి 29) చేరుస్తుంది. వైదిక పంచాంగం మాత్రం ప్రత్యక్ష ఖగోళ గణన ద్వారా, ఒక చాంద్రమాసంలో (అమావాస్య నుండి అమావాస్య వరకు) ఏ సూర్య సంక్రమణ (సూర్యుడు కొత్త రాశిలోకి ప్రవేశించడం) జరగనప్పుడు పూర్తి అధిక మాసాన్ని చేరుస్తుంది. అరుదుగా ఒకే చాంద్రమాసంలో రెండు సంక్రమణలు వచ్చినప్పుడు ఒక మాసం తగ్గుతుంది (క్షయ మాసం)."
        },
        {
            id: "calendar_comparison",
            badge: "తులనాత్మక పట్టిక",
            title: "ప్రముఖ క్యాలెండర్లు ఆకాశాన్ని ఎలా కొలుస్తాయి?",
            body: "విభిన్న క్యాలెండర్ విధానాలు వేర్వేరు ఖగోళ చక్రాలను ఆధారంగా చేసుకుంటాయి — భూమి వంపు (ఋతువులు), చంద్రుని కళలు, లేదా స్థిర నక్షత్రాలు:"
        },
        {
            id: "spin_orbit_directions",
            badge: "సౌర వ్యవస్థ గమనం",
            title: "గ్రహాలు ఏ దిశలో తిరుగుతాయి?",
            body: "సౌర వ్యవస్థ ఉత్తర ధ్రువం పై నుండి చూస్తే భూమి మరియు ఐదు నవగ్రహ గ్రహాలు (బుధుడు, శుక్రుడు, కుజుడు, గురుడు, శని) సూర్యుని చుట్టూ అపసవ్య దిశలో (CCW) తిరుగుతాయి; చంద్రుడు కూడా భూమి చుట్టూ అపసవ్య దిశలోనే తిరుగుతాడు. ఇవన్నీ దాదాపుగా తమ అక్షాలపై కూడా అపసవ్య దిశలోనే భ్రమిస్తాయి — ఇది సౌర వ్యవస్థ ఏర్పడినప్పటి వాయు మేఘం తిరిగిన దిశ వారసత్వం. ఇందులో ప్రత్యేక మినహాయింపు శుక్రుడు (సవ్య దిశ / CW, 177.4° వంపు)."
        },
        {
            id: "moon_motion_phases",
            badge: "చంద్ర కళలు & తిథులు",
            title: "చంద్రుని గమనం, టైడల్ లాకింగ్ & కళలు ఎందుకు ఏర్పడతాయి?",
            body: "చంద్రునికి స్వయం ప్రకాశం లేదు — భూమి చుట్టూ అపసవ్య దిశలో తిరుగుతున్నప్పుడు దానిపై సూర్యకాంతి పడే సగ భాగాన్ని మనం వేర్వేరు కోణాలలో చూడటం వల్లే కళలు ఏర్పడతాయి. ఆంగ్ల సంకేతాలలో: New Moon (NM, 0°) → Waxing Crescent (WC) → First Quarter (FQ, 90°) → Waxing Gibbous (WG) → Full Moon (FM, 180°) → Waning Gibbous (NG) → Third/Last Quarter (TQ/LQ, 270°) → Waning Crescent (NC). వైదిక జ్యోతిష్యంలో ఇదే సూర్య–చంద్ర కోణాన్ని 12° చొప్పున 30 తిథులుగా విభజిస్తారు (360° ÷ 30): శుక్ల పక్షం (0° → 180°, పూర్ణిమతో ముగుస్తుంది) 15 తిథులు, కృష్ణ పక్షం (180° → 360°, అమావాస్యతో ముగుస్తుంది) 15 తిథులు. టైడల్ లాకింగ్ వల్ల చంద్రుడు ఒకసారి తన చుట్టూ తిరగడానికి మరియు భూమిని చుట్టడానికి (~27.32 రోజుల నక్షత్ర మాసం) ఒకే సమయం పడుతుంది — అందుకే ఒకే వైపు కనిపిస్తుంది. కానీ భూమి ~26.9° ముందుకు కదలడంతో మళ్లీ అమావాస్యకు చేరడానికి ~2.2 రోజులు అదనంగా పట్టి సంయుత/తిథి మాసం 29.53 రోజులు అవుతుంది."
        },
        {
            id: "moon_path_changes",
            badge: "18.6 ఏళ్ల చంద్ర చక్రం",
            title: "చంద్రుని మార్గం రోజూ, నెలా, ఏడాది ఎలా మారుతుంది?",
            body: "(1) రోజువారీ మార్పు: చంద్రుడు భూమి భ్రమణ దిశలోనే రోజుకు ~13.2° తూర్పుకు కదులుతాడు; అందుకే చంద్రోదయం సగటున ప్రతిరోజూ ~50 ని. (అక్షాంశాన్ని బట్టి ~30–70 ని.) ఆలస్యమవుతుంది. (2) నెలవారీ మార్పు: భూమి 23.4° వంపు + చంద్ర కక్ష్య 5.1° వంపు వల్ల ప్రతి 27.3 రోజుల్లో చంద్రుడు ఆకాశంలో ఎత్తు నుండి తక్కువకు మారుతాడు. (3) ఋతువుల మార్పు: ఉత్తరార్ధగోళంలో చలికాల పూర్ణిమ చాలా ఎత్తుగా, ఎండాకాల పూర్ణిమ తక్కువ ఎత్తులో ప్రయాణిస్తుంది. (4) 18.6 ఏళ్ల చంద్ర స్థిర చక్రం: సూర్యుని గురుత్వాకర్షణ వల్ల రాహు–కేతు పాతాలు ప్రతి 18.61 ఏళ్లకు వెనక్కి తిరిగి, చంద్రుని గరిష్ఠ కోణాన్ని ±18.3° (Minor Standstill) నుండి ±28.5° (Major Standstill, 2024–2025) మధ్య మారుస్తాయి."
        }
    ]
};

const MAASAM_NAKSHATRA_ORIGINS = [
    { en: "Chitra", te: "చిత్త" },
    { en: "Vishakha", te: "విశాఖ" },
    { en: "Jyeshtha", te: "జ్యేష్ఠ" },
    { en: "Purva / Uttara Ashadha", te: "పూర్వ / ఉత్తరాషాఢ" },
    { en: "Shravana", te: "శ్రవణం" },
    { en: "Purva / Uttara Bhadrapada", te: "పూర్వ / ఉత్తరాభాద్ర" },
    { en: "Ashwini", te: "అశ్విని" },
    { en: "Krittika", te: "కృత్తిక" },
    { en: "Mrigashira", te: "మృగశిర" },
    { en: "Pushyami", te: "పుష్యమి" },
    { en: "Magha", te: "మఖ" },
    { en: "Purva / Uttara Phalguni", te: "పూర్వ / ఉత్తర ఫల్గుణి" }
];

const SHUKLA_TE = ["శుక్ల పాడ్యమి", "శుక్ల విదియ", "శుక్ల తదియ", "శుక్ల చవితి", "శుక్ల పంచమి", "శుక్ల షష్ఠి", "శుక్ల సప్తమి", "శుక్ల అష్టమి", "శుక్ల నవమి", "శుక్ల దశమి", "శుక్ల ఏకాదశి", "శుక్ల ద్వాదశి", "శుక్ల త్రయోదశి", "శుక్ల చతుర్దశి", "పూర్ణిమ"];
const SHUKLA_EN = ["Shukla Padyami", "Shukla Vidiya", "Shukla Tadiya", "Shukla Chavithi", "Shukla Panchami", "Shukla Shashthi", "Shukla Saptami", "Shukla Ashtami", "Shukla Navami", "Shukla Dashami", "Shukla Ekadashi", "Shukla Dwadashi", "Shukla Trayodashi", "Shukla Chaturdashi", "Pournami"];

const KRISHNA_TE = ["కృష్ణ పాడ్యమి", "కృష్ణ విదియ", "కృష్ణ తదియ", "కృష్ణ చవితి", "కృష్ణ పంచమి", "కృష్ణ షష్ఠి", "కృష్ణ సప్తమి", "కృష్ణ అష్టమి", "కృష్ణ నవమి", "కృష్ణ దశమి", "కృష్ణ ఏకాదశి", "కృష్ణ ద్వాదశి", "కృష్ణ త్రయోదశి", "కృష్ణ చతుర్దశి", "అమావాస్య"];
const KRISHNA_EN = ["Krishna Padyami", "Krishna Vidiya", "Krishna Tadiya", "Krishna Chavithi", "Krishna Panchami", "Krishna Shashthi", "Krishna Saptami", "Krishna Ashtami", "Krishna Navami", "Krishna Dashami", "Krishna Ekadashi", "Krishna Dwadashi", "Krishna Trayodashi", "Krishna Chaturdashi", "Amavasya"];

const NAKSHATRAS_TE = ["అశ్విని", "భరణి", "కృత్తిక", "రోహిణి", "మృగశిర", "ఆరుద్ర", "పునర్వసు", "పుష్యమి", "ఆశ్లేష", "మఖ", "పూర్వ ఫల్గుణి", "ఉత్తర ఫల్గుణి", "హస్త", "చిత్త", "స్వాతి", "విశాఖ", "అనూరాధ", "జ్యేష్ఠ", "మూల", "పూర్వాషాఢ", "ఉత్తరాషాఢ", "శ్రవణం", "ధనిష్ఠ", "శతభిషం", "పూర్వాభాద్ర", "ఉత్తరాభాద్ర", "రేవతి"];
const NAKSHATRAS_EN = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Arudra", "Punarvasu", "Pushyami", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purvashadha", "Uttarashadha", "Shravana", "Dhanista", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];

const RASIS_TE = ["మేష", "వృషభ", "మిథున", "కర్కాటక", "సింహ", "కన్య", "తుల", "వృశ్చిక", "ధనుస్సు", "మకర", "కుంభ", "మీనం"];
const RASIS_EN = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

const VARAMS_TE = ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"];
const VARAMS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const SAMVATHSARAMS_TE = [
    "ప్రభవ", "విభవ", "శుక్ల", "ప్రమోదూత", "ప్రజోత్పత్తి", "అంగీరస", "శ్రీముఖ", "భావ", "యువ", "ధాత",
    "ఈశ్వర", "బహుధాన్య", "ప్రమాది", "విక్రమ", "వృష", "చిత్రభాను", "స్వభాను", "తారణ", "పార్థివ", "వ్యయ",
    "సర్వజిత్తు", "సర్వధారి", "విరోధి", "వికృతి", "ఖర", "నందన", "విజయ", "జయ", "మన్మధ", "దుర్ముఖి",
    "హేవిలంబి", "విళంబి", "వికారి", "శార్వరి", "ప్లవ", "శుభకృతు", "శోభకృతు", "క్రోధి", "విశ్వావసు", "పరాభవ",
    "ప్లవంగ", "కీలక", "సౌమ్య", "సాధారణ", "విరోధికృతు", "పరీధావి", "ప్రమాదీచ", "ఆనంద", "రాక్షస", "నల",
    "పింగళ", "కాళయుక్తి", "సిద్ధార్థి", "రౌద్రి", "దుర్మతి", "దుందుభి", "రుధిరోద్గారి", "రక్తాక్షి", "క్రోధన", "అక్షయ"
];
// Romanized Samvatsarams for English
const SAMVATHSARAMS_EN = [
    "Prabhava", "Vibhava", "Shukla", "Pramoduta", "Prajotpatti", "Angirasa", "Srimukha", "Bhava", "Yuva", "Dhata",
    "Ishvara", "Bahudhanya", "Pramadi", "Vikrama", "Vrisha", "Chitrabhanu", "Svabhanu", "Tarana", "Parthiva", "Vyaya",
    "Sarvajitu", "Sarvadhari", "Virodhi", "Vikriti", "Khara", "Nandana", "Vijaya", "Jaya", "Manmatha", "Durmukhi",
    "Hevilambi", "Vilambi", "Vikari", "Sharvari", "Plava", "Shubhakrutu", "Shobhakrutu", "Krodhi", "Vishvavasu", "Parabhava",
    "Plavanga", "Kilaka", "Saumya", "Sadharana", "Virodhikrutu", "Paridhavi", "Pramadicha", "Ananda", "Rakshasa", "Nala",
    "Pingala", "Kalayukti", "Siddharthi", "Raudri", "Durmati", "Dundubhi", "Rudhirodgari", "Raktakshi", "Krodhana", "Akshaya"
];

const YOGAS_TE = ["విష్కుంభం", "ప్రీతి", "ఆయుష్మాన్", "సౌభాగ్యం", "శోభనం", "అతిగండం", "సుకర్మ", "ధృతి", "శూలం", "గండం", "వృద్ధి", "ధ్రువం", "వ్యాఘాతం", "హర్షణం", "వజ్రం", "సిద్ధి", "వ్యతీపాతం", "వరీయాన్", "పరిఘం", "శివం", "సిద్ధం", "సాధ్యం", "శుభం", "శుక్లం", "బ్రహ్మం", "ఐంద్రం", "వైధృతి"];
const YOGAS_EN = ["Vishkumbha", "Priti", "Ayushman", "Saubhagya", "Sobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyan", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"];

const KARANAS_TE = ["బవ", "బాలవ", "కౌలవ", "తైతుల", "గరజ", "వణిజ", "విష్టి", "శకుని", "చతుష్పాద", "నాగవ", "కింస్తుఘ్నం"];
const KARANAS_EN = ["Bava", "Balava", "Kaulava", "Taitula", "Garaja", "Vanija", "Vishti", "Shakuni", "Chatushpada", "Nagava", "Kimstughna"];

const SPEED_UNIT_VALUES = {
    yr: 365,
    mo: 30,
    day: 1,
    hr: 1 / 24,
    min: 1 / 1440,
    sec: 1 / 86400
};

const MAASAMS_TE = ["చైత్రము", "వైశాఖము", "జ్యేష్ఠము", "ఆషాఢము", "శ్రావణము", "భాద్రపదము", "ఆశ్వయుజము", "కార్తీకము", "మార్గశిరము", "పుష్యము", "మాఘము", "ఫాల్గుణము"];
const MAASAMS_EN = ["Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Ashwayuja", "Karthika", "Margashira", "Pushya", "Magha", "Phalguna"];

// --- NASA/ISRO CONSTELLATION DATA ---
// Coordinates are roughly normalized for display within segments.
// --- NASA/ISRO CONSTELLATION DATA ---
// Precise stylized star patterns. Normalized coordinates [x, y] where [0.5, 0.5] is center.
// Shapes reflect the official Yogatara (identifying stars) and traditional stick figures.

const RASHI_CONSTELLATIONS = {
    "Aries": { points: [[0.8, 0.7], [0.5, 0.6], [0.3, 0.5], [0.35, 0.3], [0.6, 0.2]], yogataras: [0, 1] }, // Hamal, Sheratan + neck
    "Taurus": { points: [[0.2, 0.8], [0.5, 0.5], [0.8, 0.8], [0.5, 0.5], [0.5, 0.2], [0.1, 0.1], [0.5, 0.2], [0.9, 0.1]], yogataras: [1] }, // The "V" and Horns
    "Gemini": { points: [[0.2, 0.8], [0.2, 0.2], [0.4, 0.2], [0.4, 0.8], [0.2, 0.6], [0.4, 0.6], [0.8, 0.8], [0.8, 0.2], [0.6, 0.2], [0.6, 0.8], [0.8, 0.6], [0.6, 0.6]], yogataras: [0, 6] }, // Two stick men
    "Cancer": { points: [[0.5, 0.5], [0.3, 0.3], [0.7, 0.3], [0.5, 0.8]], yogataras: [0] }, // Inverted Y
    "Leo": { points: [[0.8, 0.1], [0.5, 0.1], [0.2, 0.3], [0.2, 0.7], [0.4, 0.9], [0.7, 0.8], [0.8, 0.5], [0.5, 0.1]], yogataras: [0] }, // Full Lion outline
    "Virgo": { points: [[0.5, 0.9], [0.5, 0.5], [0.2, 0.3], [0.5, 0.5], [0.8, 0.3], [0.5, 0.5], [0.5, 0.1]], yogataras: [1] }, // Stick figure with Spica
    "Libra": { points: [[0.5, 0.8], [0.1, 0.4], [0.5, 0.1], [0.9, 0.4], [0.5, 0.8], [0.1, 0.4], [0.9, 0.4]], yogataras: [0, 3] }, // Diamond Scales
    "Scorpio": { points: [[0.9, 0.8], [0.7, 0.7], [0.5, 0.6], [0.3, 0.5], [0.2, 0.3], [0.4, 0.1], [0.6, 0.2], [0.5, 0.6]], yogataras: [2] }, // Full Hook/Scorpion
    "Sagittarius": { points: [[0.2, 0.2], [0.8, 0.2], [0.8, 0.8], [0.2, 0.8], [0.2, 0.2], [0.1, 0.5], [0.2, 0.2], [0.8, 0.2], [0.9, 0.5]], yogataras: [1, 2] }, // Teapot with Handle/Spout
    "Capricorn": { points: [[0.1, 0.8], [0.9, 0.8], [0.5, 0.2], [0.1, 0.8]], yogataras: [2] }, // Sea-Goat triangle
    "Aquarius": { points: [[0.1, 0.6], [0.4, 0.5], [0.7, 0.6], [0.4, 0.4], [0.3, 0.1], [0.5, 0.1]], yogataras: [1] }, // Water flow
    "Pisces": { points: [[0.1, 0.1], [0.4, 0.4], [0.5, 0.5], [0.6, 0.6], [0.9, 0.9], [0.3, 0.7], [0.1, 0.1]] } // Resonant fishes
};

// All 27 Nakshatras with recognizable astronomical asterism shapes & explicit edge pairs
// Coordinates are normalized [x, y] in [0, 1] where [0.5, 0.5] is the center.
const NAKSHATRA_CONSTELLATIONS = {
    // 1. Ashwini — Horse's head arc in Aries (Hamal, Sheratan, Mesarthim)
    "Ashwini": {
        label: "Aries (β/γ Ari)",
        points: [[0.18, 0.48], [0.44, 0.62], [0.68, 0.58], [0.84, 0.34]],
        edges: [[0, 1], [1, 2], [2, 3]],
        yogataras: [1]
    },
    // 2. Bharani — Musca Borealis triangle (35, 39, 41 Ari)
    "Bharani": {
        label: "41 Arietis",
        points: [[0.25, 0.30], [0.50, 0.80], [0.76, 0.35]],
        edges: [[0, 1], [1, 2], [2, 0]],
        yogataras: [1]
    },
    // 3. Krittika — Pleiades (7 Sisters) / Flame-razor
    "Krittika": {
        label: "Flame · Pleiades (M45)",
        points: [
            [0.20, 0.42], [0.36, 0.54], [0.50, 0.60],
            [0.64, 0.72], [0.80, 0.56], [0.76, 0.34], [0.56, 0.36],
            [0.44, 0.76]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 2], [2, 7]],
        yogataras: [2]
    },
    // 4. Rohini — Chariot V-shape (Hyades & Aldebaran)
    "Rohini": {
        label: "Chariot · Aldebaran",
        points: [
            [0.14, 0.84], [0.32, 0.58], [0.50, 0.30], [0.68, 0.58], [0.86, 0.84]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
        yogataras: [3]
    },
    // 5. Mrigashira — Deer's head with branching antlers
    "Mrigashira": {
        label: "Deer's Head (λ Ori)",
        points: [
            [0.50, 0.20], [0.36, 0.52], [0.64, 0.52], [0.50, 0.64], // face
            [0.26, 0.86], [0.16, 0.70], [0.74, 0.86], [0.84, 0.70]  // antlers
        ],
        edges: [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [1, 5], [2, 6], [2, 7]],
        yogataras: [3]
    },
    // 6. Arudra — Teardrop / radiant diamond (Betelgeuse)
    "Arudra": {
        label: "Teardrop · Betelgeuse",
        points: [
            [0.50, 0.88], [0.30, 0.46], [0.50, 0.16], [0.70, 0.46]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]],
        yogataras: [2]
    },
    // 7. Punarvasu — Bow & arrow (Castor & Pollux)
    "Punarvasu": {
        label: "Bow · Castor & Pollux",
        points: [
            [0.26, 0.84], [0.60, 0.68], [0.68, 0.50], [0.60, 0.32], [0.26, 0.16], // bow arc
            [0.18, 0.50], [0.86, 0.50]                                            // arrow
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 4], [5, 6]],
        yogataras: [0, 4]
    },
    // 8. Pushyami — Lotus blossom (δ Cnc)
    "Pushyami": {
        label: "Lotus · Cancer (δ Cnc)",
        points: [
            [0.50, 0.16], [0.50, 0.34], // stem
            [0.50, 0.84], [0.30, 0.68], [0.70, 0.68], // center & inner petals
            [0.16, 0.48], [0.84, 0.48]                // outer petals
        ],
        edges: [[0, 1], [1, 3], [1, 4], [3, 2], [4, 2], [1, 5], [5, 3], [1, 6], [6, 4]],
        yogataras: [1]
    },
    // 9. Ashlesha — Coiled serpent head of Hydra (ε Hyd)
    "Ashlesha": {
        label: "Hydra's Head",
        points: [
            [0.22, 0.62], [0.30, 0.80], [0.52, 0.82], [0.64, 0.64], [0.52, 0.48], [0.34, 0.46],
            [0.62, 0.34], [0.82, 0.18] // neck trailing down
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6], [6, 7]],
        yogataras: [2]
    },
    // 10. Magha — Iconic Leo Sickle / backwards question mark (Regulus)
    "Magha": {
        label: "Leo Sickle · Regulus",
        points: [
            [0.68, 0.18], [0.66, 0.44], [0.50, 0.58], [0.34, 0.68], [0.36, 0.84], [0.56, 0.88]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]],
        yogataras: [0]
    },
    // 11. Purva Phalguni — Couch / hindquarters box of Leo (Zosma / Chertan)
    "Purva Phalguni": {
        label: "Leo Hindquarters",
        points: [
            [0.24, 0.72], [0.66, 0.76], [0.76, 0.34], [0.28, 0.30]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0]],
        yogataras: [1]
    },
    // 12. Uttara Phalguni — Lion's tail triangle (Denebola / β Leo)
    "Uttara Phalguni": {
        label: "Denebola (β Leo)",
        points: [
            [0.28, 0.76], [0.28, 0.28], [0.80, 0.50]
        ],
        edges: [[0, 1], [1, 2], [2, 0]],
        yogataras: [2]
    },
    // 13. Hasta — Open Hand / 5-finger palm (associated with Corvus)
    "Hasta": {
        label: "Open Hand (Corvus)",
        points: [
            [0.36, 0.16], [0.62, 0.16],               // wrist
            [0.28, 0.44], [0.68, 0.46],               // palm sides
            [0.14, 0.56],                             // thumb tip
            [0.28, 0.80],                             // index finger
            [0.44, 0.88],                             // middle finger
            [0.58, 0.82],                             // ring finger
            [0.74, 0.70]                              // pinky finger
        ],
        edges: [
            [0, 1], [1, 3], [3, 2], [2, 0],           // palm
            [2, 4], [2, 5], [2, 6], [3, 6], [3, 7], [3, 8] // 5 splayed fingers
        ],
        yogataras: [3]
    },
    // 14. Chitra — Bright jewel Spica in Virgo (α Vir)
    "Chitra": {
        label: "Spica (α Vir)",
        points: [
            [0.50, 0.50], [0.24, 0.76], [0.76, 0.72], [0.50, 0.16], [0.50, 0.86]
        ],
        edges: [[1, 0], [2, 0], [3, 0], [4, 0]],
        yogataras: [0]
    },
    // 15. Swati — Boötes kite with Arcturus at the base (α Boo)
    "Swati": {
        label: "Boötes · Arcturus",
        points: [
            [0.50, 0.16], [0.30, 0.44], [0.72, 0.46],
            [0.24, 0.70], [0.50, 0.88], [0.74, 0.72]
        ],
        edges: [[0, 1], [0, 2], [1, 3], [3, 4], [4, 5], [5, 2], [1, 2]],
        yogataras: [0]
    },
    // 16. Vishakha — Triumphal archway / torana (Libra)
    "Vishakha": {
        label: "Archway · Libra",
        points: [
            [0.20, 0.16], [0.22, 0.62], [0.50, 0.84], [0.78, 0.62], [0.80, 0.16]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]],
        yogataras: [1, 3]
    },
    // 17. Anuradha — Scorpius three-prong crown / lotus arc (β/δ/π Sco)
    "Anuradha": {
        label: "Scorpius Crown",
        points: [
            [0.34, 0.80], [0.52, 0.58], [0.46, 0.34], [0.28, 0.18], // curved brow
            [0.76, 0.52]                                             // stem toward Antares
        ],
        edges: [[0, 1], [1, 2], [2, 3], [1, 4]],
        yogataras: [1]
    },
    // 18. Jyeshtha — Antares heart flanked by σ/τ Sco (α Sco)
    "Jyeshtha": {
        label: "Antares (α Sco)",
        points: [
            [0.26, 0.72], [0.50, 0.54], [0.72, 0.34], [0.84, 0.18]
        ],
        edges: [[0, 1], [1, 2], [2, 3]],
        yogataras: [1]
    },
    // 19. Mula — Scorpius tail hook & stinger (λ/υ Sco · Shaula)
    "Mula": {
        label: "Scorpius Sting",
        points: [
            [0.22, 0.84], [0.28, 0.56], [0.40, 0.32], [0.60, 0.24], [0.78, 0.34], [0.82, 0.54], [0.68, 0.58]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
        yogataras: [5]
    },
    // 20. Purvashadha — Sagittarius Teapot bow & spout (δ/ε Sgr)
    "Purvashadha": {
        label: "Sagittarius Spout",
        points: [
            [0.22, 0.32], [0.56, 0.20], [0.54, 0.62], [0.78, 0.80], [0.84, 0.50]
        ],
        edges: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 2]],
        yogataras: [2]
    },
    // 21. Uttarashadha — Sagittarius Teapot lid & handle (σ/ζ Sgr · Nunki)
    "Uttarashadha": {
        label: "Sagittarius Lid",
        points: [
            [0.26, 0.68], [0.54, 0.82], [0.78, 0.64], [0.74, 0.28], [0.30, 0.26]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2]],
        yogataras: [2]
    },
    // 22. Shravana — Aquila flying eagle / 3-star Altair line
    "Shravana": {
        label: "Aquila · Altair",
        points: [
            [0.34, 0.72], [0.50, 0.58], [0.66, 0.44], // Tarazed, Altair, Alshain
            [0.18, 0.42], [0.82, 0.70],               // wings
            [0.44, 0.18]                              // tail
        ],
        edges: [[0, 1], [1, 2], [0, 3], [2, 4], [1, 5]],
        yogataras: [1]
    },
    // 23. Dhanista — Hourglass drum (Damaru / Delphinus)
    "Dhanista": {
        label: "Drum (Delphinus)",
        points: [
            [0.26, 0.80], [0.74, 0.80], [0.50, 0.50], [0.26, 0.20], [0.74, 0.20]
        ],
        edges: [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 4]],
        yogataras: [2]
    },
    // 24. Shatabhisha — Circular ring of Aquarius (λ Aqr)
    "Shatabhisha": {
        label: "Aquarius Ring",
        points: [
            [0.50, 0.86], [0.76, 0.76], [0.86, 0.50], [0.76, 0.24],
            [0.50, 0.14], [0.24, 0.24], [0.14, 0.50], [0.24, 0.76]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]],
        yogataras: [0]
    },
    // 25. Purva Bhadrapada — West side of Great Square of Pegasus
    "Purva Bhadrapada": {
        label: "Pegasus (West)",
        points: [
            [0.32, 0.80], [0.68, 0.80], [0.68, 0.24], [0.32, 0.24]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0]],
        yogataras: [3]
    },
    // 26. Uttara Bhadrapada — East side of Great Square + Andromeda link
    "Uttara Bhadrapada": {
        label: "Pegasus · Algenib",
        points: [
            [0.24, 0.78], [0.64, 0.78], [0.64, 0.22], [0.24, 0.22], [0.86, 0.88]
        ],
        edges: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 4]],
        yogataras: [2]
    },
    // 27. Revati — Clear swimming fish silhouette (ζ Psc)
    "Revati": {
        label: "Fish · Pisces (ζ Psc)",
        points: [
            [0.14, 0.72], [0.14, 0.28], [0.34, 0.50], // tail fin
            [0.58, 0.72], [0.84, 0.50], [0.58, 0.28]  // fish body & head
        ],
        edges: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]],
        yogataras: [4]
    }
};

// --- HELPERS ---
const toJD = ms => ms / 86400000 + 2440587.5;
const fromJD = jd => new Date((jd - 2440587.5) * 86400000);
const formatJDForInput = jd => fromJD(jd).toISOString().split('T')[0];
const norm = d => ((d % 360) + 360) % 360;

const formatInTz = (jd, timezone, full = false, refJD = null) => {
    // jd to UTC Date
    const d = new Date((jd - 2440587.5) * 86400000);

    const options = {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    };

    if (full) {
        options.weekday = 'short';
        options.day = '2-digit';
        options.month = 'short';
        options.year = 'numeric';
    }

    try {
        const formatter = new Intl.DateTimeFormat('en-US', options);
        let str = formatter.format(d);

        let suffix = "";
        if (refJD) {
            const simDate = new Date((refJD - 2440587.5) * 86400000);
            const dStr = d.toLocaleDateString('en-US', { timeZone: timezone });
            const refStr = simDate.toLocaleDateString('en-US', { timeZone: timezone });
            if (dStr !== refStr && jd > refJD) {
                suffix = " (+1)";
            }
        }

        if (full) {
            // Get timezone name/abbreviation
            const tzName = new Intl.DateTimeFormat('en-US', {
                timeZone: timezone,
                timeZoneName: 'short'
            }).formatToParts(d).find(p => p.type === 'timeZoneName')?.value || timezone;
            return `${str} (${tzName})${suffix}`;
        }
        return str + suffix;
    } catch (e) {
        console.error("Formatting error for TZ:", timezone, e);
        return d.toUTCString();
    }
};

const getEstimateTz = (lon) => {
    // Legacy helper - no longer used as primary, but kept for fallback
    if (lon > 68 && lon < 98) return "Asia/Kolkata";
    return "UTC";
};

// Returns the UTC Julian Day corresponding to 00:00:00 local time for the observer's date containing `jd`
const getLocalMidnightJD = (jd, timezone) => {
    try {
        const refDate = fromJD(jd);
        const ymdParts = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            year: 'numeric',
            month: 'numeric',
            day: 'numeric'
        }).formatToParts(refDate);
        const getNum = (parts, type) => parseInt(parts.find(p => p.type === type)?.value || '0', 10);
        const y = getNum(ymdParts, 'year');
        const m = getNum(ymdParts, 'month');
        const d = getNum(ymdParts, 'day');

        const wallUtc = new Date(Date.UTC(y, m - 1, d, 0, 0, 0));
        const tzParts = new Intl.DateTimeFormat('en-US', {
            timeZone: timezone,
            year: 'numeric', month: 'numeric', day: 'numeric',
            hour: 'numeric', minute: 'numeric', second: 'numeric',
            hour12: false
        }).formatToParts(wallUtc);
        const hr = getNum(tzParts, 'hour') % 24;
        const apparentLocal = Date.UTC(
            getNum(tzParts, 'year'),
            getNum(tzParts, 'month') - 1,
            getNum(tzParts, 'day'),
            hr,
            getNum(tzParts, 'minute'),
            getNum(tzParts, 'second')
        );
        const offsetMs = apparentLocal - wallUtc.getTime();
        return toJD(wallUtc.getTime() - offsetMs);
    } catch {
        return Math.floor(jd + 0.5) - 0.5;
    }
};

const findNM = (jd, direction) => {
    let currentJD = jd + (direction * 0.5); // Jump out of current basin
    for (let i = 0; i < 12; i++) {
        const s = swe.calc_ut(currentJD, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL)[0];
        const m = swe.calc_ut(currentJD, swe.SE_MOON, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL)[0];

        if (i === 0) {
            let elong = (m - s + 360) % 360;
            if (direction < 0) currentJD -= elong / 12.19;
            else currentJD += (360 - elong) / 12.19;
        } else {
            let diff = m - s;
            while (diff < -180) diff += 360;
            while (diff > 180) diff -= 360;
            currentJD -= diff / 12.19;
        }
    }
    return currentJD;
};

// Singleton instance
const swe = new SwissEph();

/**
 * Robust Newton-Raphson solver for astronomical events (Tithi/Nakshatra transitions).
 * Uses real-time derivative (speed) for maximum accuracy.
 */
const findTransitJD = (jd, target, type) => {
    let currentJD = jd;
    const getVal = (j) => {
        const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
        const s = swe.calc_ut(j, swe.SE_SUN, flags)[0];
        const m = swe.calc_ut(j, swe.SE_MOON, flags)[0];
        if (type === 'TITHI' || type === 'KARANA') return norm(m - s);
        if (type === 'YOGA') return norm(s + m);
        return norm(m); // Default: NAK (Moon Longitude)
    };

    for (let i = 0; i < 10; i++) {
        const val = getVal(currentJD);
        let diff = target - val;
        while (diff < -180) diff += 360;
        while (diff > 180) diff -= 360;

        if (Math.abs(diff) < 1e-8) break; // ~1ms precision

        // Calculate instant speed (derivative)
        const delta = 0.0001;
        const v2 = getVal(currentJD + delta);
        let speed = (v2 - val);
        while (speed < -180) speed += 360;
        while (speed > 180) speed -= 360;
        speed /= delta;

        // Newton-Raphson step
        currentJD += diff / speed;
    }
    return currentJD;
};

/**
 * Robustly finds the Lunar New Year (Ugadi) for a given Gregorian year.
 * Ugadi is the start of Chaitra (Nija or Adhika).
 */
const findUgadiJD = (year) => {
    // 1. Find Mesha Sankranti (Sun = 0° Sidereal)
    // Starting anchor around April 14
    let msJD = swe.julday(year, 4, 14, 0);
    for (let i = 0; i < 10; i++) {
        const sunPos = swe.calc_ut(msJD, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL);
        const sun = norm(sunPos[0]);
        const diff = sun > 180 ? sun - 360 : sun;
        msJD -= diff / 0.9856;
    }

    // 2. The New Moon preceding Mesha Sankranti starts the Nija Chaitra moon cycle.
    const nmNija = findNM(msJD, -1);

    // 3. Check if the month before Nija Chaitra was Adhika Chaitra.
    // A month is Adhika if no zodiac boundary (Sankranti) is crossed within it.
    const nmPrev = findNM(nmNija - 1, -1);
    const s0 = swe.calc_ut(nmPrev, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL)[0];
    const s1 = swe.calc_ut(nmNija, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL)[0];
    const r0 = Math.floor(norm(s0) / 30);
    const r1 = Math.floor(norm(s1) / 30);

    // If Sun stayed in the same Rasi (Index 11 / Meena) throughout, then nmPrev was Adhika Chaitra.
    return (r0 === r1) ? nmPrev : nmNija;
};

/**
 * Constellation Renders a group of stars and connecting lines
 */
function Constellation({ points, edges, label, active, scale = 40, yogataras = [] }) {
    const toVec = (p) => [0, p[1] * scale - scale / 2, (p[0] - 0.5) * scale];

    const linePositions = React.useMemo(() => {
        if (edges && edges.length > 0) {
            return new Float32Array(
                edges.flatMap(([a, b]) => [...toVec(points[a]), ...toVec(points[b])])
            );
        }
        const pairs = [];
        for (let i = 0; i < points.length - 1; i++) {
            pairs.push(...toVec(points[i]), ...toVec(points[i + 1]));
        }
        return new Float32Array(pairs);
    }, [points, edges, scale]);

    return (
        <group>
            {/* Stars (fast emissive spheres + soft halo on Yogataras, no heavy pointLights) */}
            {points.map((p, i) => {
                const isYogatara = yogataras.includes(i) || points.length === 1;
                const pos = toVec(p);
                const r = isYogatara ? 1.35 : 0.65;

                return (
                    <group key={i} position={pos}>
                        <mesh>
                            <sphereGeometry args={[r, 12, 12]} />
                            <meshBasicMaterial
                                color={isYogatara ? (active ? "#fef08a" : "#ffffff") : (active ? "#bae6fd" : "#cbd5e1")}
                                transparent
                                opacity={active ? 1 : (isYogatara ? 0.9 : 0.55)}
                            />
                        </mesh>
                        {isYogatara && (
                            <mesh>
                                <sphereGeometry args={[r * (active ? 2.6 : 1.9), 12, 12]} />
                                <meshBasicMaterial
                                    color={active ? "#fbbf24" : "#93c5fd"}
                                    transparent
                                    opacity={active ? 0.28 : 0.14}
                                    depthWrite={false}
                                />
                            </mesh>
                        )}
                    </group>
                );
            })}

            {/* Clean constellation stroke lines using explicit edge pairs */}
            {linePositions.length > 0 && (
                <lineSegments>
                    <bufferGeometry>
                        <bufferAttribute
                            attach="attributes-position"
                            count={linePositions.length / 3}
                            array={linePositions}
                            itemSize={3}
                        />
                    </bufferGeometry>
                    <lineBasicMaterial
                        color={active ? "#7dd3fc" : "#94a3b8"}
                        transparent
                        opacity={active ? 0.92 : 0.35}
                    />
                </lineSegments>
            )}

            {/* Subtle label on active constellation */}
            {active && label && (
                <Html position={[0, -scale * 0.62, 0]} center distanceFactor={140} zIndexRange={[80, 0]} style={{ pointerEvents: 'none' }}>
                    <div className="px-2 py-0.5 rounded-full bg-[#0a0b10]/90 border border-sky-400/50 text-[10px] font-sans tabular-nums text-sky-200 whitespace-nowrap tracking-wide shadow-lg">
                        {label}
                    </div>
                </Html>
            )}
        </group>
    );
}

/**
 * HighlightBeam A glowing line projecting from a source to a target radius
 */
function HighlightBeam({ sourcePos, angle, radius, color, active, beamMeshRef, offset = 0, beamWidth = 2.5 }) {
    if (!active) return null;
    const height = radius - offset;
    return (
        <group rotation={[0, angle, 0]} position={sourcePos || [0, 0, 0]}>
            <mesh ref={beamMeshRef} rotation={[0, 0, Math.PI / 2]} position={[offset + height / 2, 0, 0]}>
                <cylinderGeometry args={[0.01, beamWidth, height, 32, 1, true]} />
                <meshStandardMaterial
                    color={color}
                    transparent
                    opacity={0.15}
                    emissive={color}
                    emissiveIntensity={3}
                    side={THREE.DoubleSide}
                />
            </mesh>
            <pointLight position={[radius, 0, 0]} intensity={3} distance={15} color={color} />
        </group>
    );
}

/**
 * Utility component to make camera follow a specific target
 */

/**
 * Helper to convert decimal degrees to Degrees° Minutes' format
 */
const toDMS = (deg) => {
    const d = Math.floor(deg);
    const m = Math.floor((deg - d) * 60);
    return `${d}° ${m.toString().padStart(2, '0')}'`;
};

function ZodiacWheel({ radius, segments, labels, dataKeys, color, activeIndex, activePada = null, labelScale = 1, showPadas = false, bandWidth = 10, focused = false, dimmed = false, targetPrefix = '', targetsRef = null, onFocus = null, focusTarget = null }) {
    const angleStep = (Math.PI * 2) / segments;
    const innerR = radius - bandWidth / 2;
    const outerR = radius + bandWidth / 2;
    const dimFactor = dimmed ? 0.35 : 1.0;

    return (
        <group>
            {/* Subtle translucent band base */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[innerR, outerR, 160]} />
                <meshBasicMaterial
                    color={color}
                    opacity={focused ? 0.2 : 0.13 * dimFactor}
                    transparent
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>

            {/* Bold inner & outer rims */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[innerR - 1.4, innerR + 1.4, 160]} />
                <meshBasicMaterial color={color} opacity={focused ? 1.0 : 0.85 * dimFactor} transparent side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[outerR - 1.6, outerR + 1.6, 160]} />
                <meshBasicMaterial color={color} opacity={focused ? 1.0 : 0.95 * dimFactor} transparent side={THREE.DoubleSide} depthWrite={false} />
            </mesh>

            {/* Main segment dividers */}
            {labels.map((_, i) => {
                const angle = i * angleStep;
                const isRasiAlignment = showPadas && (i * 4) % 9 === 0;

                return (
                    <group key={`div-${i}`} rotation={[0, angle, 0]}>
                        <mesh position={[radius, 0.1, 0]}>
                            <boxGeometry args={[bandWidth, 0.35, isRasiAlignment ? 2.6 : 1.2]} />
                            <meshBasicMaterial
                                color={isRasiAlignment ? "#fbbf24" : color}
                                opacity={isRasiAlignment ? 1.0 : 0.85}
                                transparent
                            />
                        </mesh>
                    </group>
                );
            })}

            {/* Pada sub-dividers (only for Nakshatras) */}
            {showPadas && labels.map((_, i) => {
                const isActiveNak = i === activeIndex;
                return [1, 2, 3].map(p => {
                    const subAngle = (i * angleStep) + (p * (angleStep / 4));
                    const globalPadaIdx = i * 4 + p;
                    const isRasiBound = globalPadaIdx % 9 === 0;
                    const tickLen = isRasiBound ? bandWidth : (isActiveNak ? bandWidth * 0.65 : bandWidth * 0.45);
                    const tickPos = isRasiBound ? radius : (outerR - tickLen / 2);

                    return (
                        <group key={`pada-${i}-${p}`} rotation={[0, subAngle, 0]}>
                            <mesh position={[tickPos, 0.14, 0]}>
                                <boxGeometry args={[tickLen, 0.3, isRasiBound ? 2.4 : (isActiveNak ? 1.35 : 0.55)]} />
                                <meshBasicMaterial
                                    color={isRasiBound ? "#fbbf24" : (isActiveNak ? "#fef08a" : color)}
                                    opacity={isRasiBound ? 1.0 : (isActiveNak ? 0.98 : 0.65)}
                                    transparent
                                />
                            </mesh>
                        </group>
                    );
                });
            })}

            {/* Active Nakshatra Pada highlight wedge & number badges (1, 2, 3, 4) */}
            {showPadas && [0, 1, 2, 3].map(pIdx => {
                const padaStep = angleStep / 4;
                const pAngle = (activeIndex * angleStep) + ((pIdx + 0.5) * padaStep);
                const isCurrentPada = activePada === pIdx;
                return (
                    <group key={`active-pada-${pIdx}`} rotation={[0, pAngle, 0]}>
                        {isCurrentPada && (
                            <>
                                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.22, 0]}>
                                    <ringGeometry args={[innerR + 1.5, outerR - 1.5, 24, 1, -padaStep / 2, padaStep]} />
                                    <meshBasicMaterial
                                        color="#fbbf24"
                                        opacity={0.72}
                                        transparent
                                        side={THREE.DoubleSide}
                                        depthWrite={false}
                                    />
                                </mesh>
                                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.28, 0]}>
                                    <ringGeometry args={[outerR - 2.6, outerR + 3.2, 24, 1, -padaStep / 2, padaStep]} />
                                    <meshBasicMaterial
                                        color="#fef08a"
                                        opacity={1.0}
                                        transparent
                                        side={THREE.DoubleSide}
                                        depthWrite={false}
                                    />
                                </mesh>
                            </>
                        )}
                        <object3D
                            position={[innerR + bandWidth * 0.28, 1.8, 0]}
                            ref={(el) => { if (targetsRef?.current) targetsRef.current[`pada_${pIdx + 1}`] = el; }}
                        />
                        <Html position={[innerR + bandWidth * 0.28, 1.8, 0]} center distanceFactor={640} zIndexRange={[isCurrentPada ? 115 : 92, 0]}>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); onFocus?.(`PADA_${pIdx + 1}`); }}
                                title={`Focus Pada ${pIdx + 1}`}
                                className={`inline-block font-sans tabular-nums rounded px-2 py-0.5 border cursor-pointer transition-all duration-300 ${
                                    isCurrentPada || focusTarget === `PADA_${pIdx + 1}`
                                        ? 'text-[14px] font-bold text-black bg-amber-400 border-amber-100 shadow-[0_0_18px_rgba(251,191,36,0.95)] scale-125'
                                        : 'text-[12px] font-semibold text-sky-200/80 bg-black/80 border-sky-400/40 shadow hover:bg-sky-500/30 hover:text-white'
                                }`}
                            >
                                P{pIdx + 1}
                            </button>
                        </Html>
                    </group>
                );
            })}

            {/* Labels and Highlights (Centered in segments) */}
            {labels.map((label, i) => {
                const angle = (i + 0.5) * angleStep; // CCW (Prograde) distribution
                const isSelected = i === activeIndex;
                const degStart = i * (360 / segments);
                const degEnd = (i + 1) * (360 / segments);
                const enName = dataKeys && dataKeys[i] ? dataKeys[i] : label;

                return (
                    <group key={`label-${i}`} rotation={[0, angle, 0]}>
                        {/* Active Segment Highlight Wedge + Glowing Rim Arcs */}
                        {isSelected && (
                            <>
                                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
                                    <ringGeometry args={[innerR, outerR, 48, 1, -angleStep / 2, angleStep]} />
                                    <meshBasicMaterial
                                        color={color}
                                        opacity={focused ? 0.68 : 0.48 * (dimmed ? 0.65 : 1)}
                                        transparent
                                        side={THREE.DoubleSide}
                                        depthWrite={false}
                                    />
                                </mesh>
                                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
                                    <ringGeometry args={[innerR - 3.6, innerR + 2.2, 48, 1, -angleStep / 2, angleStep]} />
                                    <meshBasicMaterial color={color} opacity={1.0} transparent side={THREE.DoubleSide} depthWrite={false} />
                                </mesh>
                                <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.16, 0]}>
                                    <ringGeometry args={[outerR - 2.2, outerR + 3.8, 48, 1, -angleStep / 2, angleStep]} />
                                    <meshBasicMaterial color={color} opacity={1.0} transparent side={THREE.DoubleSide} depthWrite={false} />
                                </mesh>
                            </>
                        )}

                        {/* Focus anchor for URL ?focus=<rasi|nakshatra> */}
                        {targetPrefix && (
                            <object3D
                                position={[radius, 1.0, 0]}
                                ref={(el) => { if (targetsRef?.current) targetsRef.current[`${targetPrefix}_${i}`] = el; }}
                            />
                        )}

                        {/* Label */}
                        <Html
                            position={[radius, 1.0, 0]}
                            center
                            distanceFactor={780}
                            zIndexRange={[isSelected ? 112 : 100, 0]}
                            style={{ pointerEvents: 'none' }}
                        >
                            <div className="relative flex flex-col items-center group pointer-events-auto">
                                {/* The Label Pill */}
                                <div
                                    onClick={(e) => {
                                        if (!targetPrefix) return;
                                        e.stopPropagation();
                                        onFocus?.(`${targetPrefix.toUpperCase()}_${i}`);
                                    }}
                                    className={`touch-manipulation transition-all duration-500 cursor-pointer px-3.5 py-1 rounded-full whitespace-nowrap font-bold tracking-wide shadow-lg border backdrop-blur-md font-sans uppercase ${isSelected || focusTarget === `${targetPrefix.toUpperCase()}_${i}` ? 'text-white border-white/90 opacity-100' : dimmed ? 'opacity-25 group-hover:opacity-100' : 'opacity-75 group-hover:opacity-100'}`}
                                    style={{
                                        transform: `scale(${isSelected ? 1.55 : 1.12})`,
                                        backgroundColor: isSelected
                                            ? (showPadas ? 'rgba(14, 165, 233, 0.45)' : 'rgba(245, 158, 11, 0.45)')
                                            : 'rgba(0,0,0,0.68)',
                                        color: isSelected ? '#ffffff' : color,
                                        borderColor: isSelected ? (showPadas ? '#bae6fd' : '#fde68a') : color,
                                        boxShadow: isSelected
                                            ? (showPadas ? '0 0 22px rgba(56,189,248,0.85)' : '0 0 22px rgba(245,158,11,0.85)')
                                            : undefined,
                                        fontSize: `${18 * labelScale}px`
                                    }}
                                >
                                    {label}
                                </div>

                                {isSelected && (
                                    <div className={`text-[11px] font-bold text-white mt-1.5 font-sans animate-pulse opacity-95 bg-black/75 px-2.5 py-0.5 rounded-full tracking-widest border ${showPadas ? 'border-sky-300/70 shadow-[0_0_12px_rgba(56,189,248,0.55)]' : 'border-amber-300/70 shadow-[0_0_12px_rgba(245,158,11,0.55)]'}`}>
                                        ACTIVE
                                    </div>
                                )}

                                {/* Custom CSS Tooltip (Refined Style & Format) */}
                                <div className="absolute bottom-full mb-3 bg-[#090b12] border border-white/20 text-white rounded-xl p-5 text-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none w-max z-[9999] shadow-2xl scale-95 group-hover:scale-100 origin-bottom transform transition-all">
                                    <div className="font-sans tabular-nums space-y-2">
                                        <p className="font-bold text-yellow-500 text-2xl tracking-wide uppercase leading-none">{enName}</p>
                                        <p className="text-lg text-white/80 font-bold tracking-tight">{toDMS(degStart)} - {toDMS(degEnd)}</p>
                                    </div>
                                    {/* Arrow */}
                                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-[#090b12]"></div>
                                </div>
                            </div>
                        </Html>
                    </group>
                );
            })}
        </group>
    );
}

function ResponsiveCameraRig({ baseFov = 45, referenceAspect = 1.25, maxFov = 96 }) {
    const { camera, size } = useThree();

    useEffect(() => {
        if (!camera || !camera.isPerspectiveCamera || !size.width || !size.height) return;
        const aspect = size.width / size.height;
        if (aspect < referenceAspect) {
            const baseHalfVRad = THREE.MathUtils.degToRad(baseFov / 2);
            const targetHalfVRad = Math.atan(Math.tan(baseHalfVRad) * (referenceAspect / aspect));
            camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(targetHalfVRad * 2), baseFov, maxFov);
        } else {
            camera.fov = baseFov;
        }
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
    }, [camera, size.width, size.height, baseFov, referenceAspect, maxFov]);

    return null;
}

function CameraFollower({ target, targetsRef, viewPreset }) {
    const { controls, camera, size } = useThree();
    const targetPosRef = useRef(new THREE.Vector3());
    const radialRef = useRef(new THREE.Vector3());
    const presetActiveRef = useRef(false);
    const presetGoalPosRef = useRef(new THREE.Vector3());
    const presetGoalTargetRef = useRef(new THREE.Vector3());
    const lastPresetStampRef = useRef(0);
    const lastFramedTargetRef = useRef(null);
    const zodiacReleasedRef = useRef(false);

    const frameZodiacTarget = useCallback((tKey, tight = false) => {
        const obj = targetsRef.current?.[tKey.toLowerCase()];
        if (!obj) return false;
        obj.updateWorldMatrix(true, false);
        const pos = targetPosRef.current;
        obj.getWorldPosition(pos);
        const radial = radialRef.current.set(pos.x, 0, pos.z);
        if (radial.lengthSq() > 0.001) {
            radial.normalize();
        } else {
            radial.set(1, 0, 0);
        }

        const isPada = tKey.startsWith('PADA_');
        const isNak = tKey.startsWith('NAK_');
        const aspect = Math.max(0.4, size.width / Math.max(1, size.height));
        const halfVFovRad = THREE.MathUtils.degToRad((camera.fov || 45) / 2);
        const desiredWidth = isPada
            ? (tight ? 180 : 250)
            : isNak
                ? (tight ? 260 : 360)
                : (tight ? 470 : 760);
        const idealDist = desiredWidth / (2 * aspect * Math.tan(halfVFovRad));
        const dist = THREE.MathUtils.clamp(idealDist, 180, 900);

        // Elevated ~70° pitch slightly inward toward the Sun so the arc sits upright
        const camY = dist * 0.935;
        const inward = dist * 0.355;

        presetGoalTargetRef.current.copy(pos);
        presetGoalPosRef.current.set(
            pos.x - radial.x * inward,
            pos.y + camY,
            pos.z - radial.z * inward
        );
        presetActiveRef.current = true;
        zodiacReleasedRef.current = false;
        return true;
    }, [targetsRef, camera, size.width, size.height]);

    useEffect(() => {
        if (!controls) return;
        const cancelPreset = () => {
            presetActiveRef.current = false;
            zodiacReleasedRef.current = true;
        };
        controls.addEventListener('start', cancelPreset);
        return () => controls.removeEventListener('start', cancelPreset);
    }, [controls]);

    useEffect(() => {
        if (!viewPreset || viewPreset.stamp === lastPresetStampRef.current) return;
        lastPresetStampRef.current = viewPreset.stamp;
        if (viewPreset.zodiacTarget) {
            if (frameZodiacTarget(viewPreset.zodiacTarget, Boolean(viewPreset.tight))) {
                lastFramedTargetRef.current = viewPreset.zodiacTarget;
            }
            return;
        }
        if (viewPreset.position) {
            presetGoalPosRef.current.set(...viewPreset.position);
            if (viewPreset.followTarget === 'EARTH' && targetsRef.current?.earth) {
                targetsRef.current.earth.getWorldPosition(presetGoalTargetRef.current);
                presetGoalPosRef.current.add(presetGoalTargetRef.current);
            } else {
                presetGoalTargetRef.current.set(...(viewPreset.target || [0, 0, 0]));
            }
            presetActiveRef.current = true;
            zodiacReleasedRef.current = false;
            lastFramedTargetRef.current = target;
        }
    }, [viewPreset, targetsRef, frameZodiacTarget, target]);

    useFrame(() => {
        if (!controls || !targetsRef.current) return;

        const isZodiacTarget =
            target?.startsWith('RASI_') ||
            target?.startsWith('NAK_') ||
            target?.startsWith('PADA_');

        // One-shot smooth camera glide whenever a new Rasi/Nakshatra/Pada is selected
        if (isZodiacTarget && lastFramedTargetRef.current !== target) {
            if (frameZodiacTarget(target)) {
                lastFramedTargetRef.current = target;
            }
        } else if (!isZodiacTarget && lastFramedTargetRef.current !== target) {
            lastFramedTargetRef.current = target;
            zodiacReleasedRef.current = false;
        }

        if (presetActiveRef.current) {
            camera.position.lerp(presetGoalPosRef.current, 0.12);
            controls.target.lerp(presetGoalTargetRef.current, 0.12);
            controls.minDistance = isZodiacTarget ? 110 : 12;
            controls.maxDistance = 4200;
            controls.update();
            if (
                camera.position.distanceTo(presetGoalPosRef.current) < 2.0 &&
                controls.target.distanceTo(presetGoalTargetRef.current) < 2.0
            ) {
                presetActiveRef.current = false;
                if (isZodiacTarget) zodiacReleasedRef.current = true;
            }
            return;
        }

        // Let user freely pan/pinch-zoom around a stationary Rasi/Nakshatra once framed
        if (isZodiacTarget && zodiacReleasedRef.current) {
            controls.minDistance = target.startsWith('PADA_') ? 80 : 110;
            controls.maxDistance = 4200;
            controls.update();
            return;
        }

        const targetPos = targetPosRef.current;
        targetPos.set(0, 0, 0);
        let minD = 12, maxD = 3600;

        if (target === 'EARTH' && targetsRef.current.earth) {
            targetsRef.current.earth.getWorldPosition(targetPos);
            minD = 28; maxD = 3600;
        } else if (target === 'MOON' && targetsRef.current.moon) {
            targetsRef.current.moon.getWorldPosition(targetPos);
            minD = 12; maxD = 3600;
        } else if (target === 'RAHU' && targetsRef.current.rahu) {
            targetsRef.current.rahu.getWorldPosition(targetPos);
            minD = 8; maxD = 3600;
        } else if (target === 'KETU' && targetsRef.current.ketu) {
            targetsRef.current.ketu.getWorldPosition(targetPos);
            minD = 8; maxD = 3600;
        } else if (target === 'TITHI' && targetsRef.current.tithi) {
            targetsRef.current.tithi.getWorldPosition(targetPos);
            minD = 24; maxD = 3600;
        } else if (target?.startsWith('PADA_') && targetsRef.current[target.toLowerCase()]) {
            targetsRef.current[target.toLowerCase()].getWorldPosition(targetPos);
            minD = 80; maxD = 4200;
        } else if ((target?.startsWith('RASI_') || target?.startsWith('NAK_')) && targetsRef.current[target.toLowerCase()]) {
            targetsRef.current[target.toLowerCase()].getWorldPosition(targetPos);
            minD = 110; maxD = 4200;
        } else if (target?.startsWith('PLANET_')) {
            const ref = targetsRef.current[target.toLowerCase()];
            if (ref) {
                ref.getWorldPosition(targetPos);
                minD = 18; maxD = 3600;
            }
        } else {
            // SUN
            minD = 40; maxD = 3600;
        }

        controls.target.lerp(targetPos, 0.1);
        controls.minDistance = minD;
        controls.maxDistance = maxD;
        controls.update();
    });
    return null;
}

function SunCorona({ radius }) {
    const texture = useMemo(() => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const c = size / 2;
        const grad = ctx.createRadialGradient(c, c, radius * 0.1, c, c, c);
        grad.addColorStop(0.0, 'rgba(255, 244, 196, 0.95)');
        grad.addColorStop(0.22, 'rgba(255, 196, 77, 0.55)');
        grad.addColorStop(0.48, 'rgba(245, 130, 32, 0.18)');
        grad.addColorStop(0.75, 'rgba(234, 88, 12, 0.05)');
        grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        const tex = new THREE.CanvasTexture(canvas);
        tex.needsUpdate = true;
        return tex;
    }, [radius]);

    useEffect(() => () => texture.dispose(), [texture]);

    return (
        <sprite scale={[radius * 4.6, radius * 4.6, 1]} depthWrite={false}>
            <spriteMaterial
                map={texture}
                transparent
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                toneMapped={false}
                opacity={0.85}
            />
        </sprite>
    );
}

function OrbitalTrail({ radius, angleDeg, arcDeg = 42, color = '#fbbf24', opacity = 0.7, y = 0 }) {
    const geometry = useMemo(() => {
        const segments = 32;
        const positions = new Float32Array((segments + 1) * 3);
        const colors = new Float32Array((segments + 1) * 3);
        const baseColor = new THREE.Color(color);
        const endRad = THREE.MathUtils.degToRad(angleDeg);
        const spanRad = THREE.MathUtils.degToRad(arcDeg);

        for (let i = 0; i <= segments; i++) {
            const t = i / segments; // 0 = tail, 1 = head (planet)
            const a = endRad - (1 - t) * spanRad;
            positions[i * 3] = radius * Math.cos(a);
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = -radius * Math.sin(a);
            const fade = Math.pow(t, 1.8);
            colors[i * 3] = baseColor.r * fade;
            colors[i * 3 + 1] = baseColor.g * fade;
            colors[i * 3 + 2] = baseColor.b * fade;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        return geo;
    }, [radius, angleDeg, arcDeg, color, y]);

    const lineObj = useMemo(() => {
        const mat = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        return new THREE.Line(geometry, mat);
    }, [geometry, opacity]);

    useEffect(() => {
        return () => {
            geometry.dispose();
            lineObj.material.dispose();
        };
    }, [geometry, lineObj]);

    return <primitive object={lineObj} />;
}

function TithiElongationArc({ sunLong, moonLong, radius = R_MOON_ORBIT * 1.48, tithiLabel, lang = 'en', active = false, onFocus = null, focusTarget = null, targetsRef = null }) {
    const startAngle = THREE.MathUtils.degToRad(sunLong || 0);
    const elong = ((((moonLong || 0) - (sunLong || 0)) % 360) + 360) % 360;
    const sweepRad = THREE.MathUtils.degToRad(Math.max(2, elong));
    const midAngle = startAngle + sweepRad / 2;
    const isFocused = active || focusTarget === 'TITHI';

    const arcGeo = useMemo(() => {
        const pts = [];
        const steps = 48;
        for (let i = 0; i <= steps; i++) {
            const a = startAngle + (i / steps) * sweepRad;
            pts.push(new THREE.Vector3(radius * Math.cos(a), 0.25, -radius * Math.sin(a)));
        }
        return new THREE.BufferGeometry().setFromPoints(pts);
    }, [startAngle, sweepRad, radius]);

    const arcLine = useMemo(() => {
        const mat = new THREE.LineBasicMaterial({
            color: active ? '#fde047' : '#facc15',
            transparent: true,
            opacity: active ? 1.0 : 0.72,
            depthWrite: false,
        });
        return new THREE.Line(arcGeo, mat);
    }, [arcGeo, active]);

    useEffect(() => {
        return () => {
            arcGeo.dispose();
            arcLine.material.dispose();
        };
    }, [arcGeo, arcLine]);

    return (
        <group>
            {/* Subtle translucent wedge for the current elongation angle */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
                <ringGeometry args={[R_EARTH * 1.08, radius, 48, 1, startAngle, sweepRad]} />
                <meshBasicMaterial
                    color={active ? '#fde047' : '#eab308'}
                    opacity={active ? 0.28 : 0.11}
                    transparent
                    side={THREE.DoubleSide}
                    depthWrite={false}
                />
            </mesh>
            <primitive object={arcLine} />
            <object3D
                position={[radius * 1.2 * Math.cos(midAngle), 2.2, -radius * 1.2 * Math.sin(midAngle)]}
                ref={(el) => { if (targetsRef?.current) targetsRef.current.tithi = el; }}
            />
            <Html
                position={[radius * 1.2 * Math.cos(midAngle), 2.2, -radius * 1.2 * Math.sin(midAngle)]}
                center
                distanceFactor={175}
                zIndexRange={[110, 0]}
            >
                <div
                    onClick={(e) => { e.stopPropagation(); onFocus?.('TITHI'); }}
                    title={lang === 'te' ? 'తిథి కోణంపై ఫోకస్ చేయండి' : 'Focus Tithi elongation angle'}
                    className={`px-4 py-2 rounded-2xl backdrop-blur-md border font-sans whitespace-nowrap text-center cursor-pointer transition-all ${
                        isFocused
                            ? 'bg-black/90 border-yellow-400/90 shadow-[0_0_22px_rgba(250,204,21,0.7)] scale-105'
                            : 'bg-black/75 border-yellow-400/50 hover:bg-black/90 hover:border-yellow-300/80 shadow-[0_0_12px_rgba(250,204,21,0.2)]'
                    }`}
                >
                    <div className="text-[14px] font-bold text-yellow-200 tabular-nums leading-tight">
                        {Math.round(elong)}°{tithiLabel ? ` · ${tithiLabel}` : ''}
                    </div>
                    <div className="text-[12px] text-white/80 leading-tight mt-1">
                        {lang === 'te' ? 'సూర్య–చంద్ర కోణం (12° = 1 తిథి)' : 'Sun–Moon angle (12° = 1 Tithi)'}
                    </div>
                </div>
            </Html>
        </group>
    );
}

function EclipseShadowCone({ type }) {
    if (!type) return null;
    const isLunar = type === 'LUNAR';
    const length = isLunar ? R_MOON_ORBIT * 1.85 : R_MOON_ORBIT * 1.05;
    const rStart = isLunar ? R_EARTH * 0.92 : R_MOON * 0.88;
    const rEnd = isLunar ? R_EARTH * 0.28 : 0.4;
    const color = isLunar ? '#ef4444' : '#f59e0b';
    const offsetX = isLunar ? length / 2 + R_EARTH * 0.35 : -length / 2;

    return (
        <mesh position={[offsetX, 0, 0]} rotation={[0, 0, isLunar ? -Math.PI / 2 : Math.PI / 2]}>
            <cylinderGeometry args={[rEnd, rStart, length, 32, 1, true]} />
            <meshBasicMaterial
                color={color}
                opacity={isLunar ? 0.22 : 0.26}
                transparent
                side={THREE.DoubleSide}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
            />
        </mesh>
    );
}

function SolarSystem({ speed, paused, anchorJD, location, onUpdate, sweReady, targetsRef, onFocus, focusTarget, eclipse, highlightedLimb }) {
    // ... rest of the component
    const sunMesh = useRef();
    const earthOrbit = useRef();
    const earthTiltRef = useRef();
    const earthMesh = useRef();
    const moonOrbit = useRef();
    const moonMesh = useRef();
    const sunBeamRef = useRef();
    const sunBeamMeshRef = useRef();
    const moonBeamRef = useRef();
    const moonBeamMeshRef = useRef();
    const nodeGroupRef = useRef();
    const simJDRef = useRef(anchorJD);
    const lastUiUpdateRef = useRef(0);

    // Determine active datasets based on language
    const lang = location.lang || 'en';
    const ui = UI_STRINGS[lang];
    const NAKSHATRAS = lang === 'te' ? NAKSHATRAS_TE : NAKSHATRAS_EN;
    const RASIS = lang === 'te' ? RASIS_TE : RASIS_EN;
    const SHUKLA = lang === 'te' ? SHUKLA_TE : SHUKLA_EN;
    const KRISHNA = lang === 'te' ? KRISHNA_TE : KRISHNA_EN;
    const MAASAMS = lang === 'te' ? MAASAMS_TE : MAASAMS_EN;
    const YOGAS = lang === 'te' ? YOGAS_TE : YOGAS_EN;
    const KARANAS = lang === 'te' ? KARANAS_TE : KARANAS_EN;
    const SAMVATHSARAMS = lang === 'te' ? SAMVATHSARAMS_TE : SAMVATHSARAMS_EN;
    const VARAMS = lang === 'te' ? VARAMS_TE : VARAMS_EN;

    const [activeRasi, setActiveRasi] = useState(0);
    const [activeNak, setActiveNak] = useState(0);
    const [activePada, setActivePada] = useState(0);
    const [liveSky, setLiveSky] = useState({ sun: 0, moon: 0, tithi: '' });
    const elapsed = useRef(0);
    const last = useRef(null);
    const earthPosVecRef = useRef(new THREE.Vector3());
    const ugadiCache = useRef({});
    const epheCache = useRef({ dayKey: '', sunrise: null, sunset: null, moonrise: null, moonset: null, location: null });

    // Navagraha State (60Hz refs for smooth synchronized orbital motion + React state for trails/UI)
    const [planetPos, setPlanetPos] = useState({});
    const [nodePos, setNodePos] = useState({ rahu: 0, ketu: 0 });
    const planetPosRef = useRef({});
    const nodePosRef = useRef({ rahu: 0, ketu: 0 });

    // Load compressed JPEG textures
    const base = import.meta.env.BASE_URL;
    const earthMap = useTexture(`${base}assets/earth_vibrant.jpg`);
    const sunMap = useTexture(`${base}assets/sun_texture.jpg`);
    const moonMap = useTexture(`${base}assets/moon_texture.jpg`);
    const mercuryMap = useTexture(`${base}assets/mercury.jpg`);
    const venusMap = useTexture(`${base}assets/venus.jpg`);
    const marsMap = useTexture(`${base}assets/mars.jpg`);
    const jupiterMap = useTexture(`${base}assets/jupiter.jpg`);
    const saturnMap = useTexture(`${base}assets/saturn.jpg`);

    const planetTextures = {
        2: mercuryMap,
        3: venusMap,
        4: marsMap,
        5: jupiterMap,
        6: saturnMap
    };

    // Reset elapsed time when the anchor changes manually
    useEffect(() => {
        elapsed.current = 0;
        lastUiUpdateRef.current = 0;
    }, [anchorJD, location.lat, location.lon, location.lang]);

    useFrame((state) => {
        if (!sweReady) return;

        const now = performance.now() / 1000;
        if (!last.current) { last.current = now; return; }
        // Clamp frame delta to prevent abrupt jumps after tab switches or stalls
        const delta = Math.min(now - last.current, 0.1);
        last.current = now;

        if (!paused) {
            elapsed.current += delta * speed;
        }

        const simJD = anchorJD + elapsed.current;
        simJDRef.current = simJD;
        const simDate = fromJD(simJD);
        const year = simDate.getUTCFullYear();

        // High-precision Topocentric settings
        swe.set_topo(location.lon, location.lat, location.alt);
        const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL;
        const helioFlags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_HELCTR;

        // Perform calculation for Sun, Moon, Planets, and Lunar Nodes every frame (60Hz sync)
        const sunPos = swe.calc_ut(simJD, swe.SE_SUN, flags);
        const moonPos = swe.calc_ut(simJD, swe.SE_MOON, flags);

        const pPosFrame = planetPosRef.current;
        for (let i = 0; i < PLANET_DATA.length; i++) {
            const p = PLANET_DATA[i];
            const res = swe.calc_ut(simJD, p.id, helioFlags);
            if (res) {
                pPosFrame[p.id] = { long: norm(res[0]), dist: res[2] };
            }
        }
        const nodeResFrame = swe.calc_ut(simJD, swe.SE_MEAN_NODE, flags);
        if (nodeResFrame) {
            const rahuLong = norm(nodeResFrame[0]);
            nodePosRef.current.rahu = rahuLong;
            nodePosRef.current.ketu = norm(rahuLong + 180);
        }

        const sun = norm(sunPos[0]);
        const moon = norm(moonPos[0]);
        const elong = norm(moon - sun);

        // Update active indices and precise degrees
        const rIdx = Math.floor(sun / 30);
        if (rIdx !== activeRasi) setActiveRasi(rIdx);
        const nIdx = Math.floor(moon / (360 / 27));
        if (nIdx !== activeNak) setActiveNak(nIdx);
        const pIdx = Math.floor((moon % (360 / 27)) / (360 / 108));
        if (pIdx !== activePada) setActivePada(pIdx);

        // Update Sun & Moon beams to account for parallax
        const R_BEAM = R_VIS_CONSTELLATION;

        if (targetsRef.current?.earth) {
            const earthPos = earthPosVecRef.current;
            targetsRef.current.earth.getWorldPosition(earthPos);

            // 1. Sun Beam (Geocentric Rashi)
            if (sunBeamRef.current) {
                sunBeamRef.current.position.copy(earthPos);
                const sunRad = THREE.MathUtils.degToRad(sun);
                const targetSunX = R_BEAM * Math.cos(sunRad);
                const targetSunZ = -R_BEAM * Math.sin(sunRad);
                const dSunX = targetSunX - earthPos.x;
                const dSunZ = targetSunZ - earthPos.z;
                const distSun = Math.sqrt(dSunX * dSunX + dSunZ * dSunZ);
                sunBeamRef.current.rotation.y = Math.atan2(-dSunZ, dSunX);

                if (sunBeamMeshRef.current) {
                    const offset = R_EARTH; // Earth radius offset
                    const height = distSun - offset;
                    sunBeamMeshRef.current.scale.y = height / (R_BEAM - offset);
                    sunBeamMeshRef.current.position.x = offset + height / 2;
                }
            }

            // 2. Moon Beam (Geocentric Nakshatra)
            // Aim directly at R_VIS_NAK so the beam crosses the Nakshatra wheel at the exact
            // geocentric Moon longitude (avoiding parallax shift from aiming at R_VIS_CONSTELLATION).
            if (moonBeamRef.current) {
                moonBeamRef.current.position.copy(earthPos);
                const moonRad = THREE.MathUtils.degToRad(moon);
                const targetMoonX = R_VIS_NAK * Math.cos(moonRad);
                const targetMoonZ = -R_VIS_NAK * Math.sin(moonRad);
                const dMoonX = targetMoonX - earthPos.x;
                const dMoonZ = targetMoonZ - earthPos.z;
                const distMoon = Math.sqrt(dMoonX * dMoonX + dMoonZ * dMoonZ);
                const beamRot = Math.atan2(-dMoonZ, dMoonX);
                moonBeamRef.current.rotation.y = beamRot;

                if (moonBeamMeshRef.current) {
                    const offset = R_EARTH; // Earth radius offset
                    const height = distMoon - offset;
                    moonBeamMeshRef.current.scale.y = height / (R_BEAM - offset);
                    moonBeamMeshRef.current.position.x = offset + height / 2;
                }

                // Sync Moon Orbit mesh to follow this beam exactly (eliminates parallax drift)
                if (moonOrbit.current && earthOrbit.current) {
                    moonOrbit.current.rotation.y = beamRot - earthOrbit.current.rotation.y;
                }
            }
        }

        // Throttle heavy Panchaangam, WASM binary-search, Intl formatting, and React state updates (~6.5Hz)
        // while keeping 3D Sun/Moon/beam motion buttery smooth at 60Hz above/below.
        if (now - lastUiUpdateRef.current >= 0.15) {
            lastUiUpdateRef.current = now;

            // --- PRECISE PANCHAANGAM LOGIC ---
            // 1. Find the current lunar month's boundaries
            const prevNM = findNM(simJD, -1);
            const nextNM = findNM(simJD, 1);

            // 2. Maasam Logic (Amantha)
            // A month is named after the Rasi the sun enters during its duration.
            const s1 = swe.calc_ut(prevNM, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL)[0];
            const s2 = swe.calc_ut(nextNM, swe.SE_SUN, swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL)[0];
            const r1 = Math.floor(norm(s1) / 30);
            const r2 = Math.floor(norm(s2) / 30);

            let amantha = "";
            let purnimantha = "";
            if (r1 === r2) {
                const adhikaIdx = (r2 + 1) % 12;
                amantha = ui.adhika + " " + MAASAMS[adhikaIdx];
                purnimantha = ui.adhika + " " + MAASAMS[adhikaIdx];
            } else {
                amantha = MAASAMS[r2];
                // In Krishna Paksha (elong >= 180°), Purnimantha is already in the next month
                purnimantha = elong >= 180 ? MAASAMS[(r2 + 1) % 12] : MAASAMS[r2];
            }

            // 3. Soura Masam (Solar Month based on Sun's Rasi)
            const soura = RASIS[Math.floor(sun / 30)];

            // 3. Samvathsaram (Changes exactly at the New Year / Ugadi)
            if (!ugadiCache.current[year]) {
                // First time in this Gregorian year, define the anchor
                swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0); // Explicitly use Lahiri Ayanamsa
                ugadiCache.current[year] = findUgadiJD(year);
            }

            const u = ugadiCache.current[year];
            const isAfterUgadi = simJD >= (u - 0.001);

            // Before Ugadi of current Gregorian year, we use the cycle of the previous Gregorian year.
            const lAnchor = isAfterUgadi ? year : year - 1;
            const samvathsaram = SAMVATHSARAMS[(lAnchor - 1987 + 60) % 60];

            // 4. Tithi (Compact)
            const tIdx = Math.floor(elong / 12);
            const tithi = elong < 180 ? SHUKLA[tIdx] : KRISHNA[tIdx - 15];
            const tithiTarget = (tIdx + 1) * 12;
            const tEndJD = findTransitJD(simJD, tithiTarget, 'TITHI');
            const tithiUntil = formatInTz(tEndJD, location.timezone, false, simJD);

            // 5. Nakshatra (27 divisions, 4 Padas each = 108 Padas)
            const nakSpan = 360 / 27;
            const padaSpan = 360 / 108;
            const moonIdx = Math.floor(moon / nakSpan);
            const nakshatra = NAKSHATRAS[moonIdx];
            const pada = Math.floor((moon % nakSpan) / padaSpan) + 1;
            const janmaRasiIdx = Math.floor(moon / 30);
            const janmaRasi = RASIS[janmaRasiIdx];
            const nTarget = norm((moonIdx + 1) * nakSpan);
            const nEndJD = findTransitJD(simJD, nTarget, 'NAK');
            const nakshatraUntil = formatInTz(nEndJD, location.timezone, false, simJD);

            // 6. Yoga (Sun + Moon / 13.33)
            const yogaLong = norm(sun + moon);
            const yogaIdx = Math.floor(yogaLong / (360 / 27));
            const yoga = YOGAS[yogaIdx];
            const yogaTarget = norm((yogaIdx + 1) * (360 / 27));
            const yogaEndJD = findTransitJD(simJD, yogaTarget, 'YOGA');
            const yogaUntil = formatInTz(yogaEndJD, location.timezone, false, simJD);

            // 7. Karana (Half of Tithi, 6 degrees each)
            let kIdx;
            const totalHalfTithi = Math.floor(elong / 6);
            if (totalHalfTithi === 0) kIdx = 10; // Kimstughna
            else if (totalHalfTithi >= 57) kIdx = 7 + (totalHalfTithi - 57); // Shakuni...
            else kIdx = ((totalHalfTithi - 1) % 7); // Bava...Vanija
            const karana = KARANAS[kIdx];

            const karanaTarget = (totalHalfTithi + 1) * 6;
            const karanaEndJD = findTransitJD(simJD, karanaTarget, 'KARANA');
            const karanaUntil = formatInTz(karanaEndJD, location.timezone, false, simJD);

            // 8. Rasi
            const rasi = RASIS[Math.floor(sun / 30)];

            // 9. Varam (day of week in observer's local timezone)
            const simDateUtc = fromJD(simJD);
            const localDateStr = simDateUtc.toLocaleDateString('en-US', { timeZone: location.timezone });
            const varamIdx = new Date(localDateStr).getDay();
            const varam = VARAMS[varamIdx];

            // 10. Location-based (Sunrise, Sunset, Moonrise, Moonset, Lagnam)
            let sunrise = epheCache.current.sunrise || "---";
            let sunset = epheCache.current.sunset || "---";
            let moonrise = epheCache.current.moonrise || "---";
            let moonset = epheCache.current.moonset || "---";
            const dayKey = `${localDateStr}|${location.lat.toFixed(2)}|${location.lon.toFixed(2)}|${location.timezone}`;

            if (epheCache.current.dayKey !== dayKey) {
                try {
                    const geopos = [location.lon, location.lat, location.alt];
                    const localMidJD = getLocalMidnightJD(simJD, location.timezone);
                    const formatEventOnDay = (eventJD) => {
                        if (!eventJD) return "---";
                        const evDateStr = fromJD(eventJD).toLocaleDateString('en-US', { timeZone: location.timezone });
                        if (evDateStr !== localDateStr) {
                            return formatInTz(eventJD, location.timezone, false) + " (+1)";
                        }
                        return formatInTz(eventJD, location.timezone, false);
                    };

                    // Sunrise & Sunset for the observer's local calendar day
                    const riseJD = riseTransFixed(swe, localMidJD, swe.SE_SUN, swe.SEFLG_SWIEPH, 1, geopos, 1013.25, 15);
                    if (riseJD) sunrise = formatEventOnDay(riseJD);

                    const setJD = riseTransFixed(swe, localMidJD, swe.SE_SUN, swe.SEFLG_SWIEPH, 2, geopos, 1013.25, 15);
                    if (setJD) sunset = formatEventOnDay(setJD);

                    // Moonrise & Moonset for the observer's local calendar day
                    const mRiseJD = riseTransFixed(swe, localMidJD, swe.SE_MOON, swe.SEFLG_SWIEPH, 1, geopos, 1013.25, 15);
                    moonrise = mRiseJD ? formatEventOnDay(mRiseJD) : "---";

                    const mSetJD = riseTransFixed(swe, localMidJD, swe.SE_MOON, swe.SEFLG_SWIEPH, 2, geopos, 1013.25, 15);
                    moonset = mSetJD ? formatEventOnDay(mSetJD) : "---";

                    epheCache.current = { ...epheCache.current, dayKey, sunrise, sunset, moonrise, moonset, location: { ...location } };
                } catch (e) {
                    console.error("Rise/Set Calculation Error:", e);
                }
            }

            // 11. Lagnam (Sidereal Ascendant via fixed WASM wrapper)
            const ayanamsaVal = swe.get_ayanamsa_ut(simJD);
            let lagnam = "---";
            let lagnamLong = 0;
            try {
                const asc = calcLagnamFixed(swe, simJD, location.lat, location.lon, ayanamsaVal);
                if (asc !== null) {
                    lagnamLong = asc;
                    lagnam = RASIS[Math.floor(lagnamLong / 30)];
                }
            } catch (e) {
                console.error("Lagnam Calculation Error:", e);
            }

            // 12. Ayanam (Sidereal Sun's northward/southward course)
            // Uttarayanam: Makara (270°) through Mithuna (90°); Dakshinayanam: Karka (90°) through Dhanus (270°)
            const ayanam = (sun >= 270 || sun < 90) ? ui.uttarayanam : ui.dakshinayanam;

            // --- NAVAGRAHA CALCULATIONS ---

            // 1. Starry Planets (snapshot from 60Hz ref for React trails/overlays)
            const pPos = { ...planetPosRef.current };
            // Geocentric sidereal Lahiri longitudes for all 9 Navagrahas (used by Rasi/Graha popups)
            const grahaLongs = {
                SUN: sun,
                MOON: moon,
                RAHU: nodePosRef.current.rahu,
                KETU: nodePosRef.current.ketu,
            };
            for (let i = 0; i < PLANET_DATA.length; i++) {
                const pid = PLANET_DATA[i].id;
                const geoRes = swe.calc_ut(simJD, pid, flags);
                if (geoRes) grahaLongs[`PLANET_${pid}`] = norm(geoRes[0]);
            }
            const jupiterRasiIdx = Number.isFinite(grahaLongs.PLANET_5) ? Math.floor(grahaLongs.PLANET_5 / 30) : 0;
            const jupiterRasi = RASIS[jupiterRasiIdx];

            // 2. Nodes (snapshot from 60Hz ref)
            const nextNodePos = {
                rahu: nodePosRef.current.rahu,
                ketu: nodePosRef.current.ketu
            };

            setPlanetPos(pPos);
            setNodePos(nextNodePos);
            setLiveSky({ sun, moon, tithi });
            onUpdate({
                simJD,
                date: formatInTz(simJD, location.timezone, true),
                amantha,
                purnimantha,
                soura,
                tithi,
                nakshatra,
                pada,
                moonActiveNakIdx: moonIdx,
                moonActivePada: pada,
                grahaLongs,
                janmaRasi,
                janmaRasiIdx,
                jupiterRasi,
                jupiterRasiIdx,
                yoga,
                karana,
                rasi,
                varam,
                samvathsaram,
                elong,
                sun,
                moon,
                ayanamsa: ayanamsaVal,
                ayanam,
                sunrise,
                sunset,
                moonrise,
                moonset,
                lagnam,
                lagnamLong,
                nakshatraUntil,
                tithiUntil,
                yogaUntil,
                karanaUntil,
                eclipse: (() => {
                    try {
                        const simDate = fromJD(simJD);
                        const y = simDate.getUTCFullYear();
                        const m = simDate.getUTCMonth();
                        const d = simDate.getUTCDate();

                        const simDayKey = `${y}-${m + 1}-${d}`;
                        const cacheKey = `${simDayKey}-${location.lat.toFixed(1)}-${location.lon.toFixed(1)}-${location.lang || 'en'}`;

                        if (epheCache.current.eclipseKey === cacheKey) {
                            return epheCache.current.eclipseData;
                        }

                        const formatTimeFn = (jd) => formatInTz(jd, location.timezone, false, simJD);
                        const eclipseData = detectEclipse(swe, simJD, flags, location, ui, formatTimeFn);

                        epheCache.current.eclipseKey = cacheKey;
                        epheCache.current.eclipseData = eclipseData;
                        return eclipseData;
                    } catch (e) {
                        console.error("Day-wide eclipse calc error:", e);
                        return null;
                    }
                })()
            });
        }

        // 3D Visualization updates (Physical Accuracy)
        // 1. Earth Orbit (Prograde CCW)
        if (earthOrbit.current) {
            // Earth is at longitude sun+180 relative to Sun
            earthOrbit.current.rotation.y = THREE.MathUtils.degToRad(sun + 180);

            // Dynamic distance (Ellipticity) - sqrt-compressed AU scaling
            const r = auToVisual(sunPos[2]);
            // The Earth Unit is the first child group
            const earthUnit = earthOrbit.current.children[0];
            if (earthUnit) earthUnit.position.set(r, 0, 0);
        }

        // 2. Earth Axial Tilt (fixed in inertial space pointing toward Polaris) & Sidereal Rotation
        const ayanamsaDeg = swe.get_ayanamsa_ut(simJD);
        if (earthTiltRef.current) {
            // Cancel earthOrbit rotation and align to tropical vernal equinox frame so
            // the 23.439° tilt points consistently toward Polaris year-round (exact seasons).
            earthTiltRef.current.rotation.y = THREE.MathUtils.degToRad(-(sun + 180) - ayanamsaDeg);
        }
        if (earthMesh.current) {
            const gst = swe.sidtime(simJD); // Hours GMST
            // Inside the tropical inertial frame, Earth rotates by exact GMST:
            // prograde CCW (increasing Y), 23h 56m 4.091s sidereal day, 24h solar day.
            earthMesh.current.rotation.y = THREE.MathUtils.degToRad(gst * 15);
        }

        // 3. Moon Orbit (Prograde CCW relative to Earth)
        // Moon orbit is rotated by beamRot in beam logic earlier

        // Dynamic distance for Moon (scaled 2x proportionally with Earth)
        if (moonOrbit.current) {
            const mR = R_MOON_ORBIT * (moonPos[2] / 0.002569);
            const moonMeshGroup = moonOrbit.current.children[0];
            if (moonMeshGroup) moonMeshGroup.position.set(mR, 0, 0);
        }

        // 4. Moon Axial Rotation (Synchronous)
        if (moonMesh.current) {
            // Face always towards Earth - with 180 flip to align with position logic
            moonMesh.current.rotation.y = Math.PI;

            // UPDATE: Ensure Spotlight targets the Moon for phase visualization if ref exists
            // Since moonMesh is deep in the tree to move with orbit, we can't easily pass it as a prop to a root light.
            // But we can let the light lookAt it if we have a mutable ref at root.
            // Or cleaner: Add SpotLight attached to Sun, pointing at Moon position.
            // Since Moon position is complex (Earth relative), simpler to put SpotLight in Scene and update target.
            // We will use a dummy target object at the Moon's world coords.
        }

        // 5. Sun Axial Rotation (Deterministic sidereal equatorial period = 25.05 days)
        if (sunMesh.current) {
            sunMesh.current.rotation.y = ((simJD - 2451545.0) / 25.05) * (Math.PI * 2);
        }

        // 6. Nakshatra Wheel Counter-rotation removed - it is now fixed at the center

        // 7. Node Group Rotation (Stabilize frame to Ecliptic)
        if (nodeGroupRef.current) {
            nodeGroupRef.current.rotation.y = -THREE.MathUtils.degToRad(sun + 180);
        }

        // 8. Update SpotLight Target Position (for Moon Phases)
        if (targetsRef.current?.moon && targetsRef.current?.moonLightTarget) {
            const mPos = new THREE.Vector3();
            targetsRef.current.moon.getWorldPosition(mPos);
            targetsRef.current.moonLightTarget.position.copy(mPos);
        }
    });

    // Beams for Sun and Moon
    const sunAngle = THREE.MathUtils.degToRad(activeRasi * 30 + 15); // Center of Rasi
    const moonAngle = THREE.MathUtils.degToRad(activeNak * (360 / 27) + (360 / 27) / 2); // Center of Nakshatra

    // Derived from AU_SCALE — all positions scale together
    const R_WHEEL_RASI = R_VIS_RASI;
    const R_WHEEL_NAK = R_VIS_NAK;
    const R_BEAM_LEN = R_VIS_CONSTELLATION;

    return (
        <group>
            {/* Sun + Corona */}
            <group>
                <SunCorona radius={R_SUN_VIS} />
                <mesh ref={sunMesh} onClick={(e) => { e.stopPropagation(); onFocus?.('SUN'); }}>
                    <sphereGeometry args={[R_SUN_VIS, 64, 64]} />
                    <meshStandardMaterial
                        map={sunMap}
                        emissiveMap={sunMap}
                        emissive="#FF8C00"
                        emissiveIntensity={1}
                        toneMapped={true}
                    />
                    <Html position={[0, R_SUN_VIS + 6.5, 0]} center distanceFactor={420} zIndexRange={[120, 0]}>
                        <div onClick={() => onFocus?.('SUN')} className={`text-[16px] px-4 py-1 rounded-full whitespace-nowrap backdrop-blur-sm border tracking-[0.12em] uppercase font-sans font-bold cursor-pointer transition-all ${focusTarget === 'SUN' ? 'text-yellow-100 bg-yellow-500/35 border-yellow-300/70 shadow-[0_0_18px_rgba(234,179,8,0.6)]' : 'text-amber-50 bg-black/60 border-amber-300/30 hover:bg-amber-500/20 shadow-[0_0_15px_rgba(255,140,0,0.25)]'}`}>{ui.sun}</div>
                    </Html>
                </mesh>
            </group>
            <pointLight intensity={0.8} distance={0} decay={0} color="#fffaed" />
            <hemisphereLight intensity={0.25} groundColor="#111111" color="#ffffff" />
            {/* Spotlight for dramatic Moon Phases - DISABLED for Accuracy */
                /* 
                <spotLight
                    position={[0, 0, 0]}
                    intensity={150}
                    distance={200}
                    angle={0.12}
                    penumbra={0}
                    decay={1}
                    color="#ffffff"
                    target={targetsRef.current?.moonLightTarget || sunMesh.current} // Fallback to avoid error
                />
                 */
            }
            {/* Dummy target for spotlight */}
            <primitive object={new THREE.Object3D()} ref={(el) => { if (targetsRef.current) targetsRef.current.moonLightTarget = el; }} />

            {/* Rashi Wheel (Around Sun) - Outer Ring */}
            <ZodiacWheel
                radius={R_WHEEL_RASI}
                segments={12}
                labels={RASIS}
                dataKeys={RASIS_EN}
                color="#f59e0b" // warm solar amber
                activeIndex={activeRasi}
                labelScale={1.5}
                bandWidth={44}
                focused={highlightedLimb === 'rasi'}
                dimmed={highlightedLimb === 'nakshatra' || highlightedLimb === 'tithi'}
                targetPrefix="rasi"
                targetsRef={targetsRef}
                onFocus={onFocus}
                focusTarget={focusTarget}
            />

            {/* Sun Position Beam (Geocentric - from Earth) */}
            <group ref={sunBeamRef}>
                <HighlightBeam
                    angle={0}
                    radius={R_BEAM_LEN}
                    color="#f59e0b"
                    active={true}
                    beamMeshRef={sunBeamMeshRef}
                    offset={R_EARTH}
                    beamWidth={highlightedLimb === 'rasi' || highlightedLimb === 'tithi' ? 8.5 : 5.5}
                />
            </group>

            {/* Nakshatra Wheel (Around Sun) - Inner Ring */}
            <ZodiacWheel
                radius={R_WHEEL_NAK}
                segments={27}
                labels={NAKSHATRAS}
                dataKeys={NAKSHATRAS_EN}
                color="#38bdf8" // celestial sky cyan
                activeIndex={activeNak}
                activePada={activePada}
                labelScale={1.25}
                showPadas={true}
                bandWidth={44}
                focused={highlightedLimb === 'nakshatra' || highlightedLimb === 'janmaRasi'}
                dimmed={highlightedLimb === 'rasi'}
                targetPrefix="nak"
                targetsRef={targetsRef}
                onFocus={onFocus}
                focusTarget={focusTarget}
            />

            {/* Dynamic Moon Beam projection from Earth */}
            <group ref={moonBeamRef}>
                <HighlightBeam
                    angle={0}
                    radius={R_BEAM_LEN}
                    color="#93c5fd"
                    active={true}
                    beamMeshRef={moonBeamMeshRef}
                    offset={R_EARTH} // Earth radius
                    beamWidth={highlightedLimb === 'nakshatra' || highlightedLimb === 'janmaRasi' || highlightedLimb === 'tithi' ? 6.5 : 3.5}
                />
            </group>

            {/* Other Planets (Heliocentric) */}
            {PLANET_DATA.map(p => (
                <PlanetOrbit
                    key={p.id}
                    data={p}
                    map={planetTextures[p.id]}
                    ephemeris={planetPos[p.id]}
                    ephemerisRef={planetPosRef}
                    lang={location.lang}
                    simJDRef={simJDRef}
                    onFocus={onFocus}
                    targetsRef={targetsRef}
                    focusTarget={focusTarget}
                />
            ))}

            {/* Earth Unit */}
            <group ref={earthOrbit}>
                <group> {/* Earth Unit Container moved by distance */}
                    {/* Earth Axis tilt (23.439° fixed toward Polaris in tropical inertial frame) */}
                    <group ref={earthTiltRef}>
                        <group rotation={[-0.40909, 0, 0]}>
                            <mesh ref={(el) => { earthMesh.current = el; if (targetsRef) targetsRef.current.earth = el; }} onClick={(e) => { e.stopPropagation(); onFocus?.('EARTH'); }}>
                                <sphereGeometry args={[R_EARTH, 64, 64]} />
                                <meshPhysicalMaterial
                                    map={earthMap}
                                    roughness={0.4}
                                    metalness={0.1}
                                    clearcoat={0.3}
                                    clearcoatRoughness={0.1}
                                />
                                <Html position={[0, R_EARTH + 7.5, 0]} center distanceFactor={360} zIndexRange={[120, 0]}>
                                    <div onClick={() => onFocus?.('EARTH')} className={`text-[16px] px-4 py-1 rounded-full whitespace-nowrap backdrop-blur-sm border tracking-[0.12em] uppercase font-sans font-bold cursor-pointer transition-all ${focusTarget === 'EARTH' ? 'text-blue-50 bg-blue-500/40 border-blue-300/80 shadow-[0_0_18px_rgba(96,165,250,0.65)]' : 'text-blue-50 bg-black/65 border-blue-300/40 hover:bg-blue-500/25 shadow-[0_0_12px_rgba(59,130,246,0.3)]'}`}>{ui.earth}</div>
                                </Html>
                            </mesh>
                        </group>
                    </group>

                    {/* Rahu / Ketu + Live Tithi Elongation Arc + Moon Trail (Geocentric - orbiting Earth) */}
                    <group ref={nodeGroupRef}>
                        <LunarNodes nodePos={nodePos} nodePosRef={nodePosRef} lang={location.lang} onFocus={onFocus} focusTarget={focusTarget} targetsRef={targetsRef} />
                        <TithiElongationArc
                            sunLong={liveSky.sun}
                            moonLong={liveSky.moon}
                            tithiLabel={liveSky.tithi}
                            lang={location.lang}
                            active={highlightedLimb === 'tithi'}
                            onFocus={onFocus}
                            focusTarget={focusTarget}
                            targetsRef={targetsRef}
                        />
                        <OrbitalTrail
                            radius={R_MOON_ORBIT}
                            angleDeg={liveSky.moon}
                            arcDeg={65}
                            color={eclipse?.type === 'LUNAR' ? '#f87171' : '#e2e8f0'}
                            opacity={0.75}
                        />
                    </group>

                    {/* Lunar Eclipse Shadow Cone extending from Earth away from Sun */}
                    {eclipse?.type === 'LUNAR' && <EclipseShadowCone type="LUNAR" />}

                    <group ref={moonOrbit}>
                        <mesh ref={(el) => { moonMesh.current = el; if (targetsRef) targetsRef.current.moon = el; }} position={[R_MOON_ORBIT, 0, 0]} onClick={(e) => { e.stopPropagation(); onFocus?.('MOON'); }}>
                            <sphereGeometry args={[R_MOON, 32, 32]} />
                            <meshStandardMaterial
                                map={moonMap}
                                color={eclipse?.type === 'LUNAR' ? "#ef4444" : "#ffffff"}
                                roughness={0.9}
                                metalness={0.1}
                                emissive={eclipse?.type === 'LUNAR' ? "#991b1b" : "#000000"}
                                emissiveIntensity={eclipse?.type === 'LUNAR' ? 0.5 : 0}
                            />
                            <Html position={[0, R_MOON + 5.0, 0]} center distanceFactor={280} zIndexRange={[115, 0]}>
                                <div onClick={() => onFocus?.('MOON')} className={`text-[14px] px-3 py-0.5 rounded-full whitespace-nowrap backdrop-blur-sm border tracking-[0.12em] uppercase font-sans font-bold cursor-pointer transition-all ${focusTarget === 'MOON'
                                    ? 'text-white bg-white/35 border-white/75 shadow-[0_0_14px_rgba(255,255,255,0.5)]'
                                    : eclipse?.type === 'LUNAR'
                                        ? 'text-red-100 bg-red-900/70 border-red-400/60 shadow-[0_0_12px_rgba(220,38,38,0.55)]'
                                        : 'text-slate-100 bg-black/65 border-slate-200/40 hover:bg-white/20 shadow-[0_0_10px_rgba(226,232,240,0.22)]'
                                    }`}>{ui.moon}</div>
                            </Html>
                        </mesh>
                        {eclipse?.type === 'SOLAR' && (
                            <group position={[R_MOON_ORBIT, 0, 0]}>
                                <EclipseShadowCone type="SOLAR" />
                            </group>
                        )}
                    </group>

                    {/* Moon Orbit Trajectory (Relative to Earth) */}
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <ringGeometry args={[R_MOON_ORBIT - 0.08, R_MOON_ORBIT + 0.08, 64]} />
                        <meshStandardMaterial
                            color="#ffffff"
                            emissive="#ffffff"
                            emissiveIntensity={0.5}
                            opacity={0.5}
                            transparent
                            side={THREE.DoubleSide}
                        />
                    </mesh>
                </group>
            </group>

            {/* Earth Orbit Trajectory (Avg radius) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[auToVisual(1.0) - 0.45, auToVisual(1.0) + 0.45, 128]} />
                <meshStandardMaterial
                    color="#60a5fa"
                    emissive="#60a5fa"
                    emissiveIntensity={0.6}
                    opacity={0.6}
                    transparent
                    side={THREE.DoubleSide}
                />
            </mesh>

            <ambientLight intensity={0.25} />

            {/* Master Celestial Sky (Uniform Stars) */}
            {/* 1. Nakshatra Layer (High Res) */}
            {NAKSHATRAS_EN.map((key, i) => {
                const angleStep = (Math.PI * 2) / 27;
                const angle = (i + 0.5) * angleStep;
                const isSelected = i === activeNak;
                const data = NAKSHATRA_CONSTELLATIONS[key];
                const points = data?.points || [[0.5, 0.5]];
                const yogataras = data?.yogataras || [];

                return (
                    <group key={`sky-nak-${i}`} rotation={[0, angle, 0]}>
                        <group position={[R_VIS_CONSTELLATION, 0, 0]}>
                            <Constellation
                                points={points}
                                edges={data?.edges}
                                label={data?.label}
                                active={isSelected}
                                scale={44}
                                yogataras={yogataras}
                            />
                        </group>
                    </group>
                );
            })}
        </group>
    );
}

// --- NAVAGRAHA COMPONENTS ---

// Master visualization scale — changing this single value rescales the entire solar system
// (Ephemeris angles, rotation periods, and simulation speed are 100% independent of visual radii.)
const AU_SCALE = 310;
const auToVisual = (au) => AU_SCALE * Math.sqrt(au);

// Visual radii tuned so the Sun–Earth–Moon trio stands out unmistakably with zero orbital overlap
const R_EARTH = 15.0;               // Prominent hero Earth radius (clearly larger than inner planets)
const R_MOON = 5.4;                 // Prominent Moon radius for clear lunar phase viewing
const R_MOON_ORBIT = 31.0;          // Clean separation around Earth (zero Venus overlap at conjunction)
const R_NODE_ORBIT = R_MOON_ORBIT * 1.24; // Rahu/Ketu nodes just outside Moon's orbit (~38.4)
const R_SUN_VIS = 28.0;             // Largest hero body at the center

// Derived layout constants (all relative to Saturn's orbit ~957.3)
const R_SATURN_ORBIT = auToVisual(9.537);
const R_VIS_NAK = R_SATURN_ORBIT * 1.28;           // Nakshatra wheel — ~1225.4 units
const R_VIS_RASI = R_SATURN_ORBIT * 1.38;          // Rasi wheel — ~1321.1 units (clean concentric gap)
const R_VIS_CONSTELLATION = R_SATURN_ORBIT * 1.50; // Beams & Constellations — ~1436.0 units

const PLANET_DATA = [
    { id: 2, name: { en: "Mercury", te: "బుధుడు" }, color: "#9ca3af", relRadius: 0.3829, visRadius: 7.0, au: 0.387, rotationPeriod: 58.646 },       // Sidereal days
    { id: 3, name: { en: "Venus", te: "శుక్రుడు" }, color: "#fff7ed", relRadius: 0.9499, visRadius: 7.5, au: 0.723, rotationPeriod: -243.025 },     // Retrograde
    { id: 4, name: { en: "Mars", te: "కుజుడు" }, color: "#fb7185", relRadius: 0.5320, visRadius: 8.0, au: 1.524, rotationPeriod: 1.025957 },
    { id: 5, name: { en: "Jupiter", te: "గురుడు" }, color: "#fbbf24", relRadius: 11.209, visRadius: 19.0, au: 5.203, rotationPeriod: 0.41354 },
    { id: 6, name: { en: "Saturn", te: "శని" }, color: "#fcd34d", relRadius: 9.449, visRadius: 16.0, au: 9.537, rotationPeriod: 0.44401, ring: true }
];

function PlanetOrbit({ data, ephemeris, ephemerisRef, lang, map, simJDRef, onFocus, targetsRef, focusTarget }) {
    const meshRef = useRef();
    const { au, color, relRadius, visRadius, ring, name, rotationPeriod, id } = data;
    const distance = auToVisual(au);
    const targetKey = `planet_${id}`;

    // Register mesh ref for camera tracking & deterministic 60Hz orbit + rotation sync to simJD
    useFrame(() => {
        if (meshRef.current) {
            if (targetsRef?.current) targetsRef.current[targetKey] = meshRef.current;
            const liveEphemeris = ephemerisRef?.current?.[id] || ephemeris;
            if (liveEphemeris) {
                const angle = THREE.MathUtils.degToRad(liveEphemeris.long);
                const x = distance * Math.cos(angle);
                const z = -distance * Math.sin(angle);
                meshRef.current.position.set(x, 0, z);

                // Deterministic sidereal axial rotation synchronized to simulation JD (J2000 epoch)
                if (simJDRef && rotationPeriod) {
                    meshRef.current.rotation.y = ((simJDRef.current - 2451545.0) / rotationPeriod) * (Math.PI * 2);
                }
            }
        }
    });

    const displayRadius = visRadius ?? R_EARTH * relRadius;
    const handleClick = (e) => { if (e?.stopPropagation) e.stopPropagation(); onFocus?.(`PLANET_${id}`); };
    const isActive3D = focusTarget === `PLANET_${id}`;

    return (
        <group>
            {/* Orbit Path */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[distance - 0.45, distance + 0.45, 128]} />
                <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} opacity={0.52} transparent side={THREE.DoubleSide} />
            </mesh>

            {/* Fading motion trail for fast inner planets */}
            {id <= 4 && ephemeris && (
                <OrbitalTrail
                    radius={distance}
                    angleDeg={ephemeris.long}
                    arcDeg={id === 2 ? 52 : id === 3 ? 38 : 28}
                    color={color}
                    opacity={0.75}
                />
            )}

            {/* Planet Mesh */}
            <mesh ref={meshRef} onClick={handleClick}>
                <sphereGeometry args={[displayRadius, 32, 32]} />
                <meshStandardMaterial
                    map={map}
                    color={map ? "#ffffff" : color}
                    roughness={1.0}
                    metalness={0.0}
                    emissive={color}
                    emissiveIntensity={0.05}
                />

                {ring && (
                    <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <ringGeometry args={[displayRadius * 1.24, displayRadius * 2.27, 64]} />
                        <meshStandardMaterial color={color} opacity={0.6} transparent side={THREE.DoubleSide} />
                    </mesh>
                )}

                {/* Label scaled proportionally to body radius */}
                <Html
                    position={[0, displayRadius + Math.max(2.6, displayRadius * 0.26), 0]}
                    center
                    distanceFactor={Math.min(380, Math.max(220, 190 + displayRadius * 9))}
                    zIndexRange={[100, 0]}
                >
                    <div
                        onClick={handleClick}
                        className={`${displayRadius > 10 ? 'text-[14px] px-3 py-0.5' : 'text-[13px] px-2.5 py-0.5'} rounded-full backdrop-blur-md border tracking-[0.12em] uppercase font-sans whitespace-nowrap font-semibold cursor-pointer transition-all ${isActive3D ? 'text-white bg-white/25 border-white/60 shadow-[0_0_12px_rgba(255,255,255,0.4)]' : 'text-white/90 bg-black/60 border-white/20 hover:bg-white/20'}`}
                    >
                        {name[lang] || name.en}
                    </div>
                </Html>
            </mesh>
        </group>
    );
}

function LunarNodes({ nodePos, nodePosRef, lang, onFocus, focusTarget, targetsRef }) {
    const rahuGroupRef = useRef();
    const ketuGroupRef = useRef();
    const rahuLabel = lang === 'te' ? "రాహు" : "Rahu";
    const ketuLabel = lang === 'te' ? "కేతు" : "Ketu";

    useFrame(() => {
        const live = nodePosRef?.current || nodePos;
        if (rahuGroupRef.current && live) {
            rahuGroupRef.current.rotation.y = THREE.MathUtils.degToRad(live.rahu);
        }
        if (ketuGroupRef.current && live) {
            ketuGroupRef.current.rotation.y = THREE.MathUtils.degToRad(live.ketu);
        }
    });

    return (
        <group>
            {/* Rahu */}
            <group ref={rahuGroupRef} rotation={[0, THREE.MathUtils.degToRad(nodePos.rahu), 0]}>
                <group position={[R_NODE_ORBIT, 0, 0]}>
                    <mesh ref={(el) => { if (targetsRef?.current) targetsRef.current.rahu = el; }} rotation={[Math.PI / 2, 0, 0]} onClick={(e) => { e.stopPropagation(); onFocus?.('RAHU'); }}>
                        <torusGeometry args={[1.7, 0.45, 12, 24]} />
                        <meshStandardMaterial color="#4ade80" emissive="#4ade80" emissiveIntensity={2} />
                    </mesh>
                    <Html position={[0, 4.4, 0]} center distanceFactor={135}>
                        <div onClick={() => onFocus?.('RAHU')} className={`text-[11px] font-sans tracking-[0.12em] uppercase font-semibold px-2 py-0.5 rounded cursor-pointer transition-all ${focusTarget === 'RAHU' ? 'text-emerald-200 bg-emerald-500/30 border border-emerald-400/60 shadow-[0_0_10px_rgba(74,222,128,0.5)]' : 'text-emerald-400 bg-black/70 hover:bg-emerald-900/40'}`}>{rahuLabel}</div>
                    </Html>
                </group>
            </group>
            {/* Ketu */}
            <group ref={ketuGroupRef} rotation={[0, THREE.MathUtils.degToRad(nodePos.ketu), 0]}>
                <group position={[R_NODE_ORBIT, 0, 0]}>
                    <mesh ref={(el) => { if (targetsRef?.current) targetsRef.current.ketu = el; }} rotation={[Math.PI / 2, 0, 0]} onClick={(e) => { e.stopPropagation(); onFocus?.('KETU'); }}>
                        <torusGeometry args={[1.7, 0.45, 12, 24]} />
                        <meshStandardMaterial color="#f87171" emissive="#f87171" emissiveIntensity={2} />
                    </mesh>
                    <Html position={[0, 4.4, 0]} center distanceFactor={135}>
                        <div onClick={() => onFocus?.('KETU')} className={`text-[11px] font-sans tracking-[0.12em] uppercase font-semibold px-2 py-0.5 rounded cursor-pointer transition-all ${focusTarget === 'KETU' ? 'text-rose-200 bg-rose-500/30 border border-rose-400/60 shadow-[0_0_10px_rgba(248,113,113,0.5)]' : 'text-rose-400 bg-black/70 hover:bg-rose-900/40'}`}>{ketuLabel}</div>
                    </Html>
                </group>
            </group>
        </group>
    );
}

const HelpIcon = ({ text }) => (
    <Tooltip>
        <TooltipTrigger asChild>
            <button className="inline-flex ml-2 outline-none focus:ring-0 cursor-pointer">
                <svg className="w-5 h-5 text-yellow-500 hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </button>
        </TooltipTrigger>
        <TooltipContent side="left" className="w-64 p-3 bg-neutral-900 border-white/10 text-white/90">
            {text}
        </TooltipContent>
    </Tooltip>
);

const DataBox = ({ label, value, until, color, help, ui, subtitle, pada, isActive = false, onHover, onLeave, onClick }) => (
    <div
        onMouseEnter={onHover}
        onMouseLeave={onLeave}
        onClick={onClick}
        className={`min-w-0 flex flex-col justify-start group/box rounded-lg transition-colors ${onClick ? 'cursor-pointer -m-1.5 p-1.5 hover:bg-white/[0.05]' : ''} ${isActive ? 'bg-primary/10 ring-1 ring-primary/40' : ''}`}
    >
        <div className="flex items-center justify-between gap-1 mb-1">
            {help ? (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <div className="flex items-center gap-1.5 cursor-help group/label min-w-0">
                            <div className="text-[10.5px] text-white/50 group-hover/label:text-white/90 transition-colors uppercase tracking-[0.11em] font-medium whitespace-nowrap truncate">{label}</div>
                            <svg className="w-3.5 h-3.5 shrink-0 text-yellow-500/45 group-hover/label:text-yellow-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="w-60 p-3 bg-neutral-900 border-white/15 text-white/90 text-xs font-sans leading-relaxed z-50">
                        {help}
                    </TooltipContent>
                </Tooltip>
            ) : (
                <div className="text-[10.5px] text-white/50 uppercase tracking-[0.11em] font-medium truncate">{label}</div>
            )}
        </div>
        <div className={`text-[15px] font-semibold tracking-tight leading-snug ${color}`}>{value}</div>
        {pada && (
            <div className="mt-1.5 flex items-center gap-2">
                <div className="flex gap-1 flex-1 max-w-[112px]" aria-label={`Pada ${pada} of 4`}>
                    {[1, 2, 3, 4].map((p) => (
                        <div
                            key={p}
                            className={`h-1 flex-1 rounded-full transition-colors ${p === pada ? 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.6)]' : 'bg-white/15'}`}
                        />
                    ))}
                </div>
                <span className="text-[10px] font-semibold text-yellow-300/90 uppercase tracking-[0.08em] tabular-nums shrink-0">
                    {subtitle}
                </span>
            </div>
        )}
        {until && ui && (
            <div className="text-[11px] text-white/45 mt-1 font-normal tabular-nums">
                {ui.untilPre} {until}{ui.untilPost}
            </div>
        )}
    </div>
);

const MiniStat = ({ label, value, color, help }) => (
    <div className="text-center group/mini font-sans">
        <div className="flex items-center justify-center gap-1 mb-1">
            <span className="text-lg text-white/50 uppercase tracking-widest font-semibold">{label}</span>
            {help && <HelpIcon text={help} />}
        </div>
        <div className={`text-lg font-sans tabular-nums uppercase ${color}`}>{value}</div>
    </div>
);

export default function Panchaangam() {
    const [data, setData] = useState({
        date: '...',
        maasam: '...',
        amantha: '...',
        purnimantha: '...',
        tithi: '...',
        paksha: '...',
        nakshatra: '...',
        pada: 1,
        moonActiveNakIdx: null,
        moonActivePada: null,
        grahaLongs: {},
        janmaRasi: '...',
        janmaRasiIdx: 0,
        jupiterRasi: '...',
        jupiterRasiIdx: 0,
        rasi: '...',
        varam: '...',
        samvathsaram: '...',
        yoga: '...',
        karana: '...',
        sun: 0,
        moon: 0,
        elong: 0,
        ayanamsa: 0,
        ayanam: '...',
        lagnamLong: 0,
        sunrise: '---',
        sunset: '---',
        moonrise: '---',
        moonset: '---',
        nakshatraUntil: '...',
        tithiUntil: '...',
        yogaUntil: '...',
        karanaUntil: '...',
        eclipse: null
    });
    const [paused, setPaused] = useState(false);
    const [speed, setSpeed] = useState(1 / 86400); // Default to Real Time
    const [ready, setReady] = useState(false);
    const getTabFromSlug = (slug) => {
        if (!slug) return 'panchaangam';
        const s = slug.toLowerCase().trim().replace(/_/g, '-');
        if (s === 'glance' || s === 'at-a-glance') return 'glance';
        if (s === 'funfacts' || s === 'fun-facts') return 'funfacts';
        return 'panchaangam';
    };

    const getSlugFromTab = (tab) => {
        if (tab === 'glance') return 'at-a-glance';
        if (tab === 'funfacts') return 'fun-facts';
        return '';
    };

    const getInitialTab = () => {
        try {
            const searchParams = new URLSearchParams(window.location.search);
            const searchTab = searchParams.get('tab');
            if (searchTab) return getTabFromSlug(searchTab);
            const hash = window.location.hash;
            const qIdx = hash.indexOf('?');
            if (qIdx !== -1) {
                const hashParams = new URLSearchParams(hash.slice(qIdx));
                const hashTab = hashParams.get('tab');
                if (hashTab) return getTabFromSlug(hashTab);
            }
        } catch (_) { }
        return 'panchaangam';
    };

    const [activeTab, setActiveTab] = useState(getInitialTab);
    const [expandedLimb, setExpandedLimb] = useState(null);
    const [isPanelVisible, setIsPanelVisible] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
    );
    const [isDesktop, setIsDesktop] = useState(() =>
        typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
    );
    const DEFAULT_PANEL_WIDTH_PX = 410;
    const DEFAULT_SHEET_HEIGHT_VH = 52;
    const MIN_PANEL_WIDTH_PX = 280;
    const MIN_CANVAS_WIDTH_PX = 280;
    const MIN_SHEET_HEIGHT_VH = 22;
    const MAX_SHEET_HEIGHT_VH = 82;

    const clampPanelWidth = (widthPx, containerWidth = window.innerWidth) => {
        const dividerW = 8;
        const maxW = Math.max(MIN_PANEL_WIDTH_PX, containerWidth - MIN_CANVAS_WIDTH_PX - dividerW);
        return Math.round(Math.max(MIN_PANEL_WIDTH_PX, Math.min(maxW, widthPx)));
    };

    const clampSheetHeight = (vh, containerHeight = window.innerHeight) => {
        const safeH = Math.max(containerHeight, 1);
        const minVhFromPx = (160 / safeH) * 100;
        const maxVhFromPx = ((safeH - 160) / safeH) * 100;
        const minVh = Math.max(MIN_SHEET_HEIGHT_VH, minVhFromPx);
        const maxVh = Math.min(MAX_SHEET_HEIGHT_VH, Math.max(minVh, maxVhFromPx));
        return Math.max(minVh, Math.min(maxVh, vh));
    };

    const splitContainerRef = useRef(null);
    const activeDragCleanupRef = useRef(null);
    const contextRestoreTimerRef = useRef(null);
    const canvasCleanupRef = useRef(null);
    const [canvasKey, setCanvasKey] = useState(0);
    const [contextLost, setContextLost] = useState(false);
    const [panelWidthPx, setPanelWidthPx] = useState(DEFAULT_PANEL_WIDTH_PX);
    const [sheetHeightVh, setSheetHeightVh] = useState(DEFAULT_SHEET_HEIGHT_VH);
    const [isDraggingPanel, setIsDraggingPanel] = useState(false);

    useEffect(() => {
        return () => {
            if (contextRestoreTimerRef.current) {
                window.clearTimeout(contextRestoreTimerRef.current);
            }
            canvasCleanupRef.current?.();
        };
    }, []);

    useEffect(() => {
        const onResize = () => {
            const desktop = window.innerWidth >= 1024;
            setIsDesktop(desktop);
            const rect = splitContainerRef.current?.getBoundingClientRect();
            if (desktop) {
                setPanelWidthPx(prev => clampPanelWidth(prev, rect?.width || window.innerWidth));
            } else {
                setSheetHeightVh(prev => clampSheetHeight(prev, rect?.height || window.innerHeight));
            }
        };
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    useEffect(() => {
        return () => {
            activeDragCleanupRef.current?.();
        };
    }, []);

    const handlePanelResizeStart = (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        activeDragCleanupRef.current?.();

        const dividerEl = e.currentTarget;
        const pointerId = e.pointerId;
        const rect = splitContainerRef.current?.getBoundingClientRect() || {
            left: 0,
            top: 0,
            right: window.innerWidth,
            bottom: window.innerHeight,
            width: window.innerWidth,
            height: window.innerHeight,
        };
        const desktop = window.innerWidth >= 1024;
        const grabOffset = desktop
            ? e.clientX - (rect.left + panelWidthPx)
            : e.clientY - (rect.bottom - (sheetHeightVh / 100) * rect.height);

        const prevCursor = document.body.style.cursor;
        const prevUserSelect = document.body.style.userSelect;
        document.body.style.cursor = desktop ? 'col-resize' : 'row-resize';
        document.body.style.userSelect = 'none';
        setIsDraggingPanel(true);

        try {
            dividerEl.setPointerCapture(pointerId);
        } catch {
            // Pointer capture may fail on synthetic events; window listeners still handle drag.
        }

        let rafId = null;
        let pendingValue = null;

        const flushUpdate = () => {
            rafId = null;
            if (pendingValue === null) return;
            const nextVal = pendingValue;
            pendingValue = null;
            if (desktop) {
                setPanelWidthPx(nextVal);
            } else {
                setSheetHeightVh(nextVal);
            }
        };

        const onPointerMove = (moveEvent) => {
            if (desktop) {
                pendingValue = clampPanelWidth(moveEvent.clientX - rect.left - grabOffset, rect.width);
            } else {
                const nextPanelHeightPx = rect.bottom - (moveEvent.clientY - grabOffset);
                pendingValue = clampSheetHeight((nextPanelHeightPx / Math.max(rect.height, 1)) * 100, rect.height);
            }
            if (rafId === null) {
                rafId = window.requestAnimationFrame(flushUpdate);
            }
        };

        const cleanup = () => {
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }
            if (pendingValue !== null) {
                if (desktop) {
                    setPanelWidthPx(pendingValue);
                } else {
                    setSheetHeightVh(pendingValue);
                }
                pendingValue = null;
            }
            setIsDraggingPanel(false);
            document.body.style.cursor = prevCursor;
            document.body.style.userSelect = prevUserSelect;
            try {
                if (dividerEl.hasPointerCapture?.(pointerId)) {
                    dividerEl.releasePointerCapture(pointerId);
                }
            } catch {
                // Ignore if already released.
            }
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', cleanup);
            window.removeEventListener('pointercancel', cleanup);
            window.removeEventListener('blur', cleanup);
            if (activeDragCleanupRef.current === cleanup) {
                activeDragCleanupRef.current = null;
            }
        };

        activeDragCleanupRef.current = cleanup;
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', cleanup);
        window.addEventListener('pointercancel', cleanup);
        window.addEventListener('blur', cleanup);
    };

    const handlePanelResizeReset = () => {
        const rect = splitContainerRef.current?.getBoundingClientRect();
        if (window.innerWidth >= 1024) {
            setPanelWidthPx(clampPanelWidth(DEFAULT_PANEL_WIDTH_PX, rect?.width || window.innerWidth));
        } else {
            setSheetHeightVh(clampSheetHeight(DEFAULT_SHEET_HEIGHT_VH, rect?.height || window.innerHeight));
        }
    };

    const handlePanelResizeKeyDown = (e) => {
        const step = e.shiftKey ? (isDesktop ? 64 : 8) : (isDesktop ? 24 : 3);
        const rect = splitContainerRef.current?.getBoundingClientRect();
        if (isDesktop) {
            const containerW = rect?.width || window.innerWidth;
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setPanelWidthPx(prev => clampPanelWidth(prev - step, containerW));
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setPanelWidthPx(prev => clampPanelWidth(prev + step, containerW));
            } else if (e.key === 'Home') {
                e.preventDefault();
                setPanelWidthPx(MIN_PANEL_WIDTH_PX);
            } else if (e.key === 'End') {
                e.preventDefault();
                setPanelWidthPx(clampPanelWidth(containerW, containerW));
            }
        } else {
            const containerH = rect?.height || window.innerHeight;
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSheetHeightVh(prev => clampSheetHeight(prev + step, containerH));
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSheetHeightVh(prev => clampSheetHeight(prev - step, containerH));
            } else if (e.key === 'Home') {
                e.preventDefault();
                setSheetHeightVh(clampSheetHeight(0, containerH));
            } else if (e.key === 'End') {
                e.preventDefault();
                setSheetHeightVh(clampSheetHeight(100, containerH));
            }
        }
    };
    // Focus Helpers (supports Earth, Sun, Moon, Rahu, Ketu, Planets, Tithi, Padas, Rasis, Nakshatras)
    const toFocusSlug = (name) => name.toLowerCase().trim().replace(/\s+/g, '-');

    const getTargetFromSlug = (slug) => {
        if (!slug) return 'EARTH';
        const s = slug.toLowerCase().trim();
        const normalized = s.replace(/_/g, '-');
        if (normalized === 'earth') return 'EARTH';
        if (normalized === 'moon') return 'MOON';
        if (normalized === 'sun') return 'SUN';
        if (normalized === 'rahu') return 'RAHU';
        if (normalized === 'ketu') return 'KETU';
        if (normalized === 'tithi') return 'TITHI';

        // Pada mapping (pada-1 .. pada-4)
        const padaMatch = normalized.match(/^pada-([1-4])$/);
        if (padaMatch) return `PADA_${padaMatch[1]}`;

        // Planet mapping
        const pMap = {
            'mercury': 'PLANET_2',
            'venus': 'PLANET_3',
            'mars': 'PLANET_4',
            'jupiter': 'PLANET_5',
            'saturn': 'PLANET_6'
        };
        if (pMap[normalized]) return pMap[normalized];

        // Rasi mapping (e.g. aries, virgo, sagittarius, or rasi-virgo)
        const rasiCandidate = normalized.replace(/^rasi-/, '');
        const rasiIdx = RASIS_EN.findIndex(name => toFocusSlug(name) === rasiCandidate);
        if (rasiIdx !== -1) return `RASI_${rasiIdx}`;

        // Nakshatra mapping (e.g. ashwini, uttara-phalguni, or nak-uttara-phalguni)
        const nakCandidate = normalized.replace(/^nak(shatra)?-/, '');
        const nakIdx = NAKSHATRAS_EN.findIndex(name => toFocusSlug(name) === nakCandidate);
        if (nakIdx !== -1) return `NAK_${nakIdx}`;

        return 'EARTH';
    };

    const getSlugFromTarget = (target) => {
        if (!target || target === 'EARTH') return '';
        if (target === 'SUN') return 'sun';
        if (target === 'MOON') return 'moon';
        if (target === 'RAHU') return 'rahu';
        if (target === 'KETU') return 'ketu';
        if (target === 'TITHI') return 'tithi';

        if (target.startsWith('PADA_')) {
            return `pada-${target.split('_')[1]}`;
        }
        if (target.startsWith('RASI_')) {
            const idx = parseInt(target.split('_')[1], 10);
            return RASIS_EN[idx] ? toFocusSlug(RASIS_EN[idx]) : '';
        }
        if (target.startsWith('NAK_')) {
            const idx = parseInt(target.split('_')[1], 10);
            return NAKSHATRAS_EN[idx] ? toFocusSlug(NAKSHATRAS_EN[idx]) : '';
        }
        if (target.startsWith('PLANET_')) {
            const id = parseInt(target.split('_')[1]);
            const p = PLANET_DATA.find(p => p.id === id);
            return p ? p.name.en.toLowerCase() : '';
        }
        return '';
    };

    // Initialize from URL query string or hash query (defaults to Earth)
    const getInitialFocus = () => {
        try {
            const searchParams = new URLSearchParams(window.location.search);
            const searchFocus = searchParams.get('focus');
            if (searchFocus) {
                return getTargetFromSlug(searchFocus);
            }
            const hash = window.location.hash;
            const qIdx = hash.indexOf('?');
            if (qIdx !== -1) {
                const hashParams = new URLSearchParams(hash.slice(qIdx));
                const hashFocus = hashParams.get('focus');
                if (hashFocus) {
                    return getTargetFromSlug(hashFocus);
                }
            }
        } catch (_) { }
        return 'EARTH';
    };

    const VIEW_PRESET_CONFIGS = {
        'chakra': { position: [0, 2480, 190], target: [0, 0, 0], focus: 'SUN' },
        'solar': { position: [0, 420, 670], target: [0, 0, 0], focus: 'SUN' },
        'earth-moon': { position: [0, 72, 112], followTarget: 'EARTH', focus: 'EARTH' },
    };

    const getViewSlugFromUrl = () => {
        try {
            const normalizeView = (raw) => {
                if (!raw) return '';
                const v = raw.toLowerCase().trim().replace(/_/g, '-');
                return VIEW_PRESET_CONFIGS[v] ? v : '';
            };
            const searchView = normalizeView(new URLSearchParams(window.location.search).get('view'));
            if (searchView) return searchView;
            const hash = window.location.hash;
            const qIdx = hash.indexOf('?');
            if (qIdx !== -1) {
                const hashView = normalizeView(new URLSearchParams(hash.slice(qIdx)).get('view'));
                if (hashView) return hashView;
            }
        } catch (_) { }
        return '';
    };

    const getInitialViewPreset = () => {
        const slug = getViewSlugFromUrl();
        if (!slug) return null;
        return { id: slug, ...VIEW_PRESET_CONFIGS[slug], stamp: Date.now() };
    };

    const [cameraTarget, setCameraTarget] = useState(getInitialFocus);
    const [selectedEntity, setSelectedEntity] = useState(null);
    const [siderealModalOpen, setSiderealModalOpen] = useState(false);
    const [siderealModalPlanet, setSiderealModalPlanet] = useState('venus');
    const [moonCycleModalOpen, setMoonCycleModalOpen] = useState(false);
    const [highlightedLimb, setHighlightedLimb] = useState(null);
    const [showLegend, setShowLegend] = useState(false);
    const [viewPreset, setViewPreset] = useState(getInitialViewPreset);
    const handleSceneSelect = useCallback((target) => {
        setCameraTarget(target);
        if (
            target &&
            (target === 'SUN' ||
                target === 'MOON' ||
                target === 'EARTH' ||
                target === 'RAHU' ||
                target === 'KETU' ||
                target.startsWith('PLANET_') ||
                target.startsWith('RASI_') ||
                target.startsWith('NAK_'))
        ) {
            setSelectedEntity(target);
        }
    }, []);
    const handleOpenSiderealModal = useCallback((planetId = 'venus') => {
        setSiderealModalPlanet(planetId);
        setSiderealModalOpen(true);
    }, []);
    const presetStampRef = useRef(1);
    const handleZoomToZodiac = useCallback((target) => {
        if (!target) return;
        presetStampRef.current += 1;
        setCameraTarget(target);
        setViewPreset({ id: 'zodiac-zoom', zodiacTarget: target, tight: true, stamp: presetStampRef.current });
        // On narrow mobile screens the popup covers most of the 3D view; dismiss it so the zoomed wedge is visible
        if (typeof window !== 'undefined' && window.innerWidth < 640) {
            setSelectedEntity(null);
        }
    }, []);
    const triggerPreset = useCallback((id, config) => {
        if (config.focus) setCameraTarget(config.focus);
        setViewPreset({ id, ...config, stamp: Date.now() });
    }, []);

    // 1. Sync focus, detail-box tab, and quick view preset state to URL (UI -> URL)
    // Uses history.pushState so browser Back/Forward works cleanly.
    const hasMountedUrlSyncRef = useRef(false);
    useEffect(() => {
        const focusSlug = getSlugFromTarget(cameraTarget);
        const tabSlug = getSlugFromTab(activeTab);
        const viewSlug = viewPreset?.id && VIEW_PRESET_CONFIGS[viewPreset.id] ? viewPreset.id : '';
        const searchParams = new URLSearchParams(window.location.search);
        const currentSearchFocus = searchParams.get('focus') || '';
        const currentSearchTab = searchParams.get('tab') || '';
        const currentSearchView = searchParams.get('view') || '';

        const hash = window.location.hash;
        const qIdx = hash.indexOf('?');
        const baseHash = qIdx !== -1 ? hash.slice(0, qIdx) : hash;
        const hashParams = new URLSearchParams(qIdx !== -1 ? hash.slice(qIdx) : '');
        const currentHashFocus = hashParams.get('focus') || '';
        const currentHashTab = hashParams.get('tab') || '';
        const currentHashView = hashParams.get('view') || '';

        const unchanged =
            currentSearchFocus === focusSlug &&
            currentSearchTab === tabSlug &&
            currentSearchView === viewSlug &&
            !currentHashFocus &&
            !currentHashTab &&
            !currentHashView;
        if (unchanged) {
            hasMountedUrlSyncRef.current = true;
            return;
        }

        if (focusSlug) {
            searchParams.set('focus', focusSlug);
        } else {
            searchParams.delete('focus');
        }
        if (tabSlug) {
            searchParams.set('tab', tabSlug);
        } else {
            searchParams.delete('tab');
        }
        if (viewSlug) {
            searchParams.set('view', viewSlug);
        } else {
            searchParams.delete('view');
        }

        const qs = searchParams.toString();
        const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${baseHash}`;
        if (hasMountedUrlSyncRef.current) {
            window.history.pushState(null, '', nextUrl);
        } else {
            hasMountedUrlSyncRef.current = true;
            window.history.replaceState(null, '', nextUrl);
        }
    }, [cameraTarget, activeTab, viewPreset]);

    // 2. Listen for URL changes (URL -> UI)
    useEffect(() => {
        const handleUrlChange = () => {
            setCameraTarget(getInitialFocus());
            setActiveTab(getInitialTab());
            setViewPreset(getInitialViewPreset());
        };
        window.addEventListener('hashchange', handleUrlChange);
        window.addEventListener('popstate', handleUrlChange);
        return () => {
            window.removeEventListener('hashchange', handleUrlChange);
            window.removeEventListener('popstate', handleUrlChange);
        };
    }, []);
    const [location, setLocation] = useState({
        name: 'Hyderabad, Telangana, India',
        cityName: 'Hyderabad',
        stateName: 'Telangana',
        countryName: 'India',
        countryCode: 'IN',
        lat: 17.3850,
        lon: 78.4867,
        alt: 0,
        timezone: 'Asia/Kolkata'
    });
    const [cityQuery, setCityQuery] = useState('');
    const [cityResults, setCityResults] = useState([]);
    const [isLocating, setIsLocating] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const celestialRefs = useRef({ earth: null, moon: null });
    const searchInputRef = useRef(null);
    const [speedInput, setSpeedInput] = useState('1');
    const [speedUnit, setSpeedUnit] = useState('sec');
    const [isInputFocused, setIsInputFocused] = useState(false);

    const nowJD = toJD(Date.now());
    const [anchorJD, setAnchorJD] = useState(nowJD);
    const anchorDateStr = fromJD(anchorJD).toISOString().slice(0, 10);

    // Speed Constraints (Days per Second) — supports forward (+) and backward (-) simulation
    const MIN_SPEED = 1 / 86400; // Real Time (1 sec = 1 sec)
    const MAX_SPEED = 365;       // 1 Year per second
    const isRealTimeRate = Math.abs(speed - MIN_SPEED) <= MIN_SPEED * 0.15;
    const isAtCurrentTime = Math.abs((data.simJD ?? anchorJD) - toJD(Date.now())) <= 2 / 1440; // within ±2 minutes of now
    const isTrulyLive = !paused && isRealTimeRate && isAtCurrentTime;

    // Helper to map bidirectional slider value (-100..100) to signed speed (Logarithmic)
    const sliderToSpeed = (val) => {
        if (Math.abs(val) < 0.05) return MIN_SPEED;
        const sign = val < 0 ? -1 : 1;
        const mag = Math.min(100, Math.abs(val));
        if (mag >= 100) return sign * MAX_SPEED;
        const minLog = Math.log(MIN_SPEED);
        const maxLog = Math.log(MAX_SPEED);
        const scale = (maxLog - minLog) / 100;
        return sign * Math.exp(minLog + scale * mag);
    };

    // Helper to map signed speed to bidirectional slider value (-100..100)
    const speedToSlider = (s) => {
        const sign = s < 0 ? -1 : 1;
        const absS = Math.abs(s);
        if (absS <= MIN_SPEED) return s < 0 ? -0.1 : 0;
        if (absS >= MAX_SPEED) return sign * 100;
        const minLog = Math.log(MIN_SPEED);
        const maxLog = Math.log(MAX_SPEED);
        return sign * (((Math.log(absS) - minLog) / (maxLog - minLog)) * 100);
    };

    const formatSpeed = (s) => {
        if (Math.abs(s - MIN_SPEED) <= MIN_SPEED * 0.15) return UI_STRINGS[lang].realTime;
        const signPrefix = s < 0 ? '-' : '';
        const absS = Math.abs(s);

        const units = [
            { val: 365, label: UI_STRINGS[lang].year, mult: 1 / 365 },
            { val: 30, label: UI_STRINGS[lang].month, mult: 1 / 30 },
            { val: 1, label: UI_STRINGS[lang].day },
            { val: 1 / 24, label: UI_STRINGS[lang].hour, mult: 24 },
            { val: 1 / 1440, label: UI_STRINGS[lang].min, mult: 1440 },
            { val: 1 / 86400, label: UI_STRINGS[lang].sec, mult: 86400 }
        ];

        for (let unit of units) {
            if (absS >= unit.val) {
                const val = absS * (unit.mult || 1);
                return `${signPrefix}${val.toFixed(1).replace(/\.0$/, '')} ${unit.label} / ${UI_STRINGS[lang].sec}`;
            }
        }
        return `${signPrefix}${absS.toFixed(3)} ${UI_STRINGS[lang].day} / ${UI_STRINGS[lang].sec}`; // Fallback
    };

    useEffect(() => {
        let isMounted = true;
        const init = async () => {
            try {
                await swe.initSwissEph();
                swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
                if (isMounted) setReady(true);
            } catch (e) {
                console.error("Failed to initialize Swiss Ephemeris:", e);
            }
        };
        init();
        return () => { isMounted = false; };
    }, []);

    // Sync input components when speed changes (via slider or external), preserving sign for reverse
    useEffect(() => {
        if (isInputFocused) return;
        const absSpeed = Math.abs(speed);
        const signPrefix = speed < 0 ? '-' : '';
        const units = [
            { id: 'yr', val: 365 },
            { id: 'mo', val: 30 },
            { id: 'day', val: 1 },
            { id: 'hr', val: 1 / 24 },
            { id: 'min', val: 1 / 1440 },
            { id: 'sec', val: 1 / 86400 }
        ];
        for (let u of units) {
            if (absSpeed >= u.val * 0.99) {
                const val = (absSpeed / u.val).toFixed(2).replace(/\.?0+$/, '');
                setSpeedInput(`${signPrefix}${val}`);
                setSpeedUnit(u.id);
                break;
            }
        }
    }, [speed, isInputFocused]);

    // Ref to cache the lazy-loaded country-state-city module
    const geoModuleRef = useRef(null);
    const [geoLoading, setGeoLoading] = useState(false);

    useEffect(() => {
        if (cityQuery.length <= 2) {
            setCityResults([]);
            return;
        }

        let cancelled = false;

        const doSearch = async () => {
            try {
                // Lazy-load country-state-city on first search
                if (!geoModuleRef.current) {
                    setGeoLoading(true);
                    const mod = await import('country-state-city');
                    geoModuleRef.current = {
                        City: mod.City,
                        State: mod.State,
                        Country: mod.Country,
                    };
                    setGeoLoading(false);
                }

                if (cancelled) return;

                const { City, State, Country } = geoModuleRef.current;
                const query = cityQuery.toLowerCase();
                const allCities = City.getAllCities();
                const matches = [];

                for (let i = 0; i < allCities.length && matches.length < 10; i++) {
                    const city = allCities[i];
                    if (city.name.toLowerCase().includes(query)) {
                        const stateObj = State.getStateByCodeAndCountry(city.stateCode, city.countryCode);
                        const countryObj = Country.getCountryByCode(city.countryCode);
                        matches.push({
                            ...city,
                            stateName: stateObj?.name || city.stateCode,
                            countryName: countryObj?.name || city.countryCode,
                            timezone: tzlookup(parseFloat(city.latitude), parseFloat(city.longitude))
                        });
                    }
                }
                if (!cancelled) setCityResults(matches);
            } catch (e) {
                console.error("City search error:", e);
                if (!cancelled) {
                    setCityResults([]);
                    setGeoLoading(false);
                }
            }
        };

        doSearch();
        return () => { cancelled = true; };
    }, [cityQuery]);

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                const tz = tzlookup(latitude, longitude);

                setLocation({
                    name: "Current Location",
                    isCurrentLocation: true,
                    lat: latitude,
                    lon: longitude,
                    alt: position.coords.altitude || 0,
                    timezone: tz
                });
                setIsLocating(false);
            },
            (error) => {
                console.error("Geolocation error:", error);
                setIsLocating(false);
                alert("Could not fetch location. Please enter manually.");
            }
        );
    };

    const [lang, setLang] = useState('en');

    const getTutorialFromUrl = () => {
        try {
            const checkParams = (params) => {
                const raw = (params.get('tutorial') || params.get('tour') || '').toLowerCase().trim();
                return ['1', 'true', 'open', 'yes'].includes(raw);
            };
            if (checkParams(new URLSearchParams(window.location.search))) return true;
            const hash = window.location.hash;
            const qIdx = hash.indexOf('?');
            if (qIdx !== -1 && checkParams(new URLSearchParams(hash.slice(qIdx)))) return true;
        } catch {
            // Ignore malformed URLs
        }
        return false;
    };

    const [showTutorial, setShowTutorial] = useState(() => {
        if (typeof window !== 'undefined' && getTutorialFromUrl()) return true;
        try {
            return window.localStorage.getItem('panchaangam_tutorial_seen_v1') !== '1';
        } catch {
            return false;
        }
    });

    const hasMountedTutorialSyncRef = useRef(false);
    useEffect(() => {
        const searchParams = new URLSearchParams(window.location.search);
        const currentRaw = (searchParams.get('tutorial') || searchParams.get('tour') || '').toLowerCase().trim();
        const isCurrentOpen = ['1', 'true', 'open', 'yes'].includes(currentRaw);

        const hash = window.location.hash;
        const qIdx = hash.indexOf('?');
        const baseHash = qIdx !== -1 ? hash.slice(0, qIdx) : hash;
        const hashParams = new URLSearchParams(qIdx !== -1 ? hash.slice(qIdx) : '');
        const hasHashTutorial = hashParams.has('tutorial') || hashParams.has('tour');

        if (isCurrentOpen === showTutorial && !searchParams.has('tour') && !hasHashTutorial) {
            hasMountedTutorialSyncRef.current = true;
            return;
        }

        searchParams.delete('tour');
        if (showTutorial) {
            searchParams.set('tutorial', '1');
        } else {
            searchParams.delete('tutorial');
        }

        const qs = searchParams.toString();
        const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${baseHash}`;
        if (hasMountedTutorialSyncRef.current) {
            window.history.pushState(null, '', nextUrl);
        } else {
            hasMountedTutorialSyncRef.current = true;
            window.history.replaceState(null, '', nextUrl);
        }
    }, [showTutorial]);

    useEffect(() => {
        const handleTutorialUrlChange = () => {
            setShowTutorial(getTutorialFromUrl());
        };
        window.addEventListener('hashchange', handleTutorialUrlChange);
        window.addEventListener('popstate', handleTutorialUrlChange);
        return () => {
            window.removeEventListener('hashchange', handleTutorialUrlChange);
            window.removeEventListener('popstate', handleTutorialUrlChange);
        };
    }, []);

    const handleCloseTutorial = () => {
        setShowTutorial(false);
        try {
            window.localStorage.setItem('panchaangam_tutorial_seen_v1', '1');
        } catch {
            // Ignore storage errors (private browsing, etc.)
        }
    };

    const [showFeedback, setShowFeedback] = useState(false);

    // Update location with language so SolarSystem can access it
    useEffect(() => {
        setLocation(prev => ({ ...prev, lang }));
    }, [lang]);

    if (!ready) {
        return (
            <div className="h-screen bg-[#050510] flex items-center justify-center text-white font-sans">
                <div className="text-center space-y-8">
                    <div className="relative w-24 h-24 mx-auto">
                        <div className="absolute inset-0 border-4 border-yellow-500/10 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-t-yellow-500 rounded-full animate-spin shadow-[0_0_20px_rgba(234,179,8,0.3)]"></div>
                    </div>
                    <div className="space-y-4">
                        <p className="text-4xl font-bold tracking-tight text-rustic-cream uppercase animate-pulse leading-none">{UI_STRINGS[lang].title}</p>
                        <p className="text-[11px] text-yellow-500/60 uppercase tracking-[0.28em] font-medium">Initializing Cosmic Data</p>
                    </div>
                </div>
            </div>
        );
    }

    const ui = UI_STRINGS[lang];

    return (
        <TooltipProvider delayDuration={0}>
            <div
                ref={splitContainerRef}
                className="h-[100dvh] w-full bg-background text-foreground selection:bg-primary/25 overflow-hidden flex flex-col-reverse lg:flex-row relative"
            >
                {/* Side Control Panel (Desktop Left) / Bottom Split Pane (Mobile Bottom) — never overlays canvas */}
                <aside
                    style={
                        isPanelVisible
                            ? isDesktop
                                ? { width: `${panelWidthPx}px` }
                                : { height: `${sheetHeightVh}dvh` }
                            : isDesktop
                                ? { width: '0px' }
                                : { height: '0px' }
                    }
                    className={`relative z-40 shrink-0 observatory-panel flex flex-col border-t lg:h-[100dvh] lg:border-t-0 lg:border-r ${isDraggingPanel ? 'transition-none select-none' : 'transition-[width,height,opacity] duration-300 ease-observatory'} ${isPanelVisible ? 'opacity-100' : 'opacity-0 overflow-hidden pointer-events-none border-0'}`}
                >
                    <div className="flex-1 overflow-y-auto no-scrollbar panel-scroll px-4 sm:px-5 pb-8 pt-4 lg:pt-6 space-y-5 w-full">
                        {/* Header */}
                        <div className="pb-4 border-b border-border/80 space-y-2">
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground leading-none whitespace-nowrap">
                                        {ui.title}
                                    </h1>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setAnchorJD(toJD(Date.now()));
                                            setSpeed(MIN_SPEED);
                                            setPaused(false);
                                        }}
                                        title={
                                            paused
                                                ? (lang === 'te' ? 'ప్రస్తుత సమయం & 1 సె./సె. వేగంతో తిరిగి ప్రారంభించండి' : 'Click to jump to current time at 1 sec/sec')
                                                : isTrulyLive
                                                    ? (lang === 'te' ? 'ప్రస్తుత సమయం & నిజమైన వేగంతో నడుస్తోంది (1 సె./సె.)' : 'Live at current date/time (1 sec/sec)')
                                                    : (lang === 'te' ? 'ప్రస్తుత సమయం & 1 సె./సె. వేగానికి తిరిగి వెళ్లండి' : 'Click to return to current date/time at 1 sec/sec')
                                        }
                                        className="shrink-0 hidden sm:inline-flex cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-primary/60 rounded-full transition-opacity hover:opacity-90"
                                    >
                                        <Badge
                                            variant={isTrulyLive ? "live" : "outline"}
                                            className={`py-0.5 px-2 text-[9px] tracking-[0.14em] transition-colors ${
                                                !paused && !isTrulyLive
                                                    ? 'text-white/45 border-white/15 bg-white/[0.04] hover:text-white/75 hover:border-white/30'
                                                    : ''
                                            }`}
                                        >
                                            <span
                                                className={`w-1.5 h-1.5 rounded-full ${
                                                    paused
                                                        ? 'bg-muted-foreground'
                                                        : isTrulyLive
                                                            ? 'bg-emerald-400 animate-pulse'
                                                            : 'bg-white/35'
                                                }`}
                                            />
                                            {paused ? (lang === 'te' ? 'ఆపివేత' : 'Paused') : (lang === 'te' ? 'లైవ్' : 'Live')}
                                        </Badge>
                                    </button>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    {/* Language Toggle */}
                                    <div className="flex items-center bg-secondary/60 rounded-xl p-1 border border-border/80 h-9">
                                        <button
                                            onClick={() => setLang('en')}
                                            className={`px-2.5 h-full text-xs font-semibold rounded-lg transition-all duration-200 flex items-center ${lang === 'en' ? 'bg-primary text-primary-foreground shadow-[0_0_18px_rgba(245,184,30,0.28)]' : 'text-muted-foreground hover:text-foreground'}`}
                                        >
                                            EN
                                        </button>
                                        <button
                                            onClick={() => setLang('te')}
                                            className={`px-2.5 h-full text-xs font-semibold rounded-lg transition-all duration-200 flex items-center ${lang === 'te' ? 'bg-primary text-primary-foreground shadow-[0_0_18px_rgba(245,184,30,0.28)]' : 'text-muted-foreground hover:text-foreground'}`}
                                        >
                                            తె
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => setShowTutorial(true)}
                                        className="w-9 h-9 rounded-xl bg-secondary/60 border border-border/80 text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors duration-200 flex items-center justify-center"
                                        aria-label={lang === 'te' ? 'త్వరిత పరిచయం తెరవండి' : 'Open quick tour'}
                                        title={lang === 'te' ? 'త్వరిత పరిచయం' : 'Quick tour'}
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    </button>
                                    <button
                                        onClick={() => setIsPanelVisible(false)}
                                        className="w-9 h-9 rounded-xl bg-secondary/60 border border-border/80 text-muted-foreground hover:text-foreground hover:border-foreground/25 transition-colors duration-200 flex items-center justify-center"
                                        aria-label={lang === 'te' ? 'ప్యానెల్ మూసివేయి' : 'Close panel'}
                                        title={lang === 'te' ? 'మూసివేయి' : 'Close'}
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                </div>
                            </div>
                            <p className="text-[10.5px] sm:text-[11px] text-primary/80 uppercase tracking-[0.14em] font-medium">
                                {ui.subtitle}
                            </p>
                        </div>

                        {/* Tab Switcher — clean underline tabs, no card box */}
                        <div className="grid grid-cols-3 border-b border-border/80" role="tablist" aria-label="Content views">
                            <button
                                role="tab"
                                aria-selected={activeTab === 'panchaangam'}
                                onClick={() => setActiveTab('panchaangam')}
                                className={`pb-2.5 pt-1 px-1.5 -mb-px text-[11px] uppercase tracking-[0.08em] transition-all duration-200 truncate cursor-pointer border-b-2 ${activeTab === 'panchaangam' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border font-semibold'}`}
                            >
                                {ui.tabPanchaangam}
                            </button>
                            <button
                                role="tab"
                                aria-selected={activeTab === 'glance'}
                                onClick={() => setActiveTab('glance')}
                                className={`pb-2.5 pt-1 px-1.5 -mb-px text-[11px] uppercase tracking-[0.08em] transition-all duration-200 truncate cursor-pointer border-b-2 ${activeTab === 'glance' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border font-semibold'}`}
                            >
                                {ui.tabGlance}
                            </button>
                            <button
                                role="tab"
                                aria-selected={activeTab === 'funfacts'}
                                onClick={() => setActiveTab('funfacts')}
                                className={`pb-2.5 pt-1 px-1.5 -mb-px text-[11px] uppercase tracking-[0.08em] transition-all duration-200 truncate cursor-pointer border-b-2 ${activeTab === 'funfacts' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border font-semibold'}`}
                            >
                                {ui.tabFunFacts}
                            </button>
                        </div>

                        {activeTab === 'panchaangam' ? (
                        <div className="space-y-5 animate-panel-enter">
                            {/* Temporal Anchor & Simulation Speed */}
                            <div className="space-y-4">
                                <div className="flex flex-col gap-3">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pb-4 border-b border-border/70">
                                        <div className="flex-1 flex flex-col gap-2 px-1">
                                            <div className="flex flex-wrap justify-between items-center gap-2">
                                                <label className="text-[10px] text-white/50 uppercase tracking-[0.18em] font-bold">{ui.speed}</label>
                                                <div className="flex items-center gap-1.5">
                                                    <Input
                                                        type="text"
                                                        value={isInputFocused ? speedInput : (parseFloat(speedInput) || 0)}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            setSpeedInput(val);
                                                            const num = parseFloat(val);
                                                            if (!isNaN(num)) setSpeed(num * SPEED_UNIT_VALUES[speedUnit]);
                                                        }}
                                                        onFocus={() => setIsInputFocused(true)}
                                                        onBlur={() => setIsInputFocused(false)}
                                                        className="w-14 h-7 bg-black/40 border-white/10 text-xs tabular-nums text-yellow-400 font-semibold text-center p-0 focus:border-yellow-500/50 rounded-lg"
                                                    />
                                                    <div className="relative flex items-center">
                                                        <select
                                                            value={speedUnit}
                                                            onChange={(e) => {
                                                                const unit = e.target.value;
                                                                setSpeedUnit(unit);
                                                                const num = parseFloat(speedInput);
                                                                if (!isNaN(num)) setSpeed(num * SPEED_UNIT_VALUES[unit]);
                                                            }}
                                                            className="appearance-none h-7 bg-black/40 border border-border rounded-lg text-[10px] font-semibold uppercase tracking-wider pl-2.5 pr-6 outline-none focus:border-primary/50 text-primary cursor-pointer hover:bg-secondary/60 transition-colors"
                                                        >
                                                            <option value="sec" className="bg-popover text-primary">{ui.sec}</option>
                                                            <option value="min" className="bg-popover text-primary">{ui.min}</option>
                                                            <option value="hr" className="bg-popover text-primary">{ui.hour}</option>
                                                            <option value="day" className="bg-popover text-primary">{ui.day}</option>
                                                            <option value="mo" className="bg-popover text-primary">{ui.month}</option>
                                                            <option value="yr" className="bg-popover text-primary">{ui.year}</option>
                                                        </select>
                                                        <ChevronDown className="w-3.5 h-3.5 text-primary/80 pointer-events-none absolute right-1.5" />
                                                    </div>
                                                    <span className="text-[10px] text-white/40 font-semibold uppercase">/ {ui.sec}</span>
                                                </div>
                                            </div>
                                            <Slider
                                                value={[speedToSlider(speed)]}
                                                onValueChange={vals => setSpeed(sliderToSpeed(vals[0]))}
                                                min={-100}
                                                max={100}
                                                step={0.1}
                                                className="py-1"
                                            />
                                            <div className="flex justify-between items-center text-[9px] uppercase tracking-[0.12em] text-white/35 px-0.5 select-none">
                                                <span>← {lang === 'te' ? 'వెనక్కి' : 'Reverse'}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => setSpeed(MIN_SPEED)}
                                                    className={`cursor-pointer transition-colors ${isRealTimeRate ? 'text-emerald-400/90 font-semibold' : 'hover:text-white/70'}`}
                                                >
                                                    {lang === 'te' ? '1 సె./సె.' : '1 sec/s'}
                                                </button>
                                                <span>{lang === 'te' ? 'ముందుకు' : 'Forward'} →</span>
                                            </div>
                                        </div>

                                        <div className="flex gap-1.5 shrink-0 justify-end">
                                            <button
                                                onClick={() => setPaused(!paused)}
                                                className={`p-2.5 rounded-xl border border-white/5 transition-all ${paused ? 'bg-yellow-500 text-black' : 'bg-white/5 text-white/40 hover:text-white hover:bg-white/10'}`}
                                                title={paused ? (lang === 'te' ? 'ప్లే' : 'Play') : (lang === 'te' ? 'పాజ్' : 'Pause')}
                                            >
                                                {paused ? (
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                                ) : (
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
                                                )}
                                            </button>

                                            <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                                                <PopoverTrigger asChild>
                                                    <button
                                                        className="p-2.5 rounded-xl border border-white/5 bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-all"
                                                        title={lang === 'te' ? 'తేదీ ఎంచుకోండి' : 'Pick Date'}
                                                    >
                                                        <CalendarIcon className="h-4 w-4" />
                                                    </button>
                                                </PopoverTrigger>
                                                <PopoverContent
                                                    className="w-auto p-0 bg-neutral-900 border-white/10 shadow-2xl"
                                                    align="center"
                                                    onOpenAutoFocus={(e) => e.preventDefault()}
                                                    onInteractOutside={(e) => {
                                                        // Prevent all closures when interacting with dropdowns
                                                        const target = e.target;
                                                        if (
                                                            target.tagName === 'SELECT' ||
                                                            target.closest('select') ||
                                                            target.closest('.rdp-dropdown') ||
                                                            target.tagName === 'OPTION'
                                                        ) {
                                                            e.preventDefault();
                                                        }
                                                    }}
                                                >
                                                    <Calendar
                                                        mode="single"
                                                        fromYear={1800}
                                                        toYear={2399}
                                                        selected={anchorJD ? new Date(fromJD(anchorJD)) : undefined}
                                                        onSelect={(date) => {
                                                            if (date) {
                                                                // Robust local midnight calculation for target timezone
                                                                const year = date.getFullYear();
                                                                const month = date.getMonth();
                                                                const day = date.getDate();

                                                                // 1. Create a UTC date at the same "wall time"
                                                                const wallUtc = new Date(Date.UTC(year, month, day));

                                                                // 2. Format it in the target timezone to find the current offset
                                                                const formatter = new Intl.DateTimeFormat('en-US', {
                                                                    timeZone: location.timezone,
                                                                    year: 'numeric', month: 'numeric', day: 'numeric',
                                                                    hour: 'numeric', minute: 'numeric', second: 'numeric',
                                                                    hour12: false
                                                                });

                                                                const parts = formatter.formatToParts(wallUtc);
                                                                const getVal = (type) => parseInt(parts.find(p => p.type === type).value);

                                                                // 3. Construct a date object representing how that UTC midnight looks in local time
                                                                const apparentLocal = new Date(Date.UTC(
                                                                    getVal('year'),
                                                                    getVal('month') - 1,
                                                                    getVal('day'),
                                                                    getVal('hour'),
                                                                    getVal('minute'),
                                                                    getVal('second')
                                                                ));

                                                                // 4. The difference tells us the offset to subtract from UTC to get local midnight
                                                                const offsetMs = apparentLocal.getTime() - wallUtc.getTime();
                                                                const targetUtcMs = wallUtc.getTime() - offsetMs;

                                                                setAnchorJD(toJD(targetUtcMs));
                                                                setIsCalendarOpen(false); // Close popover
                                                            }
                                                        }}
                                                        className="bg-neutral-900 text-white border border-white/5 shadow-2xl rounded-2xl"
                                                        onMonthChange={(date) => {
                                                            const newJD = toJD(date.getTime());
                                                            setAnchorJD(newJD);
                                                        }}
                                                        onYearChange={(date) => {
                                                            const newJD = toJD(date.getTime());
                                                            setAnchorJD(newJD);
                                                        }}
                                                    />
                                                </PopoverContent>
                                            </Popover>

                                            <button
                                                onClick={() => setIsSearching(!isSearching)}
                                                className={`p-2.5 rounded-xl border border-white/5 transition-all ${isSearching ? 'bg-yellow-500 text-black' : 'bg-white/5 text-white/40 hover:text-white hover:bg-white/10'}`}
                                                title={lang === 'te' ? 'నగరం వెతకండి' : 'Search Location'}
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                            </button>

                                            <button
                                                onClick={() => {
                                                    const now = new Date();
                                                    setAnchorJD(toJD(now.getTime()));
                                                    setSpeed(MIN_SPEED);
                                                }}
                                                className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-all text-white/40 hover:text-white"
                                                title={lang === 'te' ? 'ప్రస్తుత సమయానికి రీసెట్' : 'Reset to Real Time'}
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Location Search Overlay */}
                                    {isSearching && (
                                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
                                            <div className="relative">
                                                <input
                                                    ref={searchInputRef}
                                                    type="text"
                                                    value={cityQuery}
                                                    onChange={(e) => setCityQuery(e.target.value)}
                                                    placeholder={ui.searchCity + "..."}
                                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-yellow-500/50 transition-all"
                                                    autoFocus
                                                />
                                                {cityQuery && (
                                                    <button
                                                        onClick={() => setCityQuery('')}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                                    </button>
                                                )}
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={handleUseMyLocation}
                                                    disabled={isLocating}
                                                    className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] uppercase tracking-widest font-black transition-all flex items-center justify-center gap-2"
                                                >
                                                    <svg className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    {isLocating ? ui.locating : ui.useLocation}
                                                </button>
                                            </div>

                                            {geoLoading && (
                                                <div className="flex items-center gap-2 p-3 text-white/50 text-sm">
                                                    <div className="w-4 h-4 border-2 border-yellow-500/30 border-t-yellow-500 rounded-full animate-spin" />
                                                    Loading city database…
                                                </div>
                                            )}

                                            {cityResults.length > 0 && (
                                                <div className="space-y-1 max-h-60 overflow-y-auto no-scrollbar pr-1">
                                                    {cityResults.map((city, idx) => (
                                                        <button
                                                            key={`${city.name}-${city.countryCode}-${idx}`}
                                                            onClick={() => {
                                                                setLocation({
                                                                    name: `${city.name}, ${city.stateName}, ${city.countryName}`,
                                                                    cityName: city.name,
                                                                    stateName: city.stateName,
                                                                    countryName: city.countryName,
                                                                    countryCode: city.countryCode,
                                                                    lat: parseFloat(city.latitude),
                                                                    lon: parseFloat(city.longitude),
                                                                    alt: 0,
                                                                    timezone: city.timezone
                                                                });
                                                                setCityQuery('');
                                                                setIsSearching(false);
                                                            }}
                                                            className="w-full text-left p-3 rounded-xl hover:bg-yellow-500 hover:text-black transition-all group border border-transparent hover:border-black/10"
                                                        >
                                                            <div className="text-sm font-bold truncate leading-tight">{city.name}</div>
                                                            <div className="text-[10.5px] opacity-60 group-hover:opacity-100 truncate">{city.stateName}, {city.countryName}</div>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Data Visualization */}
                            <div className="space-y-5">
                                {/* ── Eclipse Alert Card (NASA/ISRO Grade) ── */}
                                {data.eclipse && (() => {
                                    const ecl = data.eclipse;
                                    const isSolar = ecl.type === 'SOLAR';
                                    const eclipseName = isSolar ? ui.solarEclipse : ui.lunarEclipse;
                                    const classKeyMap = {
                                        Total: ui.eclipseTotal,
                                        Partial: ui.eclipsePartial,
                                        Annular: ui.eclipseAnnular,
                                        Penumbral: ui.eclipsePenumbral,
                                        Hybrid: ui.eclipseHybrid,
                                    };
                                    const eclipseClassLabel = classKeyMap[ecl.classification] || ecl.classification || ui.eclipseUnknown;
                                    const gradientFrom = isSolar ? 'from-amber-900/30' : 'from-red-900/30';
                                    const gradientTo = isSolar ? 'to-amber-950/10' : 'to-red-950/10';
                                    const borderColor = isSolar ? 'border-amber-500/40' : 'border-red-500/40';
                                    const accentText = isSolar ? 'text-amber-400' : 'text-red-400';
                                    const badgeBg = isSolar
                                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-200'
                                        : 'bg-red-500/20 border-red-500/50 text-red-200';
                                    const icon = isSolar ? '🌑' : '🌕';

                                    const formatDur = (sec) => {
                                        if (!sec || sec <= 0) return null;
                                        const m = Math.floor(sec / 60);
                                        const s = Math.round(sec % 60);
                                        if (m > 0) return `${m}${ui.eclipseMinShort} ${s}${ui.eclipseSecShort}`;
                                        return `${s}${ui.eclipseSecShort}`;
                                    };

                                    // Build contact timeline entries
                                    const timeline = [];
                                    if (ecl.contacts) {
                                        const c = ecl.contacts;
                                        if (isSolar) {
                                            if (c.firstContact) timeline.push({ label: 'C1 · ' + (ui.eclipseBegin || 'Begin'), time: c.firstContact });
                                            if (c.secondContact) timeline.push({ label: 'C2 · ' + (ui.eclipseTotality || 'Totality') + ' ▸', time: c.secondContact });
                                            if (c.maximum) timeline.push({ label: '● ' + (ui.eclipseMaximum || 'Maximum'), time: c.maximum, highlight: true });
                                            if (c.thirdContact) timeline.push({ label: 'C3 · ' + (ui.eclipseTotality || 'Totality') + ' ◂', time: c.thirdContact });
                                            if (c.fourthContact) timeline.push({ label: 'C4 · ' + (ui.eclipseEnd || 'End'), time: c.fourthContact });
                                        } else {
                                            if (c.penumbralBegin) timeline.push({ label: 'P1 · ' + ui.eclipsePenumbral + ' ▸', time: c.penumbralBegin });
                                            if (c.partialBegin) timeline.push({ label: 'U1 · ' + ui.eclipsePartial + ' ▸', time: c.partialBegin });
                                            if (c.totalityBegin) timeline.push({ label: 'U2 · ' + (ui.eclipseTotality || 'Totality') + ' ▸', time: c.totalityBegin });
                                            if (c.maximum) timeline.push({ label: '● ' + (ui.eclipseMaximum || 'Maximum'), time: c.maximum, highlight: true });
                                            if (c.totalityEnd) timeline.push({ label: 'U3 · ' + (ui.eclipseTotality || 'Totality') + ' ◂', time: c.totalityEnd });
                                            if (c.partialEnd) timeline.push({ label: 'U4 · ' + ui.eclipsePartial + ' ◂', time: c.partialEnd });
                                            if (c.penumbralEnd) timeline.push({ label: 'P4 · ' + ui.eclipsePenumbral + ' ◂', time: c.penumbralEnd });
                                        }
                                    }

                                    return (
                                        <div className={`col-span-2 rounded-2xl border ${borderColor} bg-gradient-to-br ${gradientFrom} ${gradientTo} backdrop-blur-xl p-4 font-sans overflow-hidden relative`}>
                                            {/* Animated glow border effect */}
                                            <div className={`absolute inset-0 rounded-2xl opacity-20 pointer-events-none`} style={{
                                                boxShadow: isSolar
                                                    ? '0 0 30px rgba(245,158,11,0.3), inset 0 0 30px rgba(245,158,11,0.1)'
                                                    : '0 0 30px rgba(239,68,68,0.3), inset 0 0 30px rgba(239,68,68,0.1)',
                                                animation: 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite'
                                            }} />

                                            {/* Header */}
                                            <div className="flex items-center justify-between mb-3 relative">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl">{icon}</span>
                                                    <div>
                                                        <div className={`text-sm font-black uppercase tracking-[0.15em] ${accentText}`}>{eclipseName}</div>
                                                        <div className="text-[10px] text-white/40 uppercase tracking-widest">{ui.eclipseGrahana || 'Grahana'}</div>
                                                    </div>
                                                </div>
                                                <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${badgeBg}`}>
                                                    {eclipseClassLabel}
                                                </span>
                                            </div>

                                            {/* Stats Row */}
                                            {(() => {
                                                const hasMag = ecl.magnitude > 0;
                                                const hasObs = ecl.obscuration > 0;
                                                const hasDur = Boolean(ecl.totalityDuration || ecl.overallDuration);
                                                const statCount = [hasMag, hasObs, hasDur].filter(Boolean).length;
                                                const gridCols = statCount >= 3 ? 'grid-cols-3' : statCount === 2 ? 'grid-cols-2' : 'grid-cols-1';
                                                return statCount > 0 ? (
                                                    <div className={`grid ${gridCols} gap-2 mb-3`}>
                                                        {hasMag && (
                                                            <div className="bg-white/5 rounded-lg p-2 text-center">
                                                                <div className="text-[9px] text-white/40 uppercase tracking-widest mb-0.5">{ui.eclipseMagnitude || 'Magnitude'}</div>
                                                                <div className="text-sm text-white font-bold tabular-nums">{ecl.magnitude.toFixed(4)}</div>
                                                            </div>
                                                        )}
                                                        {hasObs && (
                                                            <div className="bg-white/5 rounded-lg p-2 text-center">
                                                                <div className="text-[9px] text-white/40 uppercase tracking-widest mb-0.5">{ui.eclipseObscuration || 'Obscuration'}</div>
                                                                <div className="text-sm text-white font-bold tabular-nums">{ecl.obscuration.toFixed(1)}%</div>
                                                            </div>
                                                        )}
                                                        {hasDur && (
                                                            <div className="bg-white/5 rounded-lg p-2 text-center">
                                                                <div className="text-[9px] text-white/40 uppercase tracking-widest mb-0.5">{ui.eclipseDuration || 'Duration'}</div>
                                                                <div className="text-sm text-white font-bold tabular-nums">
                                                                    {ecl.totalityDuration ? formatDur(ecl.totalityDuration) : (ecl.overallDuration ? `${Math.round(ecl.overallDuration)}${ui.eclipseMinShort}` : '—')}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : null;
                                            })()}

                                            {/* Contact Timeline */}
                                            {timeline.length > 0 && (
                                                <div className="border-t border-white/5 pt-2.5 space-y-1">
                                                    {timeline.map((entry, i) => (
                                                        <div key={i} className={`flex justify-between text-[11px] ${entry.highlight ? 'text-white font-bold' : 'text-white/50'}`}>
                                                            <span className={entry.highlight ? accentText : ''}>{entry.label}</span>
                                                            <span className="tabular-nums text-white/80">{entry.time}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}

                                {/* Panchaangam Fields — flat directly inside panel, no nested card box */}
                                <div className="space-y-4">
                                    <div className="pb-3.5 border-b border-border/70 space-y-0.5">
                                        <div className="text-xs sm:text-[13px] text-foreground/80 font-medium tabular-nums tracking-[0.03em]">{data.date}</div>
                                        <div className="text-xs sm:text-[13px] text-primary font-semibold tracking-[0.03em]">{formatLocationName(location, lang)}</div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-x-5 gap-y-4 items-start">
                                        <DataBox label={ui.samvathsaram} value={data.samvathsaram} ui={ui} color="text-yellow-400" help={ui.samvathsaramDesc} />
                                        <DataBox label={ui.ayanam} value={data.ayanam} ui={ui} color="text-yellow-400" help={ui.ayanamDesc} />

                                        <div className="col-span-2 pt-3 border-t border-white/[0.07]">
                                            <div className="flex items-center gap-1.5 mb-2">
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <div className="flex items-center gap-1.5 cursor-help group/label min-w-0">
                                                            <div className="text-[10.5px] text-white/50 group-hover/label:text-white/90 transition-colors uppercase tracking-[0.11em] font-medium truncate">{ui.amanthaMasam}</div>
                                                            <svg className="w-3.5 h-3.5 shrink-0 text-yellow-500/45 group-hover/label:text-yellow-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                            </svg>
                                                        </div>
                                                    </TooltipTrigger>
                                                    <TooltipContent side="right" className="w-60 p-3 bg-neutral-900 border-white/15 text-white/90 text-xs font-sans leading-relaxed">
                                                        {ui.amanthaMasamDesc}
                                                    </TooltipContent>
                                                </Tooltip>
                                            </div>
                                            <div className="grid grid-cols-2 gap-x-5">
                                                <div className="min-w-0">
                                                    <div className="text-[10px] text-white/45 uppercase tracking-[0.1em] font-medium">{ui.amanthaShort}</div>
                                                    <div className="text-[15px] font-semibold tracking-tight text-yellow-400 mt-0.5 truncate">{data.amantha}</div>
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="text-[10px] text-white/45 uppercase tracking-[0.1em] font-medium">{ui.purnimanthaShort}</div>
                                                    <div className="text-[15px] font-semibold tracking-tight text-yellow-400 mt-0.5 truncate">{data.purnimantha}</div>
                                                </div>
                                            </div>
                                        </div>

                                        <DataBox
                                            label={ui.tithi}
                                            value={data.tithi}
                                            until={data.tithiUntil}
                                            ui={ui}
                                            color="text-yellow-400"
                                            help={ui.tithiDesc}
                                            isActive={highlightedLimb === 'tithi'}
                                            onHover={() => setHighlightedLimb('tithi')}
                                            onLeave={() => setHighlightedLimb(null)}
                                            onClick={() => {
                                                setHighlightedLimb('tithi');
                                                triggerPreset('earth-moon', { position: [0, 72, 112], followTarget: 'EARTH', focus: 'EARTH' });
                                            }}
                                        />
                                        <DataBox label={ui.varam} value={data.varam} ui={ui} color="text-yellow-400" help={ui.varamDesc} />
                                        <DataBox
                                            label={ui.nakshatra}
                                            value={data.nakshatra}
                                            until={data.nakshatraUntil}
                                            ui={ui}
                                            color="text-yellow-400"
                                            help={ui.nakshatraDesc}
                                            pada={data.pada}
                                            subtitle={`${ui.pada} ${data.pada}`}
                                            isActive={highlightedLimb === 'nakshatra'}
                                            onHover={() => setHighlightedLimb('nakshatra')}
                                            onLeave={() => setHighlightedLimb(null)}
                                            onClick={() => {
                                                setHighlightedLimb('nakshatra');
                                                triggerPreset('chakra', { position: [0, 2480, 190], target: [0, 0, 0], focus: 'SUN' });
                                            }}
                                        />
                                        <DataBox
                                            label={ui.janmaRasi}
                                            value={data.janmaRasi}
                                            ui={ui}
                                            color="text-yellow-400"
                                            help={ui.janmaRasiDesc}
                                            isActive={highlightedLimb === 'janmaRasi'}
                                            onHover={() => setHighlightedLimb('janmaRasi')}
                                            onLeave={() => setHighlightedLimb(null)}
                                            onClick={() => {
                                                setHighlightedLimb('janmaRasi');
                                                setCameraTarget('MOON');
                                            }}
                                        />
                                        <DataBox
                                            label={ui.souramanaMasam}
                                            value={data.soura}
                                            ui={ui}
                                            color="text-yellow-400"
                                            help={ui.rasiDesc}
                                            isActive={highlightedLimb === 'rasi'}
                                            onHover={() => setHighlightedLimb('rasi')}
                                            onLeave={() => setHighlightedLimb(null)}
                                            onClick={() => {
                                                setHighlightedLimb('rasi');
                                                triggerPreset('chakra', { position: [0, 2480, 190], target: [0, 0, 0], focus: 'SUN' });
                                            }}
                                        />
                                        <DataBox
                                            label={ui.lagnam}
                                            value={data.lagnam}
                                            ui={ui}
                                            color="text-yellow-400"
                                            help={ui.lagnamDesc}
                                            isActive={highlightedLimb === 'lagnam'}
                                            onHover={() => setHighlightedLimb('lagnam')}
                                            onLeave={() => setHighlightedLimb(null)}
                                            onClick={() => {
                                                setHighlightedLimb('lagnam');
                                                triggerPreset('earth-moon', { position: [0, 72, 112], followTarget: 'EARTH', focus: 'EARTH' });
                                            }}
                                        />
                                        <DataBox label={ui.yoga} value={data.yoga} until={data.yogaUntil} ui={ui} color="text-yellow-400" help={ui.yogaDesc} />
                                        <DataBox label={ui.karana} value={data.karana} until={data.karanaUntil} ui={ui} color="text-yellow-400" help={ui.karanaDesc} />
                                    </div>

                                    {/* Sunrise / Sunset & Moonrise / Moonset Rows */}
                                    <div className="grid grid-cols-2 gap-x-5 gap-y-3.5 pt-3.5 border-t border-white/[0.08]">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 mb-1">
                                                <svg className="w-3.5 h-3.5 text-yellow-400/75 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m6.364 1.636l-2.121 2.121M5.636 7.636l2.121 2.121M3 16h18M7 16a5 5 0 0110 0" />
                                                </svg>
                                                <div className="text-[10.5px] text-white/50 uppercase tracking-[0.11em] font-medium">{ui.sunrise}</div>
                                            </div>
                                            <div className="text-[15px] tracking-tight leading-snug text-yellow-400 font-semibold tabular-nums">{data.sunrise || '---'}</div>
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 mb-1">
                                                <svg className="w-3.5 h-3.5 text-yellow-400/75 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 10V7m6.364 2.636l-2.121 2.121M5.636 9.636l2.121 2.121M3 18h18M7 18a5 5 0 0110 0" />
                                                </svg>
                                                <div className="text-[10.5px] text-white/50 uppercase tracking-[0.11em] font-medium">{ui.sunset}</div>
                                            </div>
                                            <div className="text-[15px] tracking-tight leading-snug text-yellow-400 font-semibold tabular-nums">{data.sunset || '---'}</div>
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 mb-1">
                                                <svg className="w-3.5 h-3.5 text-sky-300/80 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
                                                </svg>
                                                <div className="text-[10.5px] text-white/50 uppercase tracking-[0.11em] font-medium">{ui.moonrise}</div>
                                            </div>
                                            <div className="text-[15px] tracking-tight leading-snug text-sky-300 font-semibold tabular-nums">{data.moonrise || '---'}</div>
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 mb-1">
                                                <svg className="w-3.5 h-3.5 text-sky-300/60 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                                                </svg>
                                                <div className="text-[10.5px] text-white/50 uppercase tracking-[0.11em] font-medium">{ui.moonset}</div>
                                            </div>
                                            <div className="text-[15px] tracking-tight leading-snug text-sky-300 font-semibold tabular-nums">{data.moonset || '---'}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Compact Navagraha Positions: Current Rasi vs. Lord of Rasi */}
                            <div className="pt-3 border-t border-white/10 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-yellow-500/80">
                                        {lang === 'te' ? 'నవగ్రహ స్థితి (రాశి vs అధిపత్యం)' : 'Navagrahas — Current Rasi vs. Lord Of'}
                                    </span>
                                    <span className="text-[10px] text-white/40">
                                        {lang === 'te' ? 'నిరయన' : 'Sidereal'}
                                    </span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-[11px] leading-snug">
                                        <thead>
                                            <tr className="border-b border-white/10 text-white/45 uppercase tracking-[0.06em] text-[9.5px]">
                                                <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'గ్రహం' : 'Graha'}</th>
                                                <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'ప్రస్తుత రాశి' : 'Current Rasi'}</th>
                                                <th className="py-1.5 font-semibold">{lang === 'te' ? 'రాశ్యాధిపతి' : 'Lord of Rasi'}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/[0.06]">
                                            {NAVAGRAHA_KEYS.map((gKey) => {
                                                const g = GRAHA_INFO[gKey];
                                                if (!g) return null;
                                                const lon = data.grahaLongs?.[gKey];
                                                const hasLon = Number.isFinite(lon);
                                                const normLon = hasLon ? ((lon % 360) + 360) % 360 : 0;
                                                const rasiIdx = hasLon ? Math.floor(normLon / 30) : -1;
                                                const rasiLabel = rasiIdx >= 0 ? (lang === 'te' ? RASI_NAMES.te[rasiIdx] : RASI_NAMES.en[rasiIdx]) : '—';
                                                const lordLabels = g.lordOf.length > 0
                                                    ? g.lordOf.map((idx) => (
                                                        <button
                                                            key={idx}
                                                            type="button"
                                                            onClick={() => handleSceneSelect(`RASI_${idx}`)}
                                                            className="text-amber-200/90 hover:text-amber-100 hover:underline underline-offset-2 text-left"
                                                        >
                                                            {lang === 'te' ? RASI_NAMES.te[idx] : RASI_NAMES.en[idx]}
                                                        </button>
                                                    ))
                                                    : [<span key="none" className="text-white/40 italic">{g.isNode ? (lang === 'te' ? `లేదు (${g.sanskrit.te})` : `None (${g.sanskrit.en})`) : (lang === 'te' ? 'లేదు' : 'None')}</span>];

                                                const teamObj = g.team ? GRAHA_TEAMS[g.team] : null;
                                                const isTeamHead = teamObj && teamObj.head === gKey;

                                                return (
                                                    <tr key={gKey} className="hover:bg-white/[0.03] transition-colors">
                                                        <td className="py-1.5 pr-2 whitespace-nowrap align-top">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleSceneSelect(gKey)}
                                                                className="inline-flex items-center gap-1.5 font-semibold text-white/90 hover:text-yellow-300 transition-colors text-left"
                                                            >
                                                                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: g.color }} />
                                                                <span>{g.name[lang]}</span>
                                                                {teamObj && (
                                                                    <span
                                                                        className="inline-flex items-center gap-0.5 shrink-0"
                                                                        title={isTeamHead ? `${teamObj.label[lang]} (${teamObj.headTitle[lang]})` : teamObj.label[lang]}
                                                                    >
                                                                        {g.team === 'deva' ? (
                                                                            <Sparkles className="w-3 h-3 text-amber-300/90" aria-label={teamObj.label[lang]} />
                                                                        ) : (
                                                                            <Shield className="w-3 h-3 text-sky-300/90" aria-label={teamObj.label[lang]} />
                                                                        )}
                                                                        {isTeamHead && (
                                                                            <Crown className="w-3 h-3 text-amber-400" aria-label={teamObj.headTitle[lang]} />
                                                                        )}
                                                                    </span>
                                                                )}
                                                            </button>
                                                        </td>
                                                        <td className="py-1.5 pr-2 whitespace-nowrap align-top tabular-nums">
                                                            {hasLon ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleSceneSelect(`RASI_${rasiIdx}`)}
                                                                    className="text-yellow-400 hover:text-yellow-300 hover:underline underline-offset-2 text-left"
                                                                >
                                                                    {rasiLabel} <span className="text-white/45 text-[10px] font-normal">{formatDegInRasi(normLon)}</span>
                                                                </button>
                                                            ) : (
                                                                <span className="text-white/40">—</span>
                                                            )}
                                                        </td>
                                                        <td className="py-1.5 align-top">
                                                            <div className="flex flex-wrap gap-x-1.5 gap-y-0.5">
                                                                {lordLabels.map((el, i) => (
                                                                    <React.Fragment key={i}>
                                                                        {i > 0 && <span className="text-white/30">·</span>}
                                                                        {el}
                                                                    </React.Fragment>
                                                                ))}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-white/45 pt-0.5">
                                    <span className="inline-flex items-center gap-1">
                                        <Sparkles className="w-2.5 h-2.5 text-amber-300/90" />
                                        <span>{GRAHA_TEAMS.deva.label[lang]}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Shield className="w-2.5 h-2.5 text-sky-300/90" />
                                        <span>{GRAHA_TEAMS.asura.label[lang]}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Crown className="w-2.5 h-2.5 text-amber-400" />
                                        <span>{lang === 'te' ? 'వర్గాధిపతి (గురు / శుక్ర)' : 'Team head'}</span>
                                    </span>
                                </div>
                            </div>

                            {/* Engine Stats */}
                            <div className="pt-3 border-t border-white/10 space-y-2.5">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-yellow-500/80">{ui.engineStats}</span>
                                    <span className="text-emerald-400 text-[10.5px] uppercase font-semibold tracking-[0.08em]">{ui.precision}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-[11px] tabular-nums text-white/55">
                                    <div className="flex justify-between"><span className="text-white/40 uppercase tracking-[0.08em]">Sun</span><span>{data.sun?.toFixed(4)}°</span></div>
                                    <div className="flex justify-between"><span className="text-white/40 uppercase tracking-[0.08em]">Moon</span><span>{data.moon?.toFixed(4)}°</span></div>
                                    <div className="flex justify-between"><span className="text-white/40 uppercase tracking-[0.08em]">Elong</span><span>{data.elong?.toFixed(4)}°</span></div>
                                    <div className="flex justify-between"><span className="text-white/40 uppercase tracking-[0.08em]">Ayan</span><span>{data.ayanamsa?.toFixed(4)}°</span></div>
                                </div>
                                <p className="text-[10.5px] text-white/35 leading-relaxed pt-1">
                                    {ui.scaleNote}
                                </p>
                            </div>
                        </div>
                        ) : activeTab === 'glance' ? (
                        /* At a Glance Tab — Introducing the 5 Limbs (Pancha Angamulu) */
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <h2 className="text-base font-bold text-white">{ui.glanceTitle}</h2>
                                <p className="text-[11px] uppercase tracking-[0.16em] text-yellow-400/80 font-semibold">{ui.glanceSubtitle}</p>
                                <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed pt-1">{ui.glanceIntro}</p>
                                <p className="text-[11px] text-primary/85 flex items-center gap-1.5 pt-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
                                    <span>{ui.highlightedValuesNote}</span>
                                </p>
                            </div>

                            {(() => {
                                const isTe = lang === 'te';
                                const getPlanetName = (id) => PLANET_DATA.find(p => p.id === id)?.name[lang] || '';
                                const varamGrahas = [
                                    ui.sun,
                                    ui.moon,
                                    getPlanetName(4), // Mars / కుజుడు
                                    getPlanetName(2), // Mercury / బుధుడు
                                    getPlanetName(5), // Jupiter / గురుడు
                                    getPlanetName(3), // Venus / శుక్రుడు
                                    getPlanetName(6)  // Saturn / శని
                                ];
                                const limbs = [
                                    {
                                        key: 'tithi',
                                        name: ui.tithi,
                                        count: isTe ? '30 (15 శుక్ల + 15 కృష్ణ)' : '30 (15 Shukla + 15 Krishna)',
                                        desc: ui.tithiDesc,
                                        note: isTe
                                            ? 'గమనిక: క్రింది తిథుల క్రమం అమాంత మాసం ప్రకారం (అమావాస్యతో ముగుస్తుంది). పూర్ణిమాంత మాసంలో కృష్ణ పక్షం ముందుగా వచ్చి, నెల చివరి రోజు పూర్ణిమగా ఉంటుంది.'
                                            : 'Note: The Tithi order below follows Amantha Masam (ending with Amavasya / New Moon). In Purnimantha Masam, Krishna Paksha comes first and the last day of the month is Pournami (Full Moon).',
                                        current: data.tithi,
                                        values: isTe ? [...SHUKLA_TE, ...KRISHNA_TE] : [...SHUKLA_EN, ...KRISHNA_EN]
                                    },
                                    {
                                        key: 'varam',
                                        name: ui.varam,
                                        count: isTe ? '7 రోజులు' : '7 days',
                                        desc: ui.varamDesc,
                                        current: data.varam,
                                        values: isTe ? VARAMS_TE : VARAMS_EN,
                                        valueSuffixes: varamGrahas
                                    },
                                    {
                                        key: 'nakshatra',
                                        name: ui.nakshatra,
                                        count: isTe ? '27 (108 పాదాలు)' : '27 (108 Padas)',
                                        desc: ui.nakshatraDesc,
                                        current: `${data.nakshatra} (${ui.pada} ${data.pada})`,
                                        values: isTe ? NAKSHATRAS_TE : NAKSHATRAS_EN
                                    },
                                    {
                                        key: 'yoga',
                                        name: ui.yoga,
                                        count: isTe ? '27 యోగాలు' : '27 Yogas',
                                        desc: ui.yogaDesc,
                                        current: data.yoga,
                                        values: isTe ? YOGAS_TE : YOGAS_EN
                                    },
                                    {
                                        key: 'karana',
                                        name: ui.karana,
                                        count: isTe ? '11 రకాలు (నెలలో 60)' : '11 unique (60 per lunar month)',
                                        desc: ui.karanaDesc,
                                        current: data.karana,
                                        values: isTe ? KARANAS_TE : KARANAS_EN
                                    }
                                ];

                                return (
                                    <div className="divide-y divide-border/70 border-t border-border/70">
                                            {limbs.map((limb, i) => {
                                                const isOpen = expandedLimb === limb.key;
                                                return (
                                                    <div key={limb.key} className="py-4 space-y-2">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <div className="flex items-center gap-2 min-w-0">
                                                                <span className="text-[11px] font-bold text-primary tabular-nums shrink-0">
                                                                    {i + 1}.
                                                                </span>
                                                                <h3 className="text-sm font-bold text-foreground truncate">{limb.name}</h3>
                                                            </div>
                                                            <span className="shrink-0 text-[10.5px] font-medium text-muted-foreground tabular-nums">
                                                                {limb.count}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground leading-relaxed">{limb.desc}</p>
                                                        {limb.note && (
                                                            <p className="text-[11px] text-primary/80 border-l-2 border-primary/45 pl-2.5 leading-relaxed">
                                                                {limb.note}
                                                            </p>
                                                        )}
                                                        <button
                                                            onClick={() => setExpandedLimb(isOpen ? null : limb.key)}
                                                            className="text-[11px] font-semibold text-primary/90 hover:text-primary transition-colors flex items-center gap-1 pt-0.5"
                                                        >
                                                            <span>{isOpen ? ui.hideList : ui.showList}</span>
                                                            <span className="text-[10px]">{isOpen ? '▴' : '▾'}</span>
                                                        </button>
                                                        {isOpen && (
                                                            <div className="pt-2 border-t border-border/60 grid grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
                                                                {limb.values.map((val, idx) => {
                                                                    const isCurrent = limb.current && limb.current.startsWith(val);
                                                                    const suffix = limb.valueSuffixes?.[idx];
                                                                    return (
                                                                        <span
                                                                            key={`${limb.key}-${idx}`}
                                                                            className={`truncate tabular-nums ${isCurrent ? 'text-primary font-bold' : 'text-foreground/65'}`}
                                                                        >
                                                                            {idx + 1}. {val}{suffix ? ` (${suffix})` : ''}
                                                                        </span>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                    </div>
                                );
                            })()}
                        </div>
                        ) : (
                        /* Fun Facts Tab (English & Telugu) — single main card, no nested sub-boxes */
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <h2 className="text-base font-bold text-foreground">{ui.funFactsTitle}</h2>
                                <p className="text-xs text-muted-foreground">{ui.funFactsSubtitle}</p>
                                <p className="text-[11px] text-primary/85 flex items-center gap-1.5 pt-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
                                    <span>{ui.highlightedValuesNote}</span>
                                </p>
                            </div>

                            <div className="divide-y divide-border/70 border-t border-border/70">
                                    {(FUN_FACTS[lang] || FUN_FACTS.en).map((fact) => (
                                        <div key={fact.id} className="py-4 space-y-2.5">
                                            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary/85">
                                                {fact.badge}
                                            </div>
                                            <h3 className="text-sm sm:text-[15px] font-bold text-foreground leading-snug">
                                                {fact.title}
                                            </h3>
                                            <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
                                                {fact.body}
                                            </p>

                                            {fact.id === 'leap_year_adhika_comparison' && (
                                                <div className="pt-2.5 border-t border-border/60 overflow-x-auto">
                                                    <table className="w-full text-left border-collapse text-[10.5px] leading-snug">
                                                        <thead>
                                                            <tr className="border-b border-border/60 text-foreground/75 uppercase tracking-[0.06em] text-[9.5px]">
                                                                <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'అంశం' : 'Aspect'}</th>
                                                                <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'గ్రెగోరియన్ లీప్ రోజు' : 'Gregorian Leap Day'}</th>
                                                                <th className="py-1.5 font-semibold text-primary/90">{lang === 'te' ? 'వైదిక అధిక మాసం' : 'Vedic Adhika Maasam'}</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-border/40 text-muted-foreground">
                                                            {[
                                                                {
                                                                    aspect: lang === 'te' ? 'కారణం' : 'Drift cause',
                                                                    greg: lang === 'te' ? '365.2422 − 365 ≈ +5.8 గం./ఏడాది' : '365.2422 − 365 ≈ +5.8 hr/yr',
                                                                    vedic: lang === 'te' ? '365.256 − 354.37 ≈ +10.9 రో./ఏడాది' : '365.256 − 354.37 ≈ +10.9 d/yr'
                                                                },
                                                                {
                                                                    aspect: lang === 'te' ? 'చేర్చేది' : 'Correction added',
                                                                    greg: lang === 'te' ? '+1 రోజు (ఫిబ్రవరి 29)' : '+1 day (Feb 29)',
                                                                    vedic: lang === 'te' ? '+1 చాంద్రమాసం (~29.53 రో.)' : '+1 lunar month (~29.53 d)'
                                                                },
                                                                {
                                                                    aspect: lang === 'te' ? 'నిర్ణయ విధానం' : 'How triggered',
                                                                    greg: lang === 'te' ? 'స్థిర గణిత నియమం (÷4; శతాబ్దం ÷400)' : 'Fixed rule (÷4; century ÷400)',
                                                                    vedic: lang === 'te' ? 'ఖగోళ గణన — సూర్య సంక్రమణ లేని మాసం' : 'Astronomical — lunar month with no Sankranti'
                                                                },
                                                                {
                                                                    aspect: lang === 'te' ? 'ఎంత తరచుగా' : 'Frequency',
                                                                    greg: lang === 'te' ? '400 ఏళ్లలో 97 సార్లు (~4 ఏళ్లకోసారి)' : '97× per 400 yrs (~every 4 yrs)',
                                                                    vedic: lang === 'te' ? '19 ఏళ్లలో ~7 సార్లు (~2.7 ఏళ్లకోసారి)' : '~7× per 19 yrs (~every 2.7 yrs)'
                                                                },
                                                                {
                                                                    aspect: lang === 'te' ? 'ఏది స్థిరంగా ఉంటుంది' : 'Stays anchored to',
                                                                    greg: lang === 'te' ? 'ఋతువులు / అయనాంతాలు (డిసెం. 21–22)' : 'Seasons / solstices (Dec 21–22)',
                                                                    vedic: lang === 'te' ? 'చంద్ర కళలు + రాశి మాసాలు (నక్షత్ర)' : 'Moon phases + sidereal Rasi months'
                                                                }
                                                            ].map((row) => (
                                                                <tr key={row.aspect}>
                                                                    <td className="py-1.5 pr-2 font-semibold text-foreground/85 whitespace-nowrap align-top">{row.aspect}</td>
                                                                    <td className="py-1.5 pr-2 align-top">{row.greg}</td>
                                                                    <td className="py-1.5 align-top text-primary/90">{row.vedic}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}

                                            {fact.id === 'moon_motion_phases' && (
                                                <div className="pt-2.5 border-t border-border/60 space-y-3">
                                                    <div className="overflow-x-auto">
                                                        <table className="w-full text-left border-collapse text-[10.5px] leading-snug">
                                                            <thead>
                                                                <tr className="border-b border-border/60 text-foreground/75 uppercase tracking-[0.06em] text-[9.5px]">
                                                                    <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'కళ (సంకేతం)' : 'Phase (Code)'}</th>
                                                                    <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'కోణం' : 'Angle'}</th>
                                                                    <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'కాంతి' : 'Lit'}</th>
                                                                    <th className="py-1.5 font-semibold text-sky-300/90">{lang === 'te' ? 'వైదిక తిథి' : 'Vedic Tithi'}</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-border/40 text-muted-foreground tabular-nums">
                                                                {[
                                                                    { phase: lang === 'te' ? 'New Moon (NM)' : 'New Moon (NM)', angle: '0°', lit: '0%', tithi: lang === 'te' ? 'అమావాస్య (30)' : 'Amavasya (30)' },
                                                                    { phase: lang === 'te' ? 'Waxing Crescent (WC)' : 'Waxing Crescent (WC)', angle: '1°–89°', lit: '1–49%', tithi: lang === 'te' ? 'శుక్ల పాడ్యమి–సప్తమి' : 'Shukla 1–7' },
                                                                    { phase: lang === 'te' ? 'First Quarter (FQ)' : 'First Quarter (FQ)', angle: '90°', lit: '50%', tithi: lang === 'te' ? 'శుక్ల అష్టమి' : 'Shukla Ashtami (8)' },
                                                                    { phase: lang === 'te' ? 'Waxing Gibbous (WG)' : 'Waxing Gibbous (WG)', angle: '91°–179°', lit: '51–99%', tithi: lang === 'te' ? 'శుక్ల నవమి–చతుర్దశి' : 'Shukla 9–14' },
                                                                    { phase: lang === 'te' ? 'Full Moon (FM)' : 'Full Moon (FM)', angle: '180°', lit: '100%', tithi: lang === 'te' ? 'పూర్ణిమ (15)' : 'Pournami (15)' },
                                                                    { phase: lang === 'te' ? 'Waning Gibbous (NG)' : 'Waning Gibbous (NG)', angle: '181°–269°', lit: '99–51%', tithi: lang === 'te' ? 'కృష్ణ పాడ్యమి–సప్తమి' : 'Krishna 1–7' },
                                                                    { phase: lang === 'te' ? 'Third Quarter (TQ / LQ)' : 'Third Quarter (TQ / LQ)', angle: '270°', lit: '50%', tithi: lang === 'te' ? 'కృష్ణ అష్టమి' : 'Krishna Ashtami (8)' },
                                                                    { phase: lang === 'te' ? 'Waning Crescent (NC)' : 'Waning Crescent (NC)', angle: '271°–359°', lit: '49–1%', tithi: lang === 'te' ? 'కృష్ణ నవమి–చతుర్దశి' : 'Krishna 9–14' },
                                                                ].map((row) => (
                                                                    <tr key={row.angle}>
                                                                        <td className="py-1 pr-2 font-semibold text-foreground/85 whitespace-nowrap">{row.phase}</td>
                                                                        <td className="py-1 pr-2 whitespace-nowrap">{row.angle}</td>
                                                                        <td className="py-1 pr-2 whitespace-nowrap">{row.lit}</td>
                                                                        <td className="py-1 text-sky-300/90 whitespace-nowrap">{row.tithi}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => setMoonCycleModalOpen(true)}
                                                        className="w-full py-2 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-[11px] font-semibold flex items-center justify-center gap-2 transition-colors"
                                                    >
                                                        <Orbit className="w-3.5 h-3.5" />
                                                        <span>
                                                            {lang === 'te'
                                                                ? 'చంద్ర నక్షత్ర / సంయుత మాసం & టైడల్ లాక్ యానిమేషన్ తెరవండి'
                                                                : 'Open Moon Sidereal & Tidal Lock Animation'}
                                                        </span>
                                                    </button>
                                                </div>
                                            )}

                                            {fact.id === 'calendar_comparison' && (
                                                <div className="pt-2.5 border-t border-border/60 overflow-x-auto">
                                                    <table className="w-full text-left border-collapse text-[10.5px] leading-snug">
                                                        <thead>
                                                            <tr className="border-b border-border/60 text-foreground/75 uppercase tracking-[0.06em] text-[9.5px]">
                                                                <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'క్యాలెండర్' : 'Calendar'}</th>
                                                                <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'ఆధారం' : 'Tracks'}</th>
                                                                <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'సంవత్సరం' : 'Year'}</th>
                                                                <th className="py-1.5 font-semibold">{lang === 'te' ? 'అయనాంత విచలనం?' : 'Solstice Drift?'}</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-border/40 text-muted-foreground">
                                                            {[
                                                                {
                                                                    cal: lang === 'te' ? 'గ్రెగోరియన్ (సౌర)' : 'Gregorian (Solar)',
                                                                    tracks: lang === 'te' ? 'భూమి వంపు / ఋతువులు (సాయన)' : "Earth's tilt / seasons (Tropical)",
                                                                    len: lang === 'te' ? '365 / 366 రో.' : '365 or 366 d',
                                                                    drift: lang === 'te' ? 'లేదు — లీప్ రోజులతో డిసెం. 21–22' : 'No — locked to Dec 21–22 via leap days'
                                                                },
                                                                {
                                                                    cal: lang === 'te' ? 'చైనీస్ (చాంద్రసౌర)' : 'Chinese (Lunisolar)',
                                                                    tracks: lang === 'te' ? 'చంద్ర కళలు + ఋతువులు (సాయన)' : "Moon phases + Earth's tilt (Tropical)",
                                                                    len: lang === 'te' ? '~354 / ~384 రో.' : '~354 or ~384 d',
                                                                    drift: lang === 'te' ? 'లేదు — అధిక మాసాలతో Dōngzhì స్థిరం' : 'No — leap months keep Dōngzhì anchored'
                                                                },
                                                                {
                                                                    cal: lang === 'te' ? 'వైదిక (చాంద్రసౌర)' : 'Vedic (Lunisolar)',
                                                                    tracks: lang === 'te' ? 'చంద్ర కళలు + నక్షత్రాలు (నిరయన)' : 'Moon phases + fixed stars (Sidereal)',
                                                                    len: lang === 'te' ? '~354 / ~384 రో.' : '~354 or ~384 d',
                                                                    drift: lang === 'te' ? 'అవును — 72 ఏళ్లకు ~1 రో.' : 'Yes — drifts ~1 day per 72 years',
                                                                    highlight: true
                                                                },
                                                                {
                                                                    cal: lang === 'te' ? 'ఇస్లామిక్ (చాంద్రమాన)' : 'Islamic (Pure Lunar)',
                                                                    tracks: lang === 'te' ? 'చంద్ర కళలు మాత్రమే' : 'Moon phases only',
                                                                    len: lang === 'te' ? '~354 రో.' : '~354 d',
                                                                    drift: lang === 'te' ? 'అవును — ఏటా ~11 రో. వెనక్కి' : 'Yes — shifts back ~11 days every year'
                                                                }
                                                            ].map((row) => (
                                                                <tr key={row.cal} className={row.highlight ? 'text-primary/95' : ''}>
                                                                    <td className={`py-1.5 pr-2 font-semibold whitespace-nowrap align-top ${row.highlight ? 'text-primary' : 'text-foreground/85'}`}>{row.cal}</td>
                                                                    <td className="py-1.5 pr-2 align-top">{row.tracks}</td>
                                                                    <td className="py-1.5 pr-2 whitespace-nowrap tabular-nums align-top">{row.len}</td>
                                                                    <td className="py-1.5 align-top">{row.drift}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}

                                            {fact.id === 'maasam_names' && (
                                                <div className="pt-2.5 border-t border-border/60 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]">
                                                    {MAASAM_NAKSHATRA_ORIGINS.map((origin, idx) => {
                                                        const maasamName = (lang === 'te' ? MAASAMS_TE : MAASAMS_EN)[idx];
                                                        const isCurrent = data.amantha === maasamName;
                                                        return (
                                                            <div
                                                                key={MAASAMS_EN[idx]}
                                                                className={`flex items-baseline justify-between gap-2 py-0.5 ${isCurrent ? 'text-primary' : 'text-foreground/75'}`}
                                                            >
                                                                <span className={`font-semibold truncate tabular-nums ${isCurrent ? 'text-primary' : 'text-foreground/85'}`}>
                                                                    {idx + 1}. {maasamName}
                                                                </span>
                                                                <span className={`text-[10px] truncate shrink-0 max-w-[52%] text-right ${isCurrent ? 'text-primary/90' : 'text-muted-foreground'}`}>
                                                                    ← {origin[lang]}
                                                                </span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}

                                            {fact.id === 'spin_orbit_directions' && (
                                                <div className="pt-2.5 border-t border-border/60 space-y-3">
                                                    <div className="overflow-x-auto">
                                                        <table className="w-full text-left border-collapse text-[10.5px] leading-snug">
                                                            <thead>
                                                                <tr className="border-b border-border/60 text-foreground/75 uppercase tracking-[0.06em] text-[9.5px]">
                                                                    <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'గ్రహం' : 'Planet'}</th>
                                                                    <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'భ్రమణం' : 'Spin'}</th>
                                                                    <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'కక్ష్య' : 'Orbit'}</th>
                                                                    <th className="py-1.5 pr-2 font-semibold">{lang === 'te' ? 'వంపు' : 'Tilt'}</th>
                                                                    <th className="py-1.5 font-semibold">{lang === 'te' ? 'వివరాలు' : 'Notes'}</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-border/40 text-muted-foreground">
                                                                {PLANETARY_DIRECTION_TABLE.map((row) => (
                                                                    <tr key={row.id} className={row.highlight ? 'text-primary/95' : ''}>
                                                                        <td className={`py-1.5 pr-2 font-semibold whitespace-nowrap align-top ${row.highlight ? 'text-primary' : 'text-foreground/85'}`}>
                                                                            {row.planet[lang]}
                                                                        </td>
                                                                        <td className={`py-1.5 pr-2 whitespace-nowrap align-top ${row.retrograde ? 'text-amber-300 font-semibold' : ''}`}>
                                                                            {row.spin[lang]}
                                                                        </td>
                                                                        <td className="py-1.5 pr-2 whitespace-nowrap align-top">{row.orbit[lang]}</td>
                                                                        <td className="py-1.5 pr-2 whitespace-nowrap align-top tabular-nums">{row.tilt}</td>
                                                                        <td className="py-1.5 align-top">{row.note[lang]}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenSiderealModal('venus')}
                                                        className="w-full py-2 px-3 rounded-xl bg-primary/15 hover:bg-primary/25 border border-primary/40 text-primary text-[11px] font-semibold flex items-center justify-center gap-2 transition-colors"
                                                    >
                                                        <Orbit className="w-3.5 h-3.5" />
                                                        <span>
                                                            {lang === 'te'
                                                                ? 'నక్షత్ర దినం vs సౌర దినం యానిమేషన్ తెరవండి'
                                                                : 'Open Sidereal vs Solar Day Animation'}
                                                        </span>
                                                    </button>
                                                </div>
                                            )}

                                            {fact.id === 'pushkaralu' && (
                                                <div className="pt-2.5 border-t border-border/60 grid grid-cols-3 gap-x-3 gap-y-2">
                                                    {PUSHKARALU_RIVERS.map((river, idx) => {
                                                        const rasiName = (lang === 'te' ? RASIS_TE : RASIS_EN)[idx];
                                                        const isActive = idx === data.jupiterRasiIdx;
                                                        return (
                                                            <div
                                                                key={river.en}
                                                                className="text-[10.5px] leading-tight min-w-0"
                                                            >
                                                                <div className={`font-semibold truncate ${isActive ? 'text-primary' : 'text-foreground/75'}`}>{rasiName}</div>
                                                                <div className={`truncate ${isActive ? 'text-primary/85' : 'text-muted-foreground/70'}`}>{river[lang]}</div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                            </div>
                        </div>
                        )}

                        {/* Shared Panel Footer (visible on all tabs) */}
                        <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between gap-3">
                            <button
                                onClick={() => setShowFeedback(true)}
                                className="text-[10.5px] text-muted-foreground hover:text-primary underline underline-offset-2 transition-colors"
                            >
                                {lang === 'te' ? 'అభిప్రాయం / సమస్య తెలపండి' : 'Send feedback / report issue'}
                            </button>
                        </div>
                    </div>
                </aside>

                {/* Shared Draggable Split-Pane Divider (horizontal on mobile, vertical on desktop) */}
                {isPanelVisible && (
                    <div
                        onPointerDown={handlePanelResizeStart}
                        onDoubleClick={handlePanelResizeReset}
                        onKeyDown={handlePanelResizeKeyDown}
                        tabIndex={0}
                        className={`relative z-50 shrink-0 touch-none select-none flex items-center justify-center transition-colors duration-200 group outline-none h-2.5 w-full cursor-row-resize lg:h-full lg:w-2 lg:cursor-col-resize before:content-[''] before:absolute before:-inset-y-2 before:inset-x-0 lg:before:inset-y-0 lg:before:-inset-x-2 focus-visible:bg-primary/35 ${isDraggingPanel ? 'bg-primary/40' : 'bg-border/70 hover:bg-primary/30'}`}
                        role="separator"
                        aria-orientation={isDesktop ? "vertical" : "horizontal"}
                        aria-label="Resize split view"
                        aria-valuemin={isDesktop ? MIN_PANEL_WIDTH_PX : MIN_SHEET_HEIGHT_VH}
                        aria-valuemax={isDesktop ? Math.max(MIN_PANEL_WIDTH_PX, (splitContainerRef.current?.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1280)) - MIN_CANVAS_WIDTH_PX - 8) : MAX_SHEET_HEIGHT_VH}
                        aria-valuenow={isDesktop ? Math.round(panelWidthPx) : Math.round(sheetHeightVh)}
                        title="Drag to resize • Double-click to reset"
                    >
                        <div className={`rounded-full transition-all w-12 h-1 lg:w-0.5 lg:h-12 ${isDraggingPanel ? 'bg-yellow-300 scale-110 shadow-[0_0_10px_rgba(250,204,21,0.7)]' : 'bg-white/35 group-hover:bg-yellow-400 group-focus-visible:bg-yellow-300'}`} />
                    </div>
                )}

                {/* Main Area (Canvas & Global Overlays) */}
                <main className="flex-1 relative z-0 isolate overflow-hidden flex flex-col bg-black min-w-0 min-h-0">

                    <div className={`flex-1 min-w-0 min-h-0 relative z-0 isolate ${isDraggingPanel ? 'pointer-events-none select-none' : ''}`}>
                        <Canvas
                            key={canvasKey}
                            camera={{ position: [0, 420, 670], fov: 45, far: 10000 }}
                            dpr={[1, 2]}
                            gl={{ powerPreference: 'default', antialias: true, failIfMajorPerformanceCaveat: false }}
                            resize={{ scroll: true, debounce: 50 }}
                            onCreated={({ gl }) => {
                                canvasCleanupRef.current?.();
                                const canvas = gl.domElement;
                                const handleContextLost = (e) => {
                                    e.preventDefault();
                                    setContextLost(true);
                                    if (contextRestoreTimerRef.current) {
                                        window.clearTimeout(contextRestoreTimerRef.current);
                                    }
                                    // If the browser doesn't auto-restore WebGL within 1.5s, remount the Canvas cleanly.
                                    contextRestoreTimerRef.current = window.setTimeout(() => {
                                        setCanvasKey(prev => prev + 1);
                                        setContextLost(false);
                                    }, 1500);
                                };
                                const handleContextRestored = () => {
                                    if (contextRestoreTimerRef.current) {
                                        window.clearTimeout(contextRestoreTimerRef.current);
                                        contextRestoreTimerRef.current = null;
                                    }
                                    setContextLost(false);
                                };
                                canvas.addEventListener('webglcontextlost', handleContextLost, false);
                                canvas.addEventListener('webglcontextrestored', handleContextRestored, false);
                                canvasCleanupRef.current = () => {
                                    canvas.removeEventListener('webglcontextlost', handleContextLost, false);
                                    canvas.removeEventListener('webglcontextrestored', handleContextRestored, false);
                                };
                            }}
                        >
                            <Stars radius={700} depth={150} count={8000} factor={8} saturation={0} fade speed={0.2} />
                            <SolarSystem speed={speed} paused={paused} anchorJD={anchorJD} location={{ ...location, lang }} onUpdate={setData} sweReady={ready} targetsRef={celestialRefs} onFocus={handleSceneSelect} focusTarget={cameraTarget} eclipse={data.eclipse} highlightedLimb={highlightedLimb} />
                            <ResponsiveCameraRig />
                            <CameraFollower target={cameraTarget} targetsRef={celestialRefs} viewPreset={viewPreset} />
                            <OrbitControls
                                makeDefault
                                enableDamping
                                dampingFactor={0.07}
                                screenSpacePanning={false}
                                zoomSpeed={1.0}
                                rotateSpeed={0.75}
                                panSpeed={0.85}
                            />
                        </Canvas>
                        {contextLost && (
                            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/80 text-white/75 text-xs">
                                <span>Restoring 3D view…</span>
                                <button
                                    onClick={() => {
                                        if (contextRestoreTimerRef.current) {
                                            window.clearTimeout(contextRestoreTimerRef.current);
                                            contextRestoreTimerRef.current = null;
                                        }
                                        setContextLost(false);
                                        setCanvasKey(prev => prev + 1);
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-medium transition-colors"
                                >
                                    Reload view
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Interactive Graha / Rasi / Nakshatra Info Popup (outside isolated Canvas stacking context) */}
                    <EntityInfoPopup
                        target={selectedEntity}
                        lang={lang}
                        grahaLongs={data.grahaLongs}
                        moonActiveNakIdx={data.moonActiveNakIdx}
                        moonActivePada={data.moonActivePada}
                        panelVisible={isPanelVisible}
                        onSelectTarget={handleSceneSelect}
                        onClose={() => setSelectedEntity(null)}
                        onOpenSiderealModal={handleOpenSiderealModal}
                        onOpenMoonModal={() => setMoonCycleModalOpen(true)}
                        onZoomToTarget={handleZoomToZodiac}
                    />

                    {/* Non-overlapping Eclipse HUD Pill (viewport-anchored above 3D view) */}
                    {data.eclipse && (() => {
                        const isSolar = data.eclipse.type === 'SOLAR';
                        const eclipseName = isSolar ? ui.solarEclipse : ui.lunarEclipse;
                        const classKeyMap = {
                            Total: ui.eclipseTotal,
                            Partial: ui.eclipsePartial,
                            Annular: ui.eclipseAnnular,
                            Penumbral: ui.eclipsePenumbral,
                            Hybrid: ui.eclipseHybrid,
                        };
                        const eclipseClassLabel = classKeyMap[data.eclipse.classification] || data.eclipse.classification;
                        return (
                            <div
                                className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-[200] max-w-[calc(100%-2rem)] transition-all ${!isPanelVisible ? 'top-16 lg:top-4' : 'top-4'}`}
                            >
                                <div
                                    className={`flex items-center gap-2 sm:gap-2.5 px-3.5 py-1.5 rounded-full backdrop-blur-md border shadow-[0_8px_32px_rgba(0,0,0,0.65)] ${
                                        isSolar
                                            ? 'bg-[#120d05]/85 border-amber-500/45 text-amber-200'
                                            : 'bg-[#140709]/85 border-red-500/45 text-red-200'
                                    }`}
                                >
                                    <span
                                        className={`w-2 h-2 rounded-full shrink-0 animate-pulse ${
                                            isSolar ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]' : 'bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.9)]'
                                        }`}
                                    />
                                    <span className="text-xs leading-none shrink-0" aria-hidden="true">
                                        {isSolar ? '🌑' : '🌕'}
                                    </span>
                                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] whitespace-nowrap truncate">
                                        {eclipseName}
                                    </span>
                                    {eclipseClassLabel && (
                                        <>
                                            <span className={`hidden sm:inline w-px h-3 shrink-0 ${isSolar ? 'bg-amber-400/30' : 'bg-red-400/30'}`} />
                                            <span className={`hidden sm:inline text-[10px] font-semibold uppercase tracking-[0.1em] whitespace-nowrap ${isSolar ? 'text-amber-300/90' : 'text-red-300/90'}`}>
                                                {eclipseClassLabel}
                                            </span>
                                        </>
                                    )}
                                    {data.eclipse.magnitude > 0 && (
                                        <>
                                            <span className={`hidden md:inline w-px h-3 shrink-0 ${isSolar ? 'bg-amber-400/30' : 'bg-red-400/30'}`} />
                                            <span className="hidden md:inline text-[10px] font-medium tabular-nums text-white/65 tracking-wider whitespace-nowrap">
                                                {ui.eclipseMagShort} {data.eclipse.magnitude.toFixed(4)}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })()}

                    {/* Quick Camera View Presets Bar + Compact Legend Toggle */}
                    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-[250] flex flex-col items-center gap-2 max-w-[calc(100%-2rem)]">
                        {showLegend && (
                            <div className="w-[270px] sm:w-[300px] rounded-2xl bg-[#0a0b10] border border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.9)] p-3 space-y-2 text-[11px] animate-panel-enter">
                                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                                    <span className="font-semibold uppercase tracking-[0.12em] text-primary text-[10px]">
                                        {lang === 'te' ? '3D రంగుల వివరణ' : 'Visual Guide'}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setShowLegend(false)}
                                        className="text-white/50 hover:text-white text-xs leading-none px-1"
                                        aria-label="Close visual guide"
                                    >
                                        ×
                                    </button>
                                </div>
                                <div className="space-y-1.5 text-white/80">
                                    <div className="flex items-start gap-2">
                                        <span className="w-2.5 h-2.5 rounded-sm bg-yellow-400/50 border border-yellow-400 shrink-0 mt-0.5" />
                                        <span>{lang === 'te' ? 'పసుపు ఫ్యాన్: తిథి కోణం (సూర్య–చంద్ర దూరం, 12° = 1 తిథి)' : 'Yellow wedge: Tithi angle (Sun–Moon, 12° = 1 Tithi)'}</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/60 border border-amber-400 shrink-0 mt-0.5" />
                                        <span>{lang === 'te' ? 'కాషాయ చక్రం & కిరణం: ప్రస్తుత సూర్య రాశి' : 'Amber wheel & beam: active Sun Rasi'}</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="w-2.5 h-2.5 rounded-sm bg-sky-400/60 border border-sky-300 shrink-0 mt-0.5" />
                                        <span>{lang === 'te' ? 'నీలం చక్రం & కిరణం: ప్రస్తుత చంద్ర నక్షత్రం' : 'Cyan wheel & beam: active Moon Nakshatra'}</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full border-2 border-emerald-400 shrink-0 mt-0.5" />
                                        <span>{lang === 'te' ? 'ఆకుపచ్చ / గులాబీ రింగ్స్: రాహు / కేతు' : 'Green / pink rings: Rahu / Ketu nodes'}</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <span className="w-2.5 h-2.5 rounded-sm bg-red-500/50 border border-red-400 shrink-0 mt-0.5" />
                                        <span>{lang === 'te' ? 'ఎరుపు / కాషాయ శంకువు: గ్రహణ ఛాయ (గ్రహణ రోజులలో)' : 'Red / amber cone: eclipse shadow (on eclipse dates)'}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div className="flex items-center gap-1 px-1.5 py-1.5 rounded-full bg-[#0a0b10]/85 backdrop-blur-md border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.65)] overflow-x-auto max-w-full">
                        {[
                            {
                                id: 'chakra',
                                label: lang === 'te' ? 'చక్రం' : 'Chakra',
                                action: () => triggerPreset('chakra', { position: [0, 2480, 190], target: [0, 0, 0], focus: 'SUN' }),
                            },
                            {
                                id: 'solar',
                                label: lang === 'te' ? 'సౌర వ్యవస్థ' : 'Solar',
                                action: () => triggerPreset('solar', { position: [0, 420, 670], target: [0, 0, 0], focus: 'SUN' }),
                            },
                            {
                                id: 'earth-moon',
                                label: lang === 'te' ? 'భూమి–చంద్ర' : 'Earth–Moon',
                                action: () => triggerPreset('earth-moon', { position: [0, 72, 112], followTarget: 'EARTH', focus: 'EARTH' }),
                            },
                            {
                                id: 'reset',
                                label: lang === 'te' ? 'రీసెట్' : 'Reset',
                                action: () => {
                                    setHighlightedLimb(null);
                                    setSelectedEntity(null);
                                    triggerPreset('solar', { position: [0, 420, 670], target: [0, 0, 0], focus: 'SUN' });
                                },
                            },
                        ].map((preset) => {
                            const isSelected = viewPreset?.id === preset.id && preset.id !== 'reset';
                            return (
                                <button
                                    key={preset.id}
                                    type="button"
                                    onClick={preset.action}
                                    className={`px-3 py-1 rounded-full text-[10.5px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap transition-all ${
                                        isSelected
                                            ? 'bg-primary/20 text-primary border border-primary/45'
                                            : 'text-white/70 hover:text-white hover:bg-white/10 border border-transparent'
                                    }`}
                                >
                                    {preset.label}
                                </button>
                            );
                        })}
                        <span className="w-px h-4 bg-white/15 shrink-0 mx-0.5" />
                        <button
                            type="button"
                            onClick={() => setShowLegend((v) => !v)}
                            className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap transition-all ${
                                showLegend
                                    ? 'bg-primary/20 text-primary border border-primary/45'
                                    : 'text-white/70 hover:text-white hover:bg-white/10 border border-transparent'
                            }`}
                        >
                            {lang === 'te' ? 'వివరణ' : 'Legend'}
                        </button>
                        </div>
                    </div>

                    {/* Desktop Collapse Button (when panel is open) */}
                    {isPanelVisible && (
                        <button
                            onClick={() => setIsPanelVisible(false)}
                            className="hidden lg:flex absolute bottom-6 left-6 z-50 w-11 h-11 rounded-full bg-[#0a0b10] border border-white/15 text-white shadow-2xl transition-all hover:bg-yellow-500/20 hover:border-yellow-500/50 items-center justify-center"
                            aria-label="Hide panel"
                        >
                            <svg
                                className="w-5 h-5"
                                fill="none" stroke="currentColor" viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                            </svg>
                        </button>
                    )}

                    {/* Minimal Top-Left Expand Trigger (when collapsed) */}
                    {!isPanelVisible && (
                        <button
                            onClick={() => setIsPanelVisible(true)}
                            className="fixed lg:absolute top-4 left-4 z-40 flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0a0b10] border border-white/15 hover:border-yellow-500/50 text-white hover:text-yellow-300 shadow-2xl transition-all text-xs sm:text-sm font-bold uppercase tracking-[0.14em] group"
                            aria-label="Open Panchaangam panel"
                        >
                            <span>{ui.title}</span>
                            <svg
                                className="w-4 h-4 text-yellow-400/80 group-hover:text-yellow-300 group-hover:translate-x-0.5 transition-transform"
                                fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    )}

                    {/* Floating Language Toggle (when detailed panel is collapsed) */}
                    {!isPanelVisible && (
                        <div className="fixed lg:absolute top-4 right-4 z-40 flex bg-[#0a0b10] rounded-xl p-1 border border-white/15 shadow-2xl">
                            <button
                                onClick={() => setLang('en')}
                                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${lang === 'en' ? 'bg-yellow-500 text-black shadow-[0_0_16px_rgba(234,179,8,0.3)]' : 'text-white/55 hover:text-white'}`}
                            >
                                EN
                            </button>
                            <button
                                onClick={() => setLang('te')}
                                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${lang === 'te' ? 'bg-yellow-500 text-black shadow-[0_0_16px_rgba(234,179,8,0.3)]' : 'text-white/55 hover:text-white'}`}
                            >
                                తె
                            </button>
                        </div>
                    )}
                </main>
            </div>
            <StoryTutorial
                open={ready && showTutorial}
                onClose={handleCloseTutorial}
                lang={lang}
                onLangChange={setLang}
            />
            <FeedbackModal
                open={showFeedback}
                onClose={() => setShowFeedback(false)}
                lang={lang}
            />
            <SiderealSolarModal
                open={siderealModalOpen}
                initialPlanetId={siderealModalPlanet}
                onClose={() => setSiderealModalOpen(false)}
                lang={lang}
            />
            <MoonCycleModal
                open={moonCycleModalOpen}
                onClose={() => setMoonCycleModalOpen(false)}
                lang={lang}
            />
        </TooltipProvider>
    );
}