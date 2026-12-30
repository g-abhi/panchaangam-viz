import React, { useEffect } from 'react';
import { X, Orbit, Sparkles, Compass, Users, Crown, Crosshair } from 'lucide-react';
import {
    GRAHA_INFO,
    GRAHA_TEAMS,
    NAVAGRAHA_KEYS,
    RASI_LORDS,
    RASI_NAMES,
    NAKSHATRA_NAMES,
    formatArcminDMS,
    formatDegInRasi,
    getNakshatraPadas,
} from '@/data/astrologyData';

export default function EntityInfoPopup({
    target,
    lang = 'en',
    grahaLongs = {},
    moonActiveNakIdx = null,
    moonActivePada = null,
    panelVisible = true,
    onSelectTarget,
    onClose,
    onOpenSiderealModal,
    onOpenMoonModal,
    onZoomToTarget,
}) {
    useEffect(() => {
        if (!target) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose?.();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [target, onClose]);

    if (!target) return null;
    const isTe = lang === 'te';

    const getRasiLabel = (idx) => {
        if (idx < 0 || idx > 11 || !Number.isFinite(idx)) return '—';
        return isTe
            ? `${RASI_NAMES.te[idx]} (${RASI_NAMES.en[idx]})`
            : `${RASI_NAMES.en[idx]} (${RASI_NAMES.sanskrit[idx]})`;
    };

    const getRasiShort = (idx) => (isTe ? RASI_NAMES.te[idx] : RASI_NAMES.en[idx]);

    const getGrahaChip = (gKey, extraText = null) => {
        const g = GRAHA_INFO[gKey];
        if (!g) return null;
        return (
            <button
                key={gKey}
                type="button"
                onClick={() => onSelectTarget?.(gKey)}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#151b2b] hover:bg-[#1f2840] border border-white/12 text-[11px] font-medium text-white/90 transition-colors"
            >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: g.color }} />
                <span>{g.name[lang]}</span>
                {extraText && <span className="text-white/50 tabular-nums text-[10px]">{extraText}</span>}
            </button>
        );
    };

    // Determine entity kind
    const isRasi = target.startsWith('RASI_');
    const isNak = target.startsWith('NAK_');
    const grahaInfo = !isRasi && !isNak ? GRAHA_INFO[target] : null;

    if (!isRasi && !isNak && !grahaInfo) return null;

    return (
        <div
            className={`absolute z-[300] right-4 w-[min(340px,calc(100%-2rem))] overflow-y-auto no-scrollbar rounded-2xl bg-[#0a0e18] border border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.92)] p-4 space-y-3 text-white animate-panel-enter ${
                panelVisible ? 'top-4 max-h-[calc(100%-5.75rem)]' : 'top-16 max-h-[calc(100%-8.75rem)]'
            }`}
            role="dialog"
            aria-label="Astronomical & Vedic details"
        >
            {/* ── 1. GRAHA / EARTH POPUP ── */}
            {grahaInfo && (() => {
                const lon = grahaLongs[grahaInfo.key];
                const hasLon = Number.isFinite(lon);
                const normLon = hasLon ? ((lon % 360) + 360) % 360 : 0;
                const currentRasiIdx = hasLon ? Math.floor(normLon / 30) : -1;
                const teamObj = grahaInfo.team ? GRAHA_TEAMS[grahaInfo.team] : null;
                const teammates = teamObj
                    ? teamObj.members.filter(k => k !== grahaInfo.key)
                    : [];

                return (
                    <>
                        {/* Header */}
                        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/10">
                            <div className="flex items-start gap-2.5 min-w-0">
                                <span
                                    className="w-3.5 h-3.5 rounded-full mt-1 shrink-0 ring-2 ring-white/20"
                                    style={{ backgroundColor: grahaInfo.color }}
                                />
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <h3 className="text-sm font-bold tracking-tight text-white">
                                            {grahaInfo.name[lang]}
                                        </h3>
                                        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] px-1.5 py-0.5 rounded bg-white/[0.08] text-white/65 border border-white/10">
                                            {grahaInfo.isNode
                                                ? (isTe ? 'ఛాయా గ్రహం' : 'Shadow Node')
                                                : grahaInfo.isGraha
                                                    ? (isTe ? 'నవగ్రహం' : 'Navagraha')
                                                    : (isTe ? 'మన గ్రహం' : 'Home Planet')}
                                        </span>
                                    </div>
                                    <div className="text-[11px] text-white/50 mt-0.5">{grahaInfo.sanskrit[lang]}</div>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="p-1 rounded-lg text-white/45 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                                aria-label="Close popup"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Current Rasi & Lordship (for Navagrahas) */}
                        {grahaInfo.isGraha && (
                            <div className="space-y-2.5">
                                <div className="pb-2.5 border-b border-white/[0.07] flex items-center justify-between gap-2">
                                    <div>
                                        <div className="text-[10px] uppercase tracking-[0.1em] text-white/45 font-medium">
                                            {isTe ? 'ప్రస్తుత రాశి (నిరయన)' : 'Current Rasi (Sidereal)'}
                                        </div>
                                        {hasLon ? (
                                            <button
                                                type="button"
                                                onClick={() => onSelectTarget?.(`RASI_${currentRasiIdx}`)}
                                                className="text-xs font-bold text-amber-300 hover:text-amber-200 underline-offset-2 hover:underline mt-0.5 text-left"
                                            >
                                                {getRasiLabel(currentRasiIdx)}
                                            </button>
                                        ) : (
                                            <div className="text-xs text-white/50 mt-0.5">—</div>
                                        )}
                                    </div>
                                    {hasLon && (
                                        <div className="text-right shrink-0">
                                            <div className="text-[10px] text-white/40 uppercase tracking-wider">
                                                {isTe ? 'అంశం' : 'Degree'}
                                            </div>
                                            <div className="text-xs font-semibold text-white/90 tabular-nums mt-0.5">
                                                {formatDegInRasi(normLon)}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Lord of Rasi */}
                                <div className="space-y-1">
                                    <div className="text-[10px] uppercase tracking-[0.1em] text-white/45 font-medium flex items-center gap-1.5">
                                        <Sparkles className="w-3 h-3 text-primary" />
                                        <span>{isTe ? 'అధిపతి (రాశ్యాధిపత్యం)' : 'Lord of Rasi'}</span>
                                    </div>
                                    {grahaInfo.lordOf.length > 0 ? (
                                        <div className="flex flex-wrap gap-1.5">
                                            {grahaInfo.lordOf.map(rIdx => (
                                                <button
                                                    key={rIdx}
                                                    type="button"
                                                    onClick={() => onSelectTarget?.(`RASI_${rIdx}`)}
                                                    className="px-2 py-1 rounded-lg bg-amber-500/12 hover:bg-amber-500/25 border border-amber-400/30 text-[11px] font-semibold text-amber-200 transition-colors"
                                                >
                                                    {getRasiLabel(rIdx)}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-[11px] text-white/60 leading-relaxed">
                                            {grahaInfo.lordNote?.[lang]}
                                        </p>
                                    )}
                                </div>

                                {/* Same Team */}
                                {teamObj && (() => {
                                    const headInfo = GRAHA_INFO[teamObj.head];
                                    const isSelfHead = grahaInfo.key === teamObj.head;
                                    return (
                                        <div className="space-y-1.5 pt-2 border-t border-white/[0.07]">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="text-[10px] uppercase tracking-[0.1em] text-white/45 font-medium flex items-center gap-1.5">
                                                    <Users className="w-3 h-3 text-sky-300" />
                                                    <span>{isTe ? 'ఒకే వర్గం' : 'Same Team'}</span>
                                                </div>
                                                <span className={`text-[9.5px] font-semibold px-1.5 py-0.5 rounded border ${teamObj.badgeClass}`}>
                                                    {teamObj.label[lang]}
                                                </span>
                                            </div>
                                            {headInfo && (
                                                <div className="flex items-center gap-1.5 text-[11px]">
                                                    <Crown className="w-3 h-3 text-amber-400 shrink-0" />
                                                    <span className="text-white/50">{isTe ? 'అధిపతి:' : 'Head:'}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => onSelectTarget?.(headInfo.key)}
                                                        className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200 hover:underline"
                                                    >
                                                        <span>{headInfo.name[lang]}</span>
                                                        <span className="text-white/45 font-normal">({teamObj.headTitle[lang]})</span>
                                                    </button>
                                                    {isSelfHead && (
                                                        <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-[#2a210d] border border-amber-400/35 text-amber-200 font-semibold whitespace-nowrap">
                                                            {isTe ? 'ఈ గ్రహం' : 'This Graha'}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                            <div className="flex flex-wrap gap-1.5">
                                                {teammates.map(k => getGrahaChip(k))}
                                            </div>
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {/* Scientific Facts */}
                        <div className="space-y-2 pt-2.5 border-t border-white/10">
                            <div className="text-[10px] uppercase tracking-[0.1em] text-primary/85 font-semibold flex items-center gap-1.5">
                                <Compass className="w-3 h-3" />
                                <span>{isTe ? 'ఖగోళ విజ్ఞాన విశేషాలు' : 'Scientific Facts'}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-3 text-[11px]">
                                <div>
                                    <div className="text-[9.5px] text-white/40 uppercase tracking-wider">
                                        {isTe ? 'అక్ష భ్రమణం' : '1 Axis Rotation'}
                                    </div>
                                    <div className="font-semibold text-white/90 mt-0.5 leading-snug space-y-0.5">
                                        {grahaInfo.science.rotation[lang].split(' • ').map((part, idx) => (
                                            <div key={idx}>{part}</div>
                                        ))}
                                    </div>
                                    <div className="text-[10px] text-sky-300/90 mt-0.5">
                                        {grahaInfo.science.rotationDir[lang]}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-[9.5px] text-white/40 uppercase tracking-wider">
                                        {grahaInfo.key === 'MOON'
                                            ? (isTe ? 'భూ ప్రదక్షిణ' : '1 Earth Revolution')
                                            : grahaInfo.isNode
                                                ? (isTe ? 'పాత చక్రం' : 'Nodal Cycle')
                                                : (isTe ? 'సూర్య ప్రదక్షిణ' : '1 Sun Revolution')}
                                    </div>
                                    <div className="font-semibold text-white/90 mt-0.5 leading-snug">
                                        {grahaInfo.science.revolution[lang]}
                                    </div>
                                    <div className="text-[10px] text-amber-300/85 mt-0.5">
                                        {grahaInfo.isNode
                                            ? (isTe ? 'కక్ష్యా వంపు' : 'Inclination')
                                            : grahaInfo.key === 'MOON'
                                                ? (isTe ? 'కక్ష్య / అక్ష వంపు' : 'Orbit / axial tilt')
                                                : (isTe ? 'అక్ష వంపు' : 'Axial tilt')}: {grahaInfo.science.tilt[lang]}
                                    </div>
                                </div>
                            </div>
                            <p className="text-[11px] text-white/60 leading-relaxed">
                                {grahaInfo.science.fact[lang]}
                            </p>
                        </div>

                        {/* Launch Sidereal vs Solar Day Animation */}
                        {grahaInfo.simPlanetId && (
                            <button
                                type="button"
                                onClick={() => onOpenSiderealModal?.(grahaInfo.simPlanetId)}
                                className="w-full py-2 px-3 rounded-xl bg-primary/15 hover:bg-primary/25 border border-primary/40 text-primary text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                            >
                                <Orbit className="w-3.5 h-3.5" />
                                <span>
                                    {isTe
                                        ? 'నక్షత్ర దినం vs సౌర దినం యానిమేషన్'
                                        : 'Sidereal vs Solar Day Animation'}
                                </span>
                            </button>
                        )}

                        {/* Launch Moon Sidereal vs Synodic & Tidal Lock Animation */}
                        {grahaInfo.key === 'MOON' && (
                            <button
                                type="button"
                                onClick={() => onOpenMoonModal?.()}
                                className="w-full py-2 px-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-sky-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                            >
                                <Orbit className="w-3.5 h-3.5" />
                                <span>
                                    {isTe
                                        ? 'నక్షత్ర, సంయుత మాసం & టైడల్ లాక్ యానిమేషన్'
                                        : 'Sidereal, Synodic & Tidal Lock Animation'}
                                </span>
                            </button>
                        )}
                    </>
                );
            })()}

            {/* ── 2. RASI POPUP ── */}
            {isRasi && (() => {
                const rasiIdx = parseInt(target.split('_')[1], 10);
                if (!Number.isFinite(rasiIdx) || rasiIdx < 0 || rasiIdx > 11) return null;
                const lordKey = RASI_LORDS[rasiIdx];
                const startMin = rasiIdx * 1800;
                const endMin = (rasiIdx + 1) * 1800;

                const occupants = NAVAGRAHA_KEYS
                    .map(gKey => {
                        const lon = grahaLongs[gKey];
                        if (!Number.isFinite(lon)) return null;
                        const normLon = ((lon % 360) + 360) % 360;
                        if (Math.floor(normLon / 30) !== rasiIdx) return null;
                        return { key: gKey, deg: formatDegInRasi(normLon) };
                    })
                    .filter(Boolean);

                return (
                    <>
                        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/10">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-bold text-amber-300">
                                        {getRasiLabel(rasiIdx)}
                                    </h3>
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-400/30 tabular-nums">
                                        {rasiIdx + 1}/12
                                    </span>
                                </div>
                                <div className="text-[11px] text-white/50 tabular-nums mt-0.5">
                                    {isTe ? '360° చక్రం' : '360° wheel'}: {formatArcminDMS(startMin)} – {formatArcminDMS(endMin)} • {isTe ? '9 నక్షత్ర పాదాలు' : '9 Nakshatra Padas'}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="p-1 rounded-lg text-white/45 hover:text-white hover:bg-white/10 transition-colors"
                                aria-label="Close popup"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Rasi Lord */}
                        <div className="space-y-1.5">
                            <div className="text-[10px] uppercase tracking-[0.1em] text-white/45 font-medium flex items-center gap-1.5">
                                <Sparkles className="w-3 h-3 text-primary" />
                                <span>{isTe ? 'రాశ్యాధిపతి' : 'Rasi Lord'}</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {getGrahaChip(lordKey)}
                            </div>
                        </div>

                        {/* Grahas Currently in This Rasi */}
                        <div className="space-y-1.5 pt-2.5 border-t border-white/10">
                            <div className="text-[10px] uppercase tracking-[0.1em] text-white/45 font-medium">
                                {isTe ? 'ప్రస్తుతం ఈ రాశిలో ఉన్న గ్రహాలు (నిరయన)' : 'Grahas Currently in This Rasi (Sidereal)'}
                            </div>
                            {occupants.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                    {occupants.map(o => getGrahaChip(o.key, o.deg))}
                                </div>
                            ) : (
                                <p className="text-[11px] text-white/50 italic">
                                    {isTe ? 'ప్రస్తుతం ఈ రాశిలో ఏ గ్రహమూ లేదు.' : 'No Navagrahas are currently transiting this Rasi.'}
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={() => onZoomToTarget?.(`RASI_${rasiIdx}`)}
                                className="w-full py-1.5 px-3 rounded-xl bg-amber-500/12 hover:bg-amber-500/22 border border-amber-400/35 text-amber-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                            >
                                <Crosshair className="w-3.5 h-3.5" />
                                <span>{isTe ? 'ఈ రాశిపై జూమ్ చేయండి' : 'Center & zoom to this Rasi'}</span>
                            </button>
                        </div>
                    </>
                );
            })()}

            {/* ── 3. NAKSHATRA POPUP ── */}
            {isNak && (() => {
                const nakIdx = parseInt(target.split('_')[1], 10);
                if (!Number.isFinite(nakIdx) || nakIdx < 0 || nakIdx > 26) return null;
                const info = getNakshatraPadas(nakIdx);
                const nakName = isTe ? NAKSHATRA_NAMES.te[nakIdx] : NAKSHATRA_NAMES.en[nakIdx];

                return (
                    <>
                        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/10">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-bold text-sky-300">{nakName}</h3>
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-200 border border-sky-400/30 tabular-nums">
                                        {nakIdx + 1}/27
                                    </span>
                                </div>
                                <div className="text-[11px] text-white/50 tabular-nums mt-0.5">
                                    {info.absStart} – {info.absEnd} • 13° 20&apos; (4 × 3° 20&apos;)
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="p-1 rounded-lg text-white/45 hover:text-white hover:bg-white/10 transition-colors"
                                aria-label="Close popup"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] uppercase tracking-[0.1em] text-white/45 font-medium">
                                    {isTe ? 'పాదాల విభజన & రాశులు' : 'Padas, Rasis & Degree Ranges'}
                                </span>
                                {info.spansTwoRasis && (
                                    <span className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-400/30">
                                        {isTe ? '2 రాశులలో' : 'Spans 2 Rasis'}
                                    </span>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                {info.padas.map((p) => {
                                    const isMoonHere = moonActiveNakIdx === nakIdx && moonActivePada === p.pada;
                                    return (
                                        <div
                                            key={p.pada}
                                            className={`rounded-xl border p-2 flex items-center justify-between gap-2 text-[11px] ${
                                                isMoonHere
                                                    ? 'bg-[#0f2538] border-sky-300/60'
                                                    : 'bg-[#101524] border-white/10'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums shrink-0 ${
                                                    isMoonHere
                                                        ? 'bg-amber-400 text-black'
                                                        : 'bg-white/10 text-sky-200'
                                                }`}>
                                                    P{p.pada}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => onSelectTarget?.(`RASI_${p.rasiIdx}`)}
                                                    className="font-semibold text-amber-300 hover:text-amber-200 hover:underline truncate text-left"
                                                >
                                                    {getRasiShort(p.rasiIdx)}
                                                </button>
                                            </div>
                                            <div className="text-right shrink-0 tabular-nums">
                                                <div className="text-white/90 font-semibold leading-tight">
                                                    {p.rasiStart} – {p.rasiEnd}
                                                </div>
                                                <div className="text-[9.5px] text-white/40 leading-tight">
                                                    {isTe ? 'మొత్తం (360°)' : 'Abs (360°)'}: {p.absStart} – {p.absEnd}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <p className="text-[10.5px] text-white/50 leading-relaxed pt-1.5 border-t border-white/[0.07]">
                                {isTe ? (
                                    <>
                                        <span className="text-white/75 font-medium">పై విలువ (రాశిలో):</span> ప్రతి రాశి <span className="tabular-nums">0°–30°</span> వద్ద మళ్లీ ప్రారంభమవుతుంది.{' '}
                                        <span className="text-white/75 font-medium">మొత్తం (360°):</span> మేషం <span className="tabular-nums">0°</span> నుండి మొత్తం రాశిచక్రంలోని కోణం. మేషంలో (<span className="tabular-nums">0°–30°</span>) రెండూ సమానంగా ఉంటాయి; ఆ తర్వాతి ప్రతి రాశికి <span className="tabular-nums">+30°</span> కలుస్తుంది.
                                    </>
                                ) : (
                                    <>
                                        <span className="text-white/75 font-medium">Bold (in Rasi):</span> resets to <span className="tabular-nums">0°–30°</span> inside each sign.{' '}
                                        <span className="text-white/75 font-medium">Abs (360°):</span> continuous position around the full zodiac wheel from <span className="tabular-nums">0° Aries</span>. They match in Aries (<span className="tabular-nums">0°–30°</span>); each later Rasi adds <span className="tabular-nums">+30°</span>.
                                    </>
                                )}
                            </p>
                            <button
                                type="button"
                                onClick={() => onZoomToTarget?.(`NAK_${nakIdx}`)}
                                className="w-full py-1.5 px-3 rounded-xl bg-sky-500/12 hover:bg-sky-500/22 border border-sky-400/35 text-sky-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors mt-1"
                            >
                                <Crosshair className="w-3.5 h-3.5" />
                                <span>{isTe ? 'ఈ నక్షత్రంపై జూమ్ చేయండి' : 'Center & zoom to this Nakshatra'}</span>
                            </button>
                        </div>
                    </>
                );
            })()}
        </div>
    );
}
