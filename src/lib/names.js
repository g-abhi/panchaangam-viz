// Names for display. In English, a graha or Rashi with an English name is followed by its Sanskrit name: "Jupiter (Guru)".
// Sanskrit is spelled in IAST; see docs/ACCURACY.md.

import { GRAHA_INFO } from '../data/astrologyData.js';
import { RASIS } from '../data/calendarNames.js';

export const rashiName = (index, lang) => (lang === 'te' ? RASIS.te[index] : `${RASIS.en[index]} (${RASIS.sanskrit[index]})`);

/** Of two Sanskrit names, such as Guru / Brihaspati, the first is used. Rahu and Ketu are Sanskrit already. */
export const grahaName = (key, lang) => {
    const { name, sanskrit, isNode } = GRAHA_INFO[key];
    return lang === 'te' || isNode ? name[lang] : `${name.en} (${sanskrit.en.split(' / ')[0]})`;
};

/** An IAST name in plain letters, for URLs: "Āśleṣā" becomes "Ashlesha". */
export const withoutMarks = (name) => name
    .replace(/[śṣ]/g, 'sh').replace(/[ŚṢ]/g, 'Sh').replace(/ṛ/g, 'ri').replace(/c(?!h)/g, 'ch').replace(/C(?!h)/g, 'Ch')
    .normalize('NFD').replace(/\p{M}/gu, '');
