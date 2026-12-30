import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, X, Orbit, Lock, Unlock } from 'lucide-react';

const SIDEREAL_MONTH_DAYS = 27.32166;
const SYNODIC_MONTH_DAYS = 29.53059;
const EARTH_SIDEREAL_YEAR_DAYS = 365.25636;
const MAX_SIM_DAYS = SYNODIC_MONTH_DAYS * 1.04;

const STARFIELD = Array.from({ length: 72 }, (_, i) => {
    const s1 = Math.sin(i * 19.31 + 0.77) * 43758.5453;
    const s2 = Math.sin(i * 47.73 + 3.14) * 43758.5453;
    const s3 = Math.sin(i * 83.17 + 6.28) * 43758.5453;
    return {
        x: s1 - Math.floor(s1),
        y: s2 - Math.floor(s2),
        r: 0.7 + (s3 - Math.floor(s3)) * 1.3,
        a: 0.22 + (s3 - Math.floor(s3)) * 0.55,
    };
});

function getPhaseInfo(elongDeg, lang) {
    const e = ((elongDeg % 360) + 360) % 360;
    const isTe = lang === 'te';
    const illum = Math.round(((1 - Math.cos((e * Math.PI) / 180)) / 2) * 100);
    const tithiNum = Math.floor(e / 12) + 1; // 1..30
    const isShukla = tithiNum <= 15;
    const pakshaTithi = isShukla ? tithiNum : tithiNum - 15;

    let code = 'NM';
    let name = isTe ? 'అమావాస్య' : 'New Moon';
    if (e < 12 || e >= 348) {
        code = 'NM';
        name = isTe ? 'అమావాస్య' : 'New Moon';
    } else if (e < 78) {
        code = 'WC';
        name = isTe ? 'శుక్ల వృద్ధి' : 'Waxing Crescent';
    } else if (e < 102) {
        code = 'FQ';
        name = isTe ? 'ప్రథమ పాదం' : 'First Quarter';
    } else if (e < 168) {
        code = 'WG';
        name = isTe ? 'శుక్ల పక్షం' : 'Waxing Gibbous';
    } else if (e < 192) {
        code = 'FM';
        name = isTe ? 'పూర్ణిమ' : 'Full Moon';
    } else if (e < 258) {
        code = 'NG';
        name = isTe ? 'కృష్ణ పక్షం' : 'Waning Gibbous';
    } else if (e < 282) {
        code = 'TQ';
        name = isTe ? 'తృతీయ పాదం' : 'Third Quarter';
    } else {
        code = 'NC';
        name = isTe ? 'కృష్ణ క్షయం' : 'Waning Crescent';
    }

    let pakshaLabel = isShukla
        ? (isTe ? `శుక్ల ${pakshaTithi}` : `Shukla ${pakshaTithi}`)
        : (isTe ? `కృష్ణ ${pakshaTithi}` : `Krishna ${pakshaTithi}`);
    if (e < 1 || e >= 359) {
        pakshaLabel = isTe ? 'అమావాస్య' : 'Amavasya';
    } else if (Math.abs(e - 180) < 1) {
        pakshaLabel = isTe ? 'పూర్ణిమ' : 'Pournami';
    }

    return { e, illum, code, name, tithiNum, pakshaLabel, isShukla };
}

