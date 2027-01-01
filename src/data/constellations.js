// Star figures for the sky behind the zodiac ring.
// Stars are named by catalogue designation ("alLeo" is α Leonis); their real positions and
// magnitudes are in stars.js, which `npm run build:stars` regenerates from these lists.
// Each entry of `lines` is a chain of stars joined in order.

/**
 * The stars of each Nakshatra, in the usual identification (E. Burgess, 1860). Texts differ on
 * some of them. Shatabhisha ("a hundred") and Revati (32) are large groups of faint stars that the texts do not
 * list one by one: `around` takes the nearest ones to the principal star, which is the brightest of Shatabhisha
 * and the southernmost of Revati (Surya Siddhanta 8).
 * `body` is a chain of other stars that the symbol follows, which are not part of the Nakshatra.
 */
export const NAKSHATRA_FIGURES = {
    'Ashwini': { label: { en: 'Aries', te: 'మేష రాశి' }, stars: ['alAri', 'beAri', 'gaAri'], lines: [['alAri', 'beAri', 'gaAri']] },
    'Bharani': { label: { en: 'Aries', te: 'మేష రాశి' }, stars: ['35Ari', '39Ari', '41Ari'], lines: [['35Ari', '39Ari', '41Ari', '35Ari']] },
    'Krittika': { label: { en: 'Pleiades', te: 'కృత్తికల గుంపు (Pleiades)' }, stars: ['16Tau', '17Tau', '19Tau', '20Tau', '23Tau', 'etTau', '27Tau'], lines: [['19Tau', '17Tau', '23Tau', 'etTau', '20Tau', '19Tau'], ['etTau', '27Tau']] },
    'Rohini': { label: { en: 'Taurus', te: 'వృషభ రాశి' }, stars: ['alTau', 'th-2Tau', 'gaTau', 'de-1Tau', 'epTau'], lines: [['alTau', 'th-2Tau', 'gaTau', 'de-1Tau', 'epTau']] },
    'Mrigashira': { label: { en: 'Orion', te: 'ఓరియన్ (Orion)' }, stars: ['laOri', 'ph-1Ori', 'ph-2Ori'], lines: [['ph-1Ori', 'laOri', 'ph-2Ori', 'ph-1Ori']] },
    'Arudra': { label: { en: 'Betelgeuse, in Orion', te: 'బీటెల్‌జూస్ (Betelgeuse)' }, stars: ['alOri'], lines: [] },
    'Punarvasu': { label: { en: 'Castor and Pollux, in Gemini', te: 'కాస్టర్, పోలక్స్ (Castor, Pollux)' }, stars: ['alGem', 'beGem'], lines: [['alGem', 'beGem']] },
    'Pushyami': { label: { en: 'Cancer', te: 'కర్కాటక రాశి' }, stars: ['gaCnc', 'deCnc', 'thCnc'], lines: [['gaCnc', 'deCnc', 'thCnc']] },
    'Ashlesha': { label: { en: 'head of Hydra', te: 'హైడ్రా తల (Hydra)' }, stars: ['deHya', 'epHya', 'etHya', 'rhHya', 'siHya'], lines: [['epHya', 'deHya', 'siHya', 'etHya', 'rhHya', 'epHya']], body: ['epHya', 'zeHya', 'thHya', 'ioHya', 'ta-2Hya', 'ta-1Hya', 'alHya', 'up-1Hya', 'up-2Hya', 'laHya'] },
    'Magha': { label: { en: 'Leo', te: 'సింహ రాశి' }, stars: ['alLeo', 'etLeo', 'ga-1Leo', 'zeLeo', 'muLeo', 'epLeo'], lines: [['alLeo', 'etLeo', 'ga-1Leo', 'zeLeo', 'muLeo', 'epLeo']] },
    'Purva Phalguni': { label: { en: 'Leo', te: 'సింహ రాశి' }, stars: ['deLeo', 'thLeo'], lines: [['deLeo', 'thLeo']] },
    'Uttara Phalguni': { label: { en: 'Leo', te: 'సింహ రాశి' }, stars: ['beLeo', '93Leo'], lines: [['beLeo', '93Leo']] },
    'Hasta': { label: { en: 'Corvus', te: 'కార్వస్ (Corvus)' }, stars: ['alCrv', 'beCrv', 'gaCrv', 'deCrv', 'epCrv'], lines: [['alCrv', 'epCrv', 'gaCrv', 'deCrv', 'beCrv', 'epCrv']] },
    'Chitra': { label: { en: 'Spica, in Virgo', te: 'స్పైకా (Spica)' }, stars: ['alVir'], lines: [] },
    'Swati': { label: { en: 'Arcturus, in Boötes', te: 'ఆర్క్‌టురస్ (Arcturus)' }, stars: ['alBoo'], lines: [] },
    'Vishakha': { label: { en: 'Libra', te: 'తుల రాశి' }, stars: ['al-2Lib', 'beLib', 'gaLib', 'io-1Lib'], lines: [['al-2Lib', 'beLib', 'gaLib', 'io-1Lib', 'al-2Lib']] },
    'Anuradha': { label: { en: 'Scorpius', te: 'వృశ్చిక రాశి' }, stars: ['be-1Sco', 'deSco', 'piSco'], lines: [['be-1Sco', 'deSco', 'piSco']] },
    'Jyeshtha': { label: { en: 'Antares, in Scorpius', te: 'అంటారెస్ (Antares)' }, stars: ['alSco', 'siSco', 'taSco'], lines: [['siSco', 'alSco', 'taSco']] },
    'Mula': { label: { en: 'tail of Scorpius', te: 'వృశ్చికం తోక' }, stars: ['epSco', 'mu-1Sco', 'ze-2Sco', 'etSco', 'thSco', 'io-1Sco', 'kaSco', 'laSco', 'upSco'], lines: [['epSco', 'mu-1Sco', 'ze-2Sco', 'etSco', 'thSco', 'io-1Sco', 'kaSco', 'laSco', 'upSco']] },
    'Purvashadha': { label: { en: 'Sagittarius', te: 'ధనుస్సు రాశి' }, stars: ['deSgr', 'epSgr'], lines: [['deSgr', 'epSgr']] },
    'Uttarashadha': { label: { en: 'Sagittarius', te: 'ధనుస్సు రాశి' }, stars: ['siSgr', 'zeSgr'], lines: [['siSgr', 'zeSgr']] },
    'Shravana': { label: { en: 'Altair, in Aquila', te: 'ఆల్టెయిర్ (Altair)' }, stars: ['alAql', 'beAql', 'gaAql'], lines: [['gaAql', 'alAql', 'beAql']] },
    'Dhanishta': { label: { en: 'Delphinus', te: 'డెల్ఫినస్ (Delphinus)' }, stars: ['alDel', 'beDel', 'deDel', 'ga-2Del'], lines: [['beDel', 'alDel', 'ga-2Del', 'deDel', 'beDel']] },
    'Shatabhisha': { label: { en: 'Aquarius', te: 'కుంభ రాశి' }, stars: ['laAqr'], lines: [], around: { star: 'laAqr', count: 100, only: 'fainter' } },
    'Purva Bhadrapada': { label: { en: 'Pegasus', te: 'పెగాసస్ (Pegasus)' }, stars: ['alPeg', 'bePeg'], lines: [['alPeg', 'bePeg']] },
    'Uttara Bhadrapada': { label: { en: 'Pegasus and Andromeda', te: 'పెగాసస్, ఆండ్రోమెడా (Pegasus, Andromeda)' }, stars: ['gaPeg', 'alAnd'], lines: [['gaPeg', 'alAnd']] },
    'Revati': { label: { en: 'Pisces', te: 'మీన రాశి' }, stars: ['zePsc'], lines: [], around: { star: 'zePsc', count: 32, only: 'north' } },
};

