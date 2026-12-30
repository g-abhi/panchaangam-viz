import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, X, Orbit } from 'lucide-react';
import {
    SIDEREAL_SOLAR_PLANETS,
    computeSolarDayDays,
    formatDayDuration
} from '@/data/astrologyData';

const STARFIELD = Array.from({ length: 72 }, (_, i) => {
    const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
    const s3 = Math.sin(i * 39.425 + 9.87) * 43758.5453;
    return {
        x: s1 - Math.floor(s1),
        y: s2 - Math.floor(s2),
        r: 0.7 + (s3 - Math.floor(s3)) * 1.4,
        a: 0.25 + (s3 - Math.floor(s3)) * 0.55,
    };
});

function getLocalPhaseLabel(hourAngleDeg, lang) {
    const h = ((hourAngleDeg % 360) + 360) % 360;
    const isTe = lang === 'te';
    if (h < 20 || h >= 340) return isTe ? 'మధ్యాహ్నం' : 'Solar noon';
    if (h < 70) return isTe ? 'సాయంత్రం వైపు' : 'Afternoon';
    if (h < 110) return isTe ? 'సూర్యాస్తమయం' : 'Sunset';
    if (h < 160) return isTe ? 'రాత్రి' : 'Evening';
    if (h < 200) return isTe ? 'అర్ధరాత్రి' : 'Midnight';
    if (h < 250) return isTe ? 'వేకువజాము' : 'Pre-dawn';
    if (h < 290) return isTe ? 'సూర్యోదయం' : 'Sunrise';
    return isTe ? 'ఉదయం' : 'Morning';
}

