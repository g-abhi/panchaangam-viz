// Names of the stars in src/data/stars.js, from their designations: 'al-2Lib' is α² Librae.

const GREEK = {
    al: 'α', be: 'β', ga: 'γ', de: 'δ', ep: 'ε', ze: 'ζ', et: 'η', th: 'θ', io: 'ι', ka: 'κ', la: 'λ', mu: 'μ',
    nu: 'ν', xi: 'ξ', omi: 'ο', pi: 'π', rh: 'ρ', si: 'σ', ta: 'τ', up: 'υ', ph: 'φ', ch: 'χ', ps: 'ψ', ome: 'ω',
};
const SUPERSCRIPT = { 1: '¹', 2: '²' };
const GENITIVE = {
    And: 'Andromedae', Aql: 'Aquilae', Aqr: 'Aquarii', Ari: 'Arietis', Boo: 'Boötis', Cap: 'Capricorni', Cnc: 'Cancri',
    Crv: 'Corvi', Del: 'Delphini', Gem: 'Geminorum', Hya: 'Hydrae', Leo: 'Leonis', Lib: 'Librae', Ori: 'Orionis',
    Peg: 'Pegasi', Psc: 'Piscium', Sco: 'Scorpii', Sgr: 'Sagittarii', Tau: 'Tauri', Vir: 'Virginis',
};
// The better-known names approved by the International Astronomical Union.
const PROPER = {
    alAnd: 'Alpheratz', alAql: 'Altair', gaAql: 'Tarazed', alAqr: 'Sadalmelik', beAqr: 'Sadalsuud', alAri: 'Hamal', beAri: 'Sheratan',
    alBoo: 'Arcturus', epBoo: 'Izar', deCap: 'Deneb Algedi', gaCrv: 'Gienah', alGem: 'Castor', beGem: 'Pollux', gaGem: 'Alhena',
    alHya: 'Alphard', alLeo: 'Regulus', beLeo: 'Denebola', 'ga-1Leo': 'Algieba', deLeo: 'Zosma', 'al-2Lib': 'Zubenelgenubi',
    beLib: 'Zubeneschamali', alOri: 'Betelgeuse', beOri: 'Rigel', gaOri: 'Bellatrix', deOri: 'Mintaka', epOri: 'Alnilam',
    zeOri: 'Alnitak', kaOri: 'Saiph', alPeg: 'Markab', bePeg: 'Scheat', gaPeg: 'Algenib', epPeg: 'Enif', alSco: 'Antares',
    deSco: 'Dschubba', laSco: 'Shaula', thSco: 'Sargas', epSgr: 'Kaus Australis', siSgr: 'Nunki', alTau: 'Aldebaran',
    beTau: 'Elnath', etTau: 'Alcyone', '17Tau': 'Electra', '20Tau': 'Maia', '23Tau': 'Merope', '27Tau': 'Atlas', '19Tau': 'Taygeta', '16Tau': 'Celaeno',
    alVir: 'Spica', gaVir: 'Porrima', epVir: 'Vindemiatrix',
};

/** "Regulus (α Leonis)", or "θ Hydrae" for a star without a well-known name. */
export const starName = (id) => {
    const [, letter, number, constellation] = /^(\d+|[a-z]+)-?(\d)?([A-Z][a-z]{2})$/.exec(id);
    const designation = `${GREEK[letter] ?? letter}${SUPERSCRIPT[number] ?? ''} ${GENITIVE[constellation]}`;
    return PROPER[id] ? `${PROPER[id]} (${designation})` : designation;
};