export default function MoonCycleModal({ open, onClose, lang = 'en' }) {
    const isTe = lang === 'te';
    const [playing, setPlaying] = useState(true);
    const [speed, setSpeed] = useState(0.5);
    const [tidallyLocked, setTidallyLocked] = useState(true);
    const [progressDays, setProgressDays] = useState(0);
    const [activeMarker, setActiveMarker] = useState('start');

    const canvasRef = useRef(null);
    const progressRef = useRef(0);
    const lastFrameRef = useRef(null);

    // Reset timeline when reopened
    useEffect(() => {
        if (open) {
            progressRef.current = 0;
            setProgressDays(0);
            setActiveMarker('start');
            setPlaying(true);
        }
    }, [open]);

    // Keyboard shortcuts: Escape closes, Space toggles play/pause
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose?.();
            } else if (e.code === 'Space' && e.target.tagName !== 'SELECT' && e.target.tagName !== 'INPUT') {
                e.preventDefault();
                setPlaying(p => !p);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    // Animation loop (~14 seconds per full synodic cycle at 1x speed)
    useEffect(() => {
        if (!open) return;
        let rafId = null;
        lastFrameRef.current = null;

        const tick = (now) => {
            if (lastFrameRef.current === null) {
                lastFrameRef.current = now;
            }
            const dt = Math.min((now - lastFrameRef.current) / 1000, 0.08);
            lastFrameRef.current = now;

            if (playing) {
                const daysPerSec = (MAX_SIM_DAYS / 14) * speed;
                let next = progressRef.current + dt * daysPerSec;
                if (next >= MAX_SIM_DAYS) {
                    next = MAX_SIM_DAYS;
                    setPlaying(false);
                }
                progressRef.current = next;
                setProgressDays(next);
            }

            rafId = window.requestAnimationFrame(tick);
        };

        rafId = window.requestAnimationFrame(tick);
        return () => {
            if (rafId !== null) window.cancelAnimationFrame(rafId);
        };
    }, [open, playing, speed]);

    const jumpToMarker = (marker) => {
        setPlaying(false);
        setActiveMarker(marker);
        const val = marker === 'start'
            ? 0
            : marker === 'sidereal'
                ? SIDEREAL_MONTH_DAYS
                : SYNODIC_MONTH_DAYS;
        progressRef.current = val;
        setProgressDays(val);
    };

    // Highlight active step marker naturally during playback
    useEffect(() => {
        const tol = MAX_SIM_DAYS * 0.025;
        if (progressDays < tol) {
            if (activeMarker !== 'start') setActiveMarker('start');
        } else if (Math.abs(progressDays - SIDEREAL_MONTH_DAYS) < tol) {
            if (activeMarker !== 'sidereal') setActiveMarker('sidereal');
        } else if (Math.abs(progressDays - SYNODIC_MONTH_DAYS) < tol) {
            if (activeMarker !== 'synodic') setActiveMarker('synodic');
        } else if (activeMarker !== '') {
            setActiveMarker('');
        }
    }, [progressDays, activeMarker]);

    // High-DPI 2D canvas drawing (true angular scale!)
    useEffect(() => {
        if (!open) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        const W = Math.max(rect.width, 320);
        const H = Math.max(rect.height, 240);

        if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
        }

        ctx.save();
        ctx.scale(dpr, dpr);

        // Background
        const bgGrad = ctx.createRadialGradient(W * 0.42, H * 0.56, 16, W * 0.5, H * 0.5, W * 0.78);
        bgGrad.addColorStop(0, '#10162a');
        bgGrad.addColorStop(1, '#04060d');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Stars
        for (const st of STARFIELD) {
            ctx.fillStyle = `rgba(226, 232, 240, ${st.a})`;
            ctx.beginPath();
            ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2);
            ctx.fill();
        }

        // True-angle geometry: Sun on left, Earth advances ~26.9° (sidereal) / ~29.1° (synodic) CCW
        const sunX = Math.max(46, W * 0.13);
        const sunY = H * 0.55;
        const sunR = Math.max(18, Math.min(26, H * 0.08));
        const earthOrbitR = Math.min(W * 0.43, H * 0.85);
        const earthR = Math.max(14, Math.min(18, H * 0.055));
        const moonOrbitR = Math.max(48, Math.min(68, H * 0.21));
        const moonR = Math.max(10, Math.min(13, H * 0.039));

        const thetaE0 = (-14 * Math.PI) / 180;
        const thetaE = thetaE0 + (progressDays / EARTH_SIDEREAL_YEAR_DAYS) * Math.PI * 2;
        const ex = sunX + earthOrbitR * Math.cos(thetaE);
        const ey = sunY - earthOrbitR * Math.sin(thetaE);

        // Fixed star reference direction = direction from Earth to Sun at t = 0
        const moonAngle0 = thetaE0 + Math.PI;
        const moonStarAngle = moonAngle0 + (progressDays / SIDEREAL_MONTH_DAYS) * Math.PI * 2;
        const mx = ex + moonOrbitR * Math.cos(moonStarAngle);
        const my = ey - moonOrbitR * Math.sin(moonStarAngle);

        // Earth's curved solar orbit track (arc from -26° to +26°)
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.26)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sunX, sunY, earthOrbitR, -(26 * Math.PI) / 180, (24 * Math.PI) / 180, false);
        ctx.stroke();
        ctx.restore();

        // Highlighted Earth orbital arc traveled so far
        if (thetaE > thetaE0 + 0.002) {
            ctx.save();
            ctx.strokeStyle = 'rgba(96, 165, 250, 0.72)';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(sunX, sunY, earthOrbitR, -thetaE0, -thetaE, true);
            ctx.stroke();
            ctx.restore();
        }

        // Start Earth ghost ring
        const ex0 = sunX + earthOrbitR * Math.cos(thetaE0);
        const ey0 = sunY - earthOrbitR * Math.sin(thetaE0);
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(96, 165, 250, 0.35)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(ex0, ey0, earthR * 0.85, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Sun glow & sphere
        const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 2.5);
        sunGlow.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
        sunGlow.addColorStop(0.35, 'rgba(245, 158, 11, 0.25)');
        sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2);
        ctx.fill();

        const sunCore = ctx.createRadialGradient(sunX - sunR * 0.2, sunY - sunR * 0.2, 2, sunX, sunY, sunR);
        sunCore.addColorStop(0, '#fef9c3');
        sunCore.addColorStop(0.6, '#fbbf24');
        sunCore.addColorStop(1, '#d97706');
        ctx.fillStyle = sunCore;
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '600 11px Inter, "Noto Sans Telugu", system-ui, sans-serif';
        ctx.fillStyle = '#fde68a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(isTe ? 'సూర్యుడు' : 'Sun', sunX, sunY + sunR + 7);

        // Earth–Sun sightline (highlights bright solid gold at New Moon / Synodic alignment!)
        const sunDirFromEarth = Math.atan2(ey - sunY, sunX - ex); // math coords (+y up)
        const synAligned = Math.abs(Math.atan2(Math.sin(moonStarAngle - sunDirFromEarth), Math.cos(moonStarAngle - sunDirFromEarth))) < 0.08;
        ctx.save();
        if (synAligned) {
            ctx.strokeStyle = '#fbbf24';
            ctx.globalAlpha = 0.96;
            ctx.lineWidth = 2.6;
            ctx.shadowColor = 'rgba(251, 191, 36, 0.85)';
            ctx.shadowBlur = 9;
        } else {
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
            ctx.lineWidth = 1.2;
        }
        ctx.beginPath();
        ctx.moveTo(sunX + (sunR + 5) * Math.cos(sunDirFromEarth + Math.PI), sunY - (sunR + 5) * Math.sin(sunDirFromEarth + Math.PI));
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.restore();

        if (synAligned) {
            const labelX = (sunX + ex) / 2;
            const labelY = (sunY + ey) / 2 + 16;
            ctx.save();
            ctx.font = '600 9.5px Inter, "Noto Sans Telugu", system-ui, sans-serif';
            ctx.fillStyle = '#fde68a';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
                progressDays > 20
                    ? (isTe ? '☀ సంయుత / సూర్య దిశ' : '☀ Synodic align')
                    : (isTe ? '☀ అమావాస్య దిశ' : '☀ Sun align'),
                labelX,
                labelY
            );
            ctx.restore();
        }

        // Cyan parallel Distant-Star reference line from Earth pointing along moonAngle0
        const refLen = moonOrbitR + 28;
        const sidAligned = Math.abs(Math.atan2(Math.sin(moonStarAngle - moonAngle0), Math.cos(moonStarAngle - moonAngle0))) < 0.08 && progressDays > 20;
        ctx.save();
        ctx.setLineDash(sidAligned ? [] : [4, 4]);
        ctx.strokeStyle = sidAligned ? '#38bdf8' : 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = sidAligned ? 2.2 : 1.2;
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex + refLen * Math.cos(moonAngle0), ey - refLen * Math.sin(moonAngle0));
        ctx.stroke();
        ctx.restore();

        // Star direction tiny label at end of cyan line
        const starTipX = ex + (refLen + 8) * Math.cos(moonAngle0);
        const starTipY = ey - (refLen + 8) * Math.sin(moonAngle0);
        ctx.save();
        ctx.font = '600 9.5px Inter, "Noto Sans Telugu", system-ui, sans-serif';
        ctx.fillStyle = '#7dd3fc';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(isTe ? '✦ నక్షత్ర దిశ' : '✦ Star align', Math.max(starTipX, 95), starTipY - 9);
        ctx.restore();

        // Moon orbit circle around Earth
        ctx.save();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(ex, ey, moonOrbitR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Moon extra-arc wedge between sidereal (moonAngle0) and current New Moon axis (sunDirFromEarth)
        if (progressDays >= 24) {
            const arcR = moonOrbitR * 0.72;
            ctx.save();
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(ex, ey, arcR, -moonAngle0, -sunDirFromEarth, true);
            ctx.stroke();
            ctx.restore();
        }

        // Moon path trail
        if (progressDays > 0.2) {
            const totalAng = (progressDays / SIDEREAL_MONTH_DAYS) * Math.PI * 2;
            const steps = Math.min(180, Math.max(18, Math.floor(totalAng * 26)));
            ctx.save();
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
                const a = moonAngle0 + (i / steps) * totalAng;
                const tx = ex + moonOrbitR * Math.cos(a);
                const ty = ey - moonOrbitR * Math.sin(a);
                if (i === 0) ctx.moveTo(tx, ty);
                else ctx.lineTo(tx, ty);
            }
            ctx.stroke();
            ctx.restore();
        }

        // Draw Earth disk with day/night facing Sun
        const sunAngleAtEarth = Math.atan2(ey - sunY, sunX - ex);
        ctx.save();
        ctx.beginPath();
        ctx.arc(ex, ey, earthR, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#172554';
        ctx.fillRect(ex - earthR, ey - earthR, earthR * 2, earthR * 2);
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(-sunAngleAtEarth);
        ctx.fillStyle = '#60a5fa';
        ctx.beginPath();
        ctx.arc(0, 0, earthR + 1, -Math.PI / 2, Math.PI / 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.restore();

        ctx.strokeStyle = 'rgba(191, 219, 254, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ex, ey, earthR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.font = '600 10px Inter, "Noto Sans Telugu", system-ui, sans-serif';
        ctx.fillStyle = '#bfdbfe';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(isTe ? 'భూమి' : 'Earth', ex, ey + earthR + 4);

        // Draw Moon disk with day/night facing Sun
        const sunAngleAtMoon = Math.atan2(my - sunY, sunX - mx);
        ctx.save();
        ctx.beginPath();
        ctx.arc(mx, my, moonR, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#27272a';
        ctx.fillRect(mx - moonR, my - moonR, moonR * 2, moonR * 2);
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(-sunAngleAtMoon);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(0, 0, moonR + 1, -Math.PI / 2, Math.PI / 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.restore();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(mx, my, moonR, 0, Math.PI * 2);
        ctx.stroke();

        // Moon near-side marker arrow!
        // Tidally locked -> rotates 1x CCW per sidereal month (always faces Earth = moonStarAngle + Math.PI)
        // No spin -> stays fixed toward moonAngle0 + Math.PI (away from star, facing Earth only at start!)
        const faceAngle = tidallyLocked ? moonStarAngle + Math.PI : moonAngle0 + Math.PI;
        const ax1 = mx + (moonR * 0.35) * Math.cos(faceAngle);
        const ay1 = my - (moonR * 0.35) * Math.sin(faceAngle);
        const ax2 = mx + (moonR + 10) * Math.cos(faceAngle);
        const ay2 = my - (moonR + 10) * Math.sin(faceAngle);

        ctx.save();
        ctx.strokeStyle = tidallyLocked ? '#f87171' : '#a78bfa';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(ax1, ay1);
        ctx.lineTo(ax2, ay2);
        ctx.stroke();

        const headAng = -faceAngle;
        ctx.fillStyle = tidallyLocked ? '#f87171' : '#a78bfa';
        ctx.beginPath();
        ctx.moveTo(ax2, ay2);
        ctx.lineTo(ax2 - 6.5 * Math.cos(headAng - 0.55), ay2 - 6.5 * Math.sin(headAng - 0.55));
        ctx.lineTo(ax2 - 6.5 * Math.cos(headAng + 0.55), ay2 - 6.5 * Math.sin(headAng + 0.55));
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // ── Inset Card: Live Moon Phase as Seen from Earth ──
        const elongDeg = ((moonStarAngle - sunDirFromEarth) * 180) / Math.PI;
        const phase = getPhaseInfo(elongDeg, lang);

        const cardW = Math.min(138, W * 0.25);
        const cardH = 148;
        const cardX = W - cardW - 14;
        const cardY = H - cardH - 14;

        ctx.save();
        ctx.fillStyle = 'rgba(10, 14, 24, 0.9)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 12);
        ctx.fill();
        ctx.stroke();

        ctx.font = '600 9.5px Inter, "Noto Sans Telugu", system-ui, sans-serif';
        ctx.fillStyle = 'rgba(226, 232, 240, 0.6)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(isTe ? 'భూమి నుండి దృశ్యం' : 'VIEW FROM EARTH', cardX + cardW / 2, cardY + 9);

        // Draw realistic 2D lunar phase disc
        const pR = 26;
        const pCx = cardX + cardW / 2;
        const pCy = cardY + 54;
        const eRad = (phase.e * Math.PI) / 180;
        const isWaxing = phase.e <= 180;
        const cosE = Math.cos(eRad);

        // Base dark disc
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.arc(pCx, pCy, pR, 0, Math.PI * 2);
        ctx.fill();

        // Lit half (waxing = right side lit, waning = left side lit)
        ctx.save();
        ctx.beginPath();
        ctx.arc(pCx, pCy, pR, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(pCx, pCy, pR, isWaxing ? -Math.PI / 2 : Math.PI / 2, isWaxing ? Math.PI / 2 : (3 * Math.PI) / 2);
        ctx.closePath();
        ctx.fill();

        // Terminator ellipse
        const rx = Math.abs(cosE) * pR;
        ctx.fillStyle = cosE > 0 ? '#18181b' : '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(pCx, pCy, Math.max(0.2, rx), pR, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pCx, pCy, pR, 0, Math.PI * 2);
        ctx.stroke();

        // Phase code, name, illum %, and Tithi
        ctx.font = '700 11.5px Inter, "Noto Sans Telugu", system-ui, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(`${phase.code} · ${phase.illum}%`, pCx, cardY + 90);

        ctx.font = '500 10.5px Inter, "Noto Sans Telugu", system-ui, sans-serif';
        ctx.fillStyle = '#fde68a';
        ctx.fillText(phase.name, pCx, cardY + 107);

        ctx.font = '600 10px Inter, "Noto Sans Telugu", system-ui, sans-serif';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(`${phase.pakshaLabel} (${Math.round(phase.e)}°)`, pCx, cardY + 124);
        ctx.restore();

        ctx.restore();
    }, [open, progressDays, tidallyLocked, isTe, lang]);

    if (!open) return null;

    const thetaE0Deg = -14;
    const thetaEDeg = thetaE0Deg + (progressDays / EARTH_SIDEREAL_YEAR_DAYS) * 360;
    const starAngleDeg = Math.round((progressDays / SIDEREAL_MONTH_DAYS) * 360);
    const elongDeg = (progressDays / SYNODIC_MONTH_DAYS) * 360;
    const phase = getPhaseInfo(elongDeg, lang);

    return (
        <div
            className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-5 bg-[#05070e]/95 animate-panel-enter"
            onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
            role="dialog"
            aria-modal="true"
            aria-label={isTe ? 'చంద్రుని నక్షత్ర మాసం vs సంయుత మాసం & టైడల్ లాకింగ్' : 'Moon Sidereal vs Synodic Month & Tidal Locking'}
        >
            <div className="w-full max-w-2xl rounded-2xl bg-[#090c14] border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[92dvh]">
                {/* Canvas Stage */}
                <div className="relative h-[270px] sm:h-[340px] w-full bg-[#04060d] shrink-0">
                    <canvas ref={canvasRef} className="w-full h-full block" />

                    {/* Top-left Status Pills */}
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
                        <div className="px-3 py-1 rounded-lg bg-[#0d1222] border border-white/15 text-[11px] font-semibold text-white/90 tabular-nums flex items-center gap-1.5">
                            <Orbit className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                            <span>
                                {isTe ? 'భూమి కక్ష్యా చలనం' : 'Earth moved'}: +{(thetaEDeg - thetaE0Deg).toFixed(1)}°
                            </span>
                        </div>
                        <span className="px-2 py-1 rounded-lg bg-[#0f2538] border border-sky-400/35 text-[10px] font-medium text-sky-200">
                            {isTe ? 'నిజమైన కోణ నిష్పత్తి' : 'True angular scale'}
                        </span>
                    </div>

                    {/* Top-right Controls */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => {
                                if (progressDays >= MAX_SIM_DAYS - 0.01) {
                                    progressRef.current = 0;
                                    setProgressDays(0);
                                }
                                setPlaying(p => !p);
                            }}
                            className="w-8 h-8 rounded-full bg-[#151b2b] hover:bg-[#222c44] border border-white/20 text-white flex items-center justify-center transition-colors"
                            aria-label={playing ? 'Pause animation' : 'Play animation'}
                        >
                            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                progressRef.current = 0;
                                setProgressDays(0);
                                setActiveMarker('start');
                                setPlaying(true);
                            }}
                            className="w-8 h-8 rounded-full bg-[#151b2b] hover:bg-[#222c44] border border-white/20 text-white flex items-center justify-center transition-colors"
                            aria-label="Restart animation"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-8 h-8 rounded-full bg-[#151b2b] hover:bg-[#222c44] border border-white/20 text-white flex items-center justify-center transition-colors"
                            aria-label="Close"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Telemetry & Controls */}
                <div className="p-4 sm:p-5 space-y-4 overflow-y-auto no-scrollbar border-t border-white/10 bg-[#0b0f19]">
                    {/* 4 Stat Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                        <div className="rounded-xl bg-[#121828] border border-white/10 py-2.5 px-2">
                            <div className="text-[10px] text-white/45 uppercase tracking-[0.08em] font-medium">
                                {isTe ? 'గడిచిన రోజులు' : 'Elapsed'}
                            </div>
                            <div className="text-[13px] sm:text-sm font-bold text-white tabular-nums mt-0.5">
                                {progressDays.toFixed(2)} {isTe ? 'రో.' : 'd'}
                            </div>
                        </div>
                        <div className="rounded-xl bg-[#121828] border border-white/10 py-2.5 px-2">
                            <div className="text-[10px] text-white/45 uppercase tracking-[0.08em] font-medium">
                                {isTe ? 'నక్షత్ర మాసం' : 'Sidereal month'}
                            </div>
                            <div className="text-[13px] sm:text-sm font-bold text-sky-300 tabular-nums mt-0.5">
                                27.32 d
                            </div>
                        </div>
                        <div className="rounded-xl bg-[#121828] border border-white/10 py-2.5 px-2">
                            <div className="text-[10px] text-white/45 uppercase tracking-[0.08em] font-medium">
                                {isTe ? 'సంయుత / తిథి మాసం' : 'Synodic month'}
                            </div>
                            <div className="text-[13px] sm:text-sm font-bold text-amber-300 tabular-nums mt-0.5">
                                29.53 d
                            </div>
                        </div>
                        <div className="rounded-xl bg-[#121828] border border-white/10 py-2.5 px-2">
                            <div className="text-[10px] text-white/45 uppercase tracking-[0.08em] font-medium">
                                {isTe ? 'భ్రమణ కోణం / తిథి' : 'Orbit / Tithi'}
                            </div>
                            <div className="text-[13px] sm:text-sm font-bold text-white tabular-nums mt-0.5">
                                {starAngleDeg}° <span className="text-primary font-semibold">· {phase.pakshaLabel}</span>
                            </div>
                        </div>
                    </div>

                    {/* Tidal Lock Toggle & Speed Slider */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                        <div className="space-y-1.5">
                            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.08em] block">
                                {isTe ? 'చంద్ర భ్రమణ విధానం' : 'Moon spin mode'}
                            </span>
                            <div className="grid grid-cols-2 rounded-xl bg-[#121828] p-1 border border-white/10 gap-1">
                                <button
                                    type="button"
                                    onClick={() => setTidallyLocked(true)}
                                    className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                                        tidallyLocked
                                            ? 'bg-rose-500/25 text-rose-200 border border-rose-400/50'
                                            : 'text-white/65 hover:text-white hover:bg-white/[0.06] border border-transparent'
                                    }`}
                                >
                                    <Lock className="w-3 h-3" />
                                    <span>{isTe ? 'టైడల్ లాక్' : 'Tidally locked'}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTidallyLocked(false)}
                                    className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                                        !tidallyLocked
                                            ? 'bg-violet-500/25 text-violet-200 border border-violet-400/50'
                                            : 'text-white/65 hover:text-white hover:bg-white/[0.06] border border-transparent'
                                    }`}
                                >
                                    <Unlock className="w-3 h-3" />
                                    <span>{isTe ? 'భ్రమణం లేకుండా' : 'No spin'}</span>
                                </button>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px]">
                                <label htmlFor="moon-speed-range" className="font-semibold text-white/60 uppercase tracking-[0.08em]">
                                    {isTe ? 'యానిమేషన్ వేగం' : 'Animation speed'}
                                </label>
                                <span className="font-bold text-primary tabular-nums">{speed.toFixed(2).replace(/\.?0+$/, '')}x</span>
                            </div>
                            <input
                                id="moon-speed-range"
                                type="range"
                                min={0.1}
                                max={3}
                                step={0.05}
                                value={speed}
                                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                                className="w-full accent-amber-400 cursor-pointer"
                            />
                        </div>
                    </div>

                    {/* Step Markers */}
                    <div className="space-y-1.5">
                        <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.08em] block">
                            {isTe ? 'దశల సూచికలు' : 'Step markers'}
                        </span>
                        <div className="grid grid-cols-3 rounded-xl bg-[#121828] p-1 border border-white/10 gap-1">
                            {[
                                { id: 'start', label: isTe ? 'ప్రారంభ అమావాస్య' : 'Start New Moon' },
                                { id: 'sidereal', label: isTe ? '27.32 రో. (360°)' : 'Sidereal 27.32 d' },
                                { id: 'synodic', label: isTe ? '29.53 రో. (తదుపరి NM)' : 'Synodic 29.53 d' },
                            ].map((step) => (
                                <button
                                    key={step.id}
                                    type="button"
                                    onClick={() => jumpToMarker(step.id)}
                                    className={`py-2 px-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-all whitespace-nowrap ${
                                        activeMarker === step.id
                                            ? 'bg-primary text-primary-foreground shadow-[0_0_16px_rgba(245,184,30,0.35)]'
                                            : 'text-white/70 hover:text-white hover:bg-white/[0.06]'
                                    }`}
                                >
                                    {step.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Concise Scientific Explanation */}
                    <p className="text-[11.5px] text-white/60 leading-relaxed pt-1 border-t border-white/[0.07]">
                        {tidallyLocked
                            ? (isTe
                                ? 'టైడల్ లాక్ వల్ల ఎరుపు బాణం (సమీప వైపు) ఎప్పుడూ భూమి వైపే చూపుతుంది — అంటే చంద్రుడు 27.32 రోజుల నక్షత్ర మాసంలో తన చుట్టూ తాను సరిగ్గా 360° తిరుగుతాడు. భూమి కూడా సూర్యుని చుట్టూ ~26.9° ముందుకు కదలడం వల్ల మళ్లీ అమావాస్యకు చేరడానికి ~2.21 రోజులు అదనంగా (29.53 రో.) పడుతుంది.'
                                : 'Because of tidal locking, the red arrow (near side) always points at Earth — proving the Moon spins exactly 360° on its axis during one 27.32 d sidereal orbit. Meanwhile Earth advances ~26.9° around the Sun, so the Moon needs ~2.21 extra days (29.53 d synodic) to realign for the next New Moon.')
                            : (isTe
                                ? 'పోలిక కోసం: చంద్రుడు తన చుట్టూ తిరగకపోతే (ఊదా బాణం), భూమి చుట్టూ సగం దూరం (పూర్ణిమ) వెళ్లేసరికి మనకు చంద్రుని రెండో వైపు (far side) కనిపిస్తుంది — నిజజీవితంలో అలా జరగదు.'
                                : 'Comparison: if the Moon did not spin on its axis (purple arrow), it would show Earth its far side halfway around the orbit at Full Moon. That proves tidal locking requires 1 full axial spin per sidereal orbit.')}
                    </p>
                </div>
            </div>
        </div>
    );
}