export default function SiderealSolarModal({ open, initialPlanetId = 'venus', onClose, lang = 'en' }) {
    const isTe = lang === 'te';
    const [planetId, setPlanetId] = useState(initialPlanetId || 'venus');
    const [playing, setPlaying] = useState(true);
    const [speed, setSpeed] = useState(0.5);
    const [educationalScale, setEducationalScale] = useState(true);
    const [progressDays, setProgressDays] = useState(0); // Earth days elapsed
    const [activeMarker, setActiveMarker] = useState('start');

    const canvasRef = useRef(null);
    const progressRef = useRef(0);
    const lastFrameRef = useRef(null);

    const planet = useMemo(
        () => SIDEREAL_SOLAR_PLANETS.find(p => p.id === planetId) || SIDEREAL_SOLAR_PLANETS[1],
        [planetId]
    );

    const siderealDaysAbs = Math.abs(planet.siderealDays);
    const solarDays = useMemo(
        () => computeSolarDayDays(planet.siderealDays, planet.orbitalDays),
        [planet.siderealDays, planet.orbitalDays]
    );
    const spinDir = planet.siderealDays < 0 ? -1 : 1; // -1 = CW (retrograde), +1 = CCW (prograde)
    const isOrbitMagnified = planet.orbitVisualFactor > 1 && educationalScale;
    const effectiveOrbitalDays = isOrbitMagnified
        ? planet.orbitalDays / planet.orbitVisualFactor
        : planet.orbitalDays;
    const visualSolarTarget = isOrbitMagnified
        ? 1 / Math.abs(1 / planet.siderealDays - 1 / effectiveOrbitalDays)
        : solarDays;
    const maxSimDays = Math.max(siderealDaysAbs, solarDays, visualSolarTarget) * 1.08;

    // Sync initial planet when reopened for a specific graha/planet
    useEffect(() => {
        if (open && initialPlanetId) {
            setPlanetId(initialPlanetId);
            progressRef.current = 0;
            setProgressDays(0);
            setActiveMarker('start');
            setPlaying(true);
        }
    }, [open, initialPlanetId]);

    // Reset timeline when switching planets or scale
    useEffect(() => {
        progressRef.current = 0;
        setProgressDays(0);
        setActiveMarker('start');
    }, [planetId, educationalScale]);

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

    // Animation loop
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
                // One full cycle takes ~14 seconds at 1x speed
                const daysPerSec = (maxSimDays / 14) * speed;
                let next = progressRef.current + dt * daysPerSec;
                if (next >= maxSimDays) {
                    next = maxSimDays;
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
    }, [open, playing, speed, maxSimDays]);

    const jumpToMarker = (marker) => {
        setPlaying(false);
        setActiveMarker(marker);
        if (marker === 'start') {
            progressRef.current = 0;
            setProgressDays(0);
        } else if (marker === 'star') {
            progressRef.current = siderealDaysAbs;
            setProgressDays(siderealDaysAbs);
        } else if (marker === 'sun') {
            progressRef.current = visualSolarTarget;
            setProgressDays(visualSolarTarget);
        }
    };

    // Update active marker pill highlight naturally as animation plays
    useEffect(() => {
        const starDiff = Math.abs(progressDays - siderealDaysAbs);
        const sunDiff = Math.abs(progressDays - visualSolarTarget);
        const tol = maxSimDays * 0.03;

        if (progressDays < tol) {
            if (activeMarker !== 'start') setActiveMarker('start');
        } else if (starDiff < tol) {
            if (activeMarker !== 'star') setActiveMarker('star');
        } else if (sunDiff < tol) {
            if (activeMarker !== 'sun') setActiveMarker('sun');
        } else if (activeMarker !== '') {
            setActiveMarker('');
        }
    }, [progressDays, siderealDaysAbs, visualSolarTarget, maxSimDays, activeMarker]);

    // Draw high-DPI 2D canvas animation matching the reference diagram
    useEffect(() => {
        if (!open) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        const W = Math.max(rect.width, 320);
        const H = Math.max(rect.height, 220);

        if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
        }

        ctx.save();
        ctx.scale(dpr, dpr);

        // Background
        const bgGrad = ctx.createRadialGradient(W * 0.56, H * 0.54, 18, W * 0.56, H * 0.54, W * 0.75);
        bgGrad.addColorStop(0, '#101528');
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

        const sunX = W * 0.55;
        const sunY = H * 0.54;
        const orbitR = Math.min(W * 0.23, H * 0.31);
        const planetR = Math.max(18, Math.min(27, orbitR * 0.22));
        const starX = Math.max(36, W * 0.065);
        const starY = sunY;

        // Horizontal baseline pointing to distant star
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(starX + 12, sunY);
        ctx.lineTo(sunX + orbitR + 28, sunY);
        ctx.stroke();
        ctx.restore();

        // Orbit circle (dashed)
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sunX, sunY, orbitR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Distant star on far left
        const starGlow = ctx.createRadialGradient(starX, starY, 1, starX, starY, 22);
        starGlow.addColorStop(0, 'rgba(255, 255, 255, 1)');
        starGlow.addColorStop(0.25, 'rgba(147, 197, 253, 0.75)');
        starGlow.addColorStop(1, 'rgba(59, 130, 246, 0)');
        ctx.fillStyle = starGlow;
        ctx.beginPath();
        ctx.arc(starX, starY, 22, 0, Math.PI * 2);
        ctx.fill();

        // 4-point sparkle
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(starX, starY - 10);
        ctx.lineTo(starX + 2.2, starY - 2.2);
        ctx.lineTo(starX + 10, starY);
        ctx.lineTo(starX + 2.2, starY + 2.2);
        ctx.lineTo(starX, starY + 10);
        ctx.lineTo(starX - 2.2, starY + 2.2);
        ctx.lineTo(starX - 10, starY);
        ctx.lineTo(starX - 2.2, starY - 2.2);
        ctx.closePath();
        ctx.fill();

        // "Distant star" pill label
        ctx.save();
        const starLabel = isTe ? 'దూర నక్షత్రం' : 'Distant star';
        ctx.font = '600 11px Inter, "Noto Sans Telugu", system-ui, sans-serif';
        const slw = ctx.measureText(starLabel).width + 18;
        const slx = Math.max(10, starX - slw * 0.25);
        const sly = starY - 40;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(slx, sly, slw, 22, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(starLabel, slx + slw / 2, sly + 11.5);
        ctx.restore();

        // Compute physics angles (math coordinates: +x right, +y UP, CCW positive)
        const thetaOrb = (progressDays / effectiveOrbitalDays) * Math.PI * 2;
        const phiSpin = Math.PI + (progressDays / planet.siderealDays) * Math.PI * 2;
        const px = sunX + orbitR * Math.cos(thetaOrb);
        const py = sunY - orbitR * Math.sin(thetaOrb);

        // Direction from planet toward Sun
        const alphaSun = thetaOrb + Math.PI;

        // "Start" marker ghost ring on right (+orbitR, 0)
        const startX = sunX + orbitR;
        const startY = sunY;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(startX, startY, planetR * 0.58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.font = '500 11px Inter, system-ui, sans-serif';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
        ctx.textAlign = 'center';
        ctx.fillText(isTe ? 'ప్రారంభం' : 'Start', startX, startY + planetR + 20);

        // Solar noon ghost marker on opposite side (for clear orientation)
        const visualSolarPeriod = 1 / Math.abs(1 / planet.siderealDays - 1 / effectiveOrbitalDays);
        const thetaNoon = (visualSolarPeriod / effectiveOrbitalDays) * Math.PI * 2;
        const noonX = sunX + orbitR * Math.cos(thetaNoon);
        const noonY = sunY - orbitR * Math.sin(thetaNoon);
        if (Math.hypot(noonX - startX, noonY - startY) > planetR * 1.4 && Math.hypot(noonX - px, noonY - py) > planetR * 1.25) {
            ctx.save();
            ctx.setLineDash([3, 3]);
            ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(noonX, noonY, planetR * 0.72, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            const noonLabel = isTe ? 'సౌర మధ్యాహ్నం' : 'Solar noon';
            ctx.font = '600 10.5px Inter, "Noto Sans Telugu", system-ui, sans-serif';
            const nlw = ctx.measureText(noonLabel).width + 14;
            const nlx = Math.min(Math.max(noonX - nlw / 2, 12), W - nlw - 12);
            const nly = noonY - planetR - 28;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(nlx, nly, nlw, 20, 6);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fde68a';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(noonLabel, nlx + nlw / 2, nly + 10.5);
        }

        // Orbital path trail traveled so far (supports > 1 lap with slight spiral offset)
        if (thetaOrb > 0.01) {
            const steps = Math.min(260, Math.max(24, Math.floor(thetaOrb * 36)));
            ctx.save();
            ctx.strokeStyle = planet.accent;
            ctx.globalAlpha = 0.78;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
                const a = (i / steps) * thetaOrb;
                const tx = sunX + orbitR * Math.cos(a);
                const ty = sunY - orbitR * Math.sin(a);
                if (i === 0) ctx.moveTo(tx, ty);
                else ctx.lineTo(tx, ty);
            }
            ctx.stroke();
            ctx.restore();
        }

        // Sun glow & sphere
        const sunR = Math.max(20, Math.min(30, orbitR * 0.27));
        const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 2.5);
        sunGlow.addColorStop(0, 'rgba(253, 224, 71, 0.7)');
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

        ctx.font = '600 12px Inter, "Noto Sans Telugu", system-ui, sans-serif';
        ctx.fillStyle = '#fde68a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(isTe ? 'సూర్యుడు' : 'Sun', sunX, sunY + sunR + 8);

        // Sun-to-Planet sightline (highlights bright solid gold when aligned at Solar noon / Solar day!)
        const sunAlignError = Math.abs(Math.atan2(Math.sin(phiSpin - alphaSun), Math.cos(phiSpin - alphaSun)));
        const isSunAligned = sunAlignError < 0.14;
        const sunStartX = sunX + (sunR + 4) * Math.cos(thetaOrb);
        const sunStartY = sunY - (sunR + 4) * Math.sin(thetaOrb);
        const sunEndX = px - (planetR + 4) * Math.cos(thetaOrb);
        const sunEndY = py + (planetR + 4) * Math.sin(thetaOrb);

        ctx.save();
        if (isSunAligned) {
            ctx.strokeStyle = '#fbbf24';
            ctx.globalAlpha = 0.96;
            ctx.lineWidth = 2.8;
            ctx.shadowColor = 'rgba(251, 191, 36, 0.85)';
            ctx.shadowBlur = 10;
        } else {
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
            ctx.lineWidth = 1.2;
        }
        ctx.beginPath();
        ctx.moveTo(sunStartX, sunStartY);
        ctx.lineTo(sunEndX, sunEndY);
        ctx.stroke();
        ctx.restore();

        // Compact amber badge on the beam when aligned at Solar noon
        if (isSunAligned) {
            const mx = (sunStartX + sunEndX) / 2;
            const my = (sunStartY + sunEndY) / 2;
            const badgeText = progressDays > siderealDaysAbs * 0.25
                ? (isTe ? 'సౌర దినం' : 'Solar day')
                : (isTe ? 'ప్రారంభ మధ్యాహ్నం' : 'Start noon');
            ctx.save();
            ctx.font = '700 10px Inter, "Noto Sans Telugu", system-ui, sans-serif';
            const bw = ctx.measureText(badgeText).width + 12;
            ctx.fillStyle = 'rgba(28, 20, 6, 0.92)';
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(mx - bw / 2, my - 24, bw, 18, 5);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fde68a';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(badgeText, mx, my - 14.5);
            ctx.restore();
        }

        // Surface marker tip in canvas coordinates
        const markerDist = planetR;
        const markerX = px + markerDist * Math.cos(phiSpin);
        const markerY = py - markerDist * Math.sin(phiSpin);

        // Cyan Distant-Star alignment beam (always drawn horizontally left from marker when near aligned, softly faded otherwise)
        const starAlignError = Math.abs(Math.atan2(Math.sin(phiSpin - Math.PI), Math.cos(phiSpin - Math.PI)));
        const isStarAligned = starAlignError < 0.14;
        ctx.save();
        const beamAlpha = isStarAligned ? 0.92 : Math.max(0.16, 0.5 - starAlignError * 0.15);
        ctx.strokeStyle = isStarAligned ? '#38bdf8' : 'rgba(56, 189, 248, 0.45)';
        ctx.globalAlpha = beamAlpha;
        ctx.lineWidth = isStarAligned ? 2.6 : 1.2;
        if (!isStarAligned) ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(markerX, markerY);
        ctx.lineTo(starX + 12, markerY);
        ctx.stroke();
        ctx.restore();

        // Planet disk with accurate day/night terminator facing the Sun
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, planetR, 0, Math.PI * 2);
        ctx.clip();

        // Base night side
        ctx.fillStyle = planet.darkColor;
        ctx.fillRect(px - planetR, py - planetR, planetR * 2, planetR * 2);

        // Sunlit hemisphere facing alphaSun
        const canvasSunAngle = -alphaSun;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(canvasSunAngle);
        ctx.fillStyle = planet.litColor;
        ctx.beginPath();
        ctx.arc(0, 0, planetR + 1, -Math.PI / 2, Math.PI / 2);
        ctx.closePath();
        ctx.fill();

        // Subtle terminator shading
        const termGrad = ctx.createLinearGradient(-planetR * 0.25, 0, planetR * 0.4, 0);
        termGrad.addColorStop(0, 'rgba(0,0,0,0.45)');
        termGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = termGrad;
        ctx.fillRect(-planetR, -planetR, planetR * 2, planetR * 2);
        ctx.restore();

        // Subtle surface bands rotated by phiSpin so you feel the planet spinning!
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-phiSpin);
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.beginPath();
        ctx.ellipse(-planetR * 0.25, -planetR * 0.28, planetR * 0.35, planetR * 0.16, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(planetR * 0.2, planetR * 0.28, planetR * 0.28, planetR * 0.18, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.restore();

        // Planet rim & terminator dashed line
        ctx.strokeStyle = 'rgba(255,255,255,0.32)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(px, py, planetR, 0, Math.PI * 2);
        ctx.stroke();

        // Terminator line (perpendicular to Sun direction)
        const termA = alphaSun + Math.PI / 2;
        ctx.save();
        ctx.setLineDash([2.5, 2.5]);
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px + planetR * Math.cos(termA), py - planetR * Math.sin(termA));
        ctx.lineTo(px - planetR * Math.cos(termA), py + planetR * Math.sin(termA));
        ctx.stroke();
        ctx.restore();

        // Curved CW / CCW rotation indicator arc around planet
        const arcR = planetR + 9;
        const arcStart = spinDir === 1 ? -0.35 : -1.05;
        const arcEnd = spinDir === 1 ? -1.25 : -0.1;
        const anticlockwise = spinDir === 1;
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, arcR, arcStart, arcEnd, anticlockwise);
        ctx.stroke();

        // Arrowhead at arcEnd
        const tipX = px + arcR * Math.cos(arcEnd);
        const tipY = py + arcR * Math.sin(arcEnd);
        const tangentAngle = arcEnd + (anticlockwise ? -Math.PI / 2 : Math.PI / 2);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX - 7 * Math.cos(tangentAngle - 0.5), tipY - 7 * Math.sin(tangentAngle - 0.5));
        ctx.lineTo(tipX - 7 * Math.cos(tangentAngle + 0.5), tipY - 7 * Math.sin(tangentAngle + 0.5));
        ctx.closePath();
        ctx.fill();

        const dirLabel = spinDir === -1 ? 'CW' : 'CCW';
        const lblX = px + (arcR + 17) * Math.cos(-0.62);
        const lblY = py + (arcR + 17) * Math.sin(-0.62);
        ctx.font = '700 10.5px Inter, system-ui, sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(dirLabel, lblX, lblY);
        ctx.restore();

        // Red reference meridian arrow from center to surface marker
        ctx.save();
        const arrowLen = planetR + 14;
        const ax = px + arrowLen * Math.cos(phiSpin);
        const ay = py - arrowLen * Math.sin(phiSpin);
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(px + planetR * 0.6 * Math.cos(phiSpin), py - planetR * 0.6 * Math.sin(phiSpin));
        ctx.lineTo(ax, ay);
        ctx.stroke();

        const headAng = -phiSpin;
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax - 8 * Math.cos(headAng - 0.55), ay - 8 * Math.sin(headAng - 0.55));
        ctx.lineTo(ax - 8 * Math.cos(headAng + 0.55), ay - 8 * Math.sin(headAng + 0.55));
        ctx.closePath();
        ctx.fill();

        // Surface marker dot
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(markerX, markerY, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Sunrise & Sunset badges along terminator (correct for both CCW and CW spin!)
        const sunsetAngle = alphaSun + spinDir * (Math.PI / 2);
        const sunriseAngle = alphaSun - spinDir * (Math.PI / 2);

        const drawTerminatorPill = (angle, text, borderColor) => {
            const tx = px + (planetR + 38) * Math.cos(angle);
            const ty = py - (planetR + 38) * Math.sin(angle);
            ctx.save();
            ctx.font = '600 10px Inter, "Noto Sans Telugu", system-ui, sans-serif';
            const tw = ctx.measureText(text).width + 12;
            const bx = Math.min(Math.max(tx - tw / 2, 8), W - tw - 8);
            const by = Math.min(Math.max(ty - 9, 44), H - 24);
            ctx.fillStyle = 'rgba(10, 12, 22, 0.88)';
            ctx.strokeStyle = borderColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(bx, by, tw, 18, 5);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fde68a';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, bx + tw / 2, by + 9.5);
            ctx.restore();
        };

        drawTerminatorPill(sunsetAngle, isTe ? 'సూర్యాస్తమయం' : 'Sunset', 'rgba(251, 146, 60, 0.55)');
        drawTerminatorPill(sunriseAngle, isTe ? 'సూర్యోదయం' : 'Sunrise', 'rgba(253, 224, 71, 0.55)');

        ctx.restore();
    }, [open, planet, progressDays, effectiveOrbitalDays, spinDir, isTe]);

    if (!open) return null;

    const spinDeg = Math.round((progressDays / siderealDaysAbs) * 360);
    const hourAngleDeg = (progressDays / planet.siderealDays - progressDays / effectiveOrbitalDays) * spinDir * 360;
    const phaseLabel = getLocalPhaseLabel(hourAngleDeg, lang);
    const orbitLabel = planet.orbitalDays >= 1000
        ? `${(planet.orbitalDays / 365.256).toFixed(2)} ${isTe ? 'భూమి సం.' : 'Earth yrs'}`
        : `${planet.orbitalDays.toFixed(2)} ${isTe ? 'భూమి రో.' : 'Earth days'}`;
    const orbitShortLabel = planet.orbitalDays >= 1000
        ? `${(planet.orbitalDays / 365.256).toFixed(2)} ${isTe ? 'సం.' : 'Earth yrs'}`
        : `${planet.orbitalDays.toFixed(2)} ${isTe ? 'రో.' : 'Earth days'}`;

    return (
        <div
            className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-5 bg-[#05070e] animate-panel-enter"
            onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
            role="dialog"
            aria-modal="true"
            aria-label={isTe ? 'నక్షత్ర దినం vs సౌర దినం' : 'Sidereal Day vs Solar Day'}
        >
            <div className="w-full max-w-2xl rounded-2xl bg-[#090c14] border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col max-h-[92dvh]">
                {/* Canvas Stage */}
                <div className="relative h-[260px] sm:h-[340px] w-full bg-[#04060d] shrink-0">
                    <canvas ref={canvasRef} className="w-full h-full block" />

                    {/* Top-left Orbit Pill */}
                    <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
                        <div className="px-3 py-1 rounded-lg bg-[#0d1222] border border-white/15 text-[11px] font-semibold text-white/90 tabular-nums flex items-center gap-1.5">
                            <Orbit className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span>
                                {planet.name[lang]} {isTe ? 'కక్ష్య' : 'orbit'}: {orbitLabel}
                            </span>
                        </div>
                        <div className="px-2.5 py-1 rounded-lg bg-[#0d1222] border border-white/15 text-[11px] font-medium text-amber-200/90 tabular-nums">
                            {isTe ? 'అక్ష వంపు' : 'Tilt'}: {planet.axialTilt}°
                        </div>
                        {isOrbitMagnified && (
                            <span className="px-2 py-1 rounded-lg bg-[#2a210d] border border-amber-400/45 text-[10px] font-medium text-amber-200">
                                {isTe ? 'కక్ష్య పెద్దదిగా చూపబడింది' : 'Orbit magnified for clarity'}
                            </span>
                        )}
                    </div>

                    {/* Top-right Controls — Play/Pause & Close (NO Save/Record button) */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => {
                                if (progressDays >= maxSimDays - 0.001) {
                                    progressRef.current = 0;
                                    setProgressDays(0);
                                }
                                setPlaying(p => !p);
                            }}
                            className="w-8 h-8 rounded-full bg-[#151b2b] hover:bg-[#222c44] border border-white/20 text-white flex items-center justify-center transition-colors"
                            aria-label={playing ? 'Pause animation' : 'Play animation'}
                            title={playing ? (isTe ? 'ఆపు' : 'Pause') : (isTe ? 'ప్లే' : 'Play')}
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
                            title={isTe ? 'మళ్లీ ప్రారంభించు' : 'Restart'}
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-8 h-8 rounded-full bg-[#151b2b] hover:bg-[#222c44] border border-white/20 text-white flex items-center justify-center transition-colors"
                            aria-label="Close"
                            title={isTe ? 'మూసివేయి' : 'Close'}
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Telemetry & Controls Panel */}
                <div className="p-4 sm:p-5 space-y-4 overflow-y-auto no-scrollbar border-t border-white/10 bg-[#0b0f19]">
                    {/* 4 Stat Readouts */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                        <div className="rounded-xl bg-[#121828] border border-white/10 py-2.5 px-2">
                            <div className="text-[10px] text-white/45 uppercase tracking-[0.08em] font-medium">
                                {isTe ? 'భ్రమణ కోణం' : 'Spin angle'}
                            </div>
                            <div className="text-[13px] sm:text-sm font-bold text-white tabular-nums mt-0.5">
                                {spinDeg}° <span className="text-primary font-semibold">({phaseLabel})</span>
                            </div>
                        </div>
                        <div className="rounded-xl bg-[#121828] border border-white/10 py-2.5 px-2">
                            <div className="text-[10px] text-white/45 uppercase tracking-[0.08em] font-medium">
                                {isTe ? 'నక్షత్ర దినం' : 'Sidereal day'}
                            </div>
                            <div className="text-[13px] sm:text-sm font-bold text-sky-300 tabular-nums mt-0.5">
                                {formatDayDuration(siderealDaysAbs)}
                            </div>
                        </div>
                        <div className="rounded-xl bg-[#121828] border border-white/10 py-2.5 px-2">
                            <div className="text-[10px] text-white/45 uppercase tracking-[0.08em] font-medium">
                                {isTe ? 'సౌర దినం' : 'Solar day'}
                            </div>
                            <div className="text-[13px] sm:text-sm font-bold text-amber-300 tabular-nums mt-0.5">
                                {formatDayDuration(solarDays)}
                            </div>
                        </div>
                        <div className="rounded-xl bg-[#121828] border border-white/10 py-2.5 px-2">
                            <div className="text-[10px] text-white/45 uppercase tracking-[0.08em] font-medium">
                                {isTe ? '1 సూర్య ప్రదక్షిణ' : '1 Sun revolution'}
                            </div>
                            <div className="text-[13px] sm:text-sm font-bold text-white tabular-nums mt-0.5">
                                {orbitShortLabel}
                            </div>
                        </div>
                    </div>

                    {/* Planet Selector & Speed Slider */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                        <div className="space-y-1.5">
                            <label htmlFor="sidereal-planet-select" className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.08em] block">
                                {isTe ? 'గ్రహం' : 'Planet'}
                            </label>
                            <select
                                id="sidereal-planet-select"
                                value={planetId}
                                onChange={(e) => setPlanetId(e.target.value)}
                                className="w-full h-9 rounded-xl bg-[#121828] border border-white/15 px-3 text-sm font-semibold text-white outline-none focus:border-primary/60 cursor-pointer"
                            >
                                {SIDEREAL_SOLAR_PLANETS.map((p) => (
                                    <option key={p.id} value={p.id} className="bg-[#0b0f19] text-white">
                                        {p.label[lang]}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px]">
                                <label htmlFor="sidereal-speed-range" className="font-semibold text-white/60 uppercase tracking-[0.08em]">
                                    {isTe ? 'యానిమేషన్ వేగం' : 'Animation speed'}
                                </label>
                                <span className="font-bold text-primary tabular-nums">{speed.toFixed(2).replace(/\.?0+$/, '')}x</span>
                            </div>
                            <input
                                id="sidereal-speed-range"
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
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold text-white/60 uppercase tracking-[0.08em]">
                                {isTe ? 'దశల సూచికలు' : 'Step markers'}
                            </span>
                            {planet.orbitVisualFactor > 1 && (
                                <button
                                    type="button"
                                    onClick={() => setEducationalScale(v => !v)}
                                    className="text-[10.5px] font-medium text-primary/90 hover:text-primary underline underline-offset-2"
                                >
                                    {educationalScale
                                        ? (isTe ? 'నిజ నిష్పత్తి చూపు' : 'Switch to true orbital scale')
                                        : (isTe ? 'సులభ వీక్షణకు మార్చు' : 'Magnify orbit for clarity')}
                                </button>
                            )}
                        </div>
                        <div className="grid grid-cols-3 rounded-xl bg-[#121828] p-1 border border-white/10 gap-1">
                            {[
                                { id: 'start', label: isTe ? 'ప్రారంభ మధ్యాహ్నం' : 'Start noon' },
                                { id: 'star', label: isTe ? '360° నక్షత్రం' : '360° Star align' },
                                { id: 'sun', label: isTe ? 'సూర్య సమరేఖ' : 'Sun align' },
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

                    {/* Concise Scientific Note */}
                    <p className="text-[11.5px] text-white/60 leading-relaxed pt-1 border-t border-white/[0.07]">
                        {planet.orbitVisualFactor > 1 && !educationalScale
                            ? (isTe
                                ? `నిజమైన కక్ష్య నిష్పత్తి చూపబడింది: ${planet.name.te} రోజుకు చాలా స్వల్ప కోణం (${(360 * Math.abs(planet.siderealDays) / planet.orbitalDays).toFixed(2)}°) మాత్రమే కదులుతుంది, కాబట్టి 'ప్రారంభం' వద్దే ఉన్నట్లు కనిపిస్తుంది. తేడాను స్పష్టంగా చూడటానికి 'సులభ వీక్షణకు మార్చు' క్లిక్ చేయండి.`
                                : `Showing true orbital scale: ${planet.name.en} moves only ${(360 * Math.abs(planet.siderealDays) / planet.orbitalDays).toFixed(2)}° per sidereal rotation, so it looks nearly stationary at Start. Click "Magnify orbit for clarity" above to see the extra turn.`)
                            : planet.note[lang]}
                    </p>
                </div>
            </div>
        </div>
    );
}
