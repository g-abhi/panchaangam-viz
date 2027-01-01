// Large numbers in words each reader knows: millions in English, lakhs and crores in Telugu.

const round = (value) => Number(value.toPrecision(3));

/** A number to three figures, such as "69.7 million" or "6.97 కోట్ల". */
export const roughly = (value, lang) => {
    if (lang === 'te') {
        if (value >= 1e7) return `${round(value / 1e7).toLocaleString('en-IN')} కోట్ల`;
        if (value >= 1e5) return `${round(value / 1e5)} లక్షల`;
    } else if (value >= 1e6) return `${round(value / 1e6).toLocaleString('en-US')} million`;
    return round(value).toLocaleString(lang === 'te' ? 'en-IN' : 'en-US');
};

/** Every digit, grouped the way the reader's language does it. */
export const exactly = (value, lang) => value.toLocaleString(lang === 'te' ? 'en-IN' : 'en-US');