/**
 * The modern constellations those stars belong to. `lines` is the usual stick figure; `more` adds fainter
 * stars of the same constellation that fill out limbs and heads. `rasi` is the Rasi of the same name.
 */
export const SKY_FIGURES = [
    { name: 'Aries', rasi: 0, lines: [['41Ari', 'alAri', 'beAri', 'gaAri']], more: [['41Ari', 'nuAri', 'thAri', 'alAri']] },
    { name: 'Taurus', rasi: 1, lines: [['zeTau', 'alTau', 'th-2Tau', 'gaTau', 'de-1Tau', 'epTau', 'beTau'], ['gaTau', 'laTau', 'xiTau', 'omiTau']], more: [['laTau', 'muTau', 'nuTau']] },
    { name: 'Gemini', rasi: 2, lines: [['alGem', 'taGem', 'epGem', 'muGem', 'etGem'], ['epGem', 'nuGem'], ['taGem', 'ioGem', 'upGem', 'beGem'], ['upGem', 'kaGem'], ['upGem', 'deGem', 'zeGem', 'gaGem'], ['deGem', 'laGem', 'xiGem']], more: [['taGem', 'thGem']] },
    { name: 'Cancer', rasi: 3, lines: [['ioCnc', 'gaCnc', 'deCnc', 'alCnc'], ['deCnc', 'beCnc']], more: [['gaCnc', 'xiCnc'], ['gaCnc', 'chCnc'], ['alCnc', 'kaCnc'], ['deCnc', 'zeCnc']] },
    { name: 'Leo', rasi: 4, lines: [['alLeo', 'etLeo', 'ga-1Leo', 'zeLeo', 'muLeo', 'epLeo'], ['ga-1Leo', 'deLeo', 'beLeo', 'thLeo', 'alLeo'], ['deLeo', 'thLeo']], more: [['epLeo', 'laLeo', 'kaLeo', 'muLeo'], ['thLeo', 'chLeo'], ['alLeo', 'psLeo']] },
    { name: 'Virgo', rasi: 5, lines: [['alVir', 'thVir', 'gaVir', 'etVir', 'beVir', 'nuVir'], ['gaVir', 'deVir', 'epVir'], ['deVir', 'zeVir', 'alVir'], ['zeVir', 'taVir', '109Vir'], ['alVir', 'kaVir', 'laVir']], more: [['109Vir', 'muVir', 'laVir'], ['epVir', 'rhVir']] },
    { name: 'Libra', rasi: 6, lines: [['siLib', 'al-2Lib', 'beLib', 'gaLib'], ['al-2Lib', 'gaLib'], ['gaLib', 'upLib', 'taLib']] },
    { name: 'Scorpius', rasi: 7, lines: [['be-1Sco', 'deSco', 'piSco', 'rhSco'], ['deSco', 'siSco', 'alSco', 'taSco', 'epSco', 'mu-1Sco', 'ze-2Sco', 'etSco', 'thSco', 'io-1Sco', 'kaSco', 'laSco', 'upSco']], more: [['be-1Sco', 'nuSco']] },
    { name: 'Sagittarius', rasi: 8, lines: [['ga-2Sgr', 'deSgr', 'epSgr', 'ga-2Sgr'], ['deSgr', 'laSgr', 'phSgr', 'deSgr'], ['phSgr', 'siSgr', 'taSgr', 'zeSgr', 'phSgr'], ['zeSgr', 'epSgr'], ['laSgr', 'muSgr'], ['siSgr', 'omiSgr', 'piSgr']], more: [['epSgr', 'etSgr']] },
    { name: 'Capricornus', rasi: 9, lines: [['al-2Cap', 'be-1Cap', 'psCap', 'omeCap', 'zeCap', 'epCap', 'deCap', 'gaCap', 'ioCap', 'thCap', 'al-2Cap']] },
    { name: 'Aquarius', rasi: 10, lines: [['epAqr', 'beAqr', 'alAqr', 'gaAqr', 'ze-1Aqr', 'etAqr'], ['alAqr', 'thAqr', 'laAqr', 'phAqr', 'ps-1Aqr'], ['laAqr', 'ta-2Aqr', 'deAqr']], more: [['beAqr', 'xiAqr', 'thAqr'], ['etAqr', 'kaAqr', 'laAqr']] },
    { name: 'Pisces', rasi: 11, lines: [['gaPsc', 'kaPsc', 'laPsc'], ['thPsc', 'ioPsc', 'omePsc', 'dePsc', 'epPsc', 'zePsc', 'nuPsc', 'alPsc', 'omiPsc', 'etPsc', 'phPsc', 'upPsc', 'taPsc']], more: [['laPsc', '19Psc', 'ioPsc'], ['thPsc', '7Psc', 'gaPsc']] },
    { name: 'Orion', lines: [['laOri', 'alOri', 'gaOri', 'laOri'], ['alOri', 'zeOri', 'epOri', 'deOri', 'gaOri'], ['zeOri', 'kaOri', 'beOri', 'deOri']] },
    { name: 'Hydra', lines: [['epHya', 'deHya', 'siHya', 'etHya', 'rhHya', 'epHya', 'zeHya', 'thHya', 'ioHya', 'ta-2Hya', 'ta-1Hya', 'alHya', 'up-1Hya', 'up-2Hya', 'laHya', 'muHya', 'nuHya', 'xiHya', 'beHya', 'gaHya', 'piHya']] },
    { name: 'Corvus', lines: [['alCrv', 'epCrv', 'gaCrv', 'deCrv', 'beCrv', 'epCrv']] },
    { name: 'Boötes', lines: [['alBoo', 'epBoo', 'deBoo', 'beBoo', 'gaBoo', 'rhBoo', 'alBoo', 'etBoo'], ['alBoo', 'zeBoo']] },
    { name: 'Aquila', lines: [['gaAql', 'alAql', 'beAql'], ['alAql', 'deAql', 'laAql'], ['gaAql', 'zeAql', 'deAql'], ['deAql', 'etAql', 'thAql']] },
    { name: 'Delphinus', lines: [['epDel', 'beDel', 'alDel', 'ga-2Del', 'deDel', 'beDel']] },
    { name: 'Pegasus', lines: [['alPeg', 'bePeg', 'alAnd', 'gaPeg', 'alPeg', 'zePeg', 'thPeg', 'epPeg'], ['bePeg', 'etPeg']] },
];

/** Every line of a constellation. */
export const figureLines = ({ lines, more = [] }) => [...lines, ...more];

/** Names of the constellations outside the zodiac. */
export const CONSTELLATION_NAMES = {
    Orion: { en: 'Orion', te: 'ఓరియన్' },
    Hydra: { en: 'Hydra', te: 'హైడ్రా' },
    Corvus: { en: 'Corvus', te: 'కార్వస్' },
    Boötes: { en: 'Boötes', te: 'బొయోటీస్' },
    Aquila: { en: 'Aquila', te: 'అక్విలా' },
    Delphinus: { en: 'Delphinus', te: 'డెల్ఫినస్' },
    Pegasus: { en: 'Pegasus', te: 'పెగాసస్' },
};
