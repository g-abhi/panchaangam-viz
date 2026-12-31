// Canvas drawing for the Moon animation. Angles are true to scale; sizes and distances are not.

export const SIDEREAL_MONTH_DAYS = 27.32166;
export const SYNODIC_MONTH_DAYS = 29.53059;
export const EARTH_SIDEREAL_YEAR_DAYS = 365.25636;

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

export function getPhaseInfo(elongDeg, lang) {
    const e = ((elongDeg % 360) + 360) % 360;
    const isTe = lang === 'te';
    const illum = Math.round(((1 - Math.cos((e * Math.PI) / 180)) / 2) * 100);
    const tithiNum = Math.floor(e / 12) + 1; // 1..30
    const isShukla = tithiNum <= 15;
    const pakshaTithi = isShukla ? tithiNum : tithiNum - 15;
    let name = isTe ? 'అమావాస్య' : 'New Moon';
    if (e < 12 || e >= 348) {
        name = isTe ? 'అమావాస్య' : 'New Moon';
    } else if (e < 78) {
        name = isTe ? 'పెరిగే నెలవంక' : 'Waxing Crescent';
    } else if (e < 102) {
        name = isTe ? 'మొదటి అర్ధచంద్రుడు' : 'First Quarter';
    } else if (e < 168) {
        name = isTe ? 'పెరిగే చంద్రుడు' : 'Waxing Gibbous';
    } else if (e < 192) {
        name = isTe ? 'పూర్ణిమ' : 'Full Moon';
    } else if (e < 258) {
        name = isTe ? 'తరిగే చంద్రుడు' : 'Waning Gibbous';
    } else if (e < 282) {
        name = isTe ? 'చివరి అర్ధచంద్రుడు' : 'Third Quarter';
    } else {
        name = isTe ? 'తరిగే నెలవంక' : 'Waning Crescent';
    }

    let pakshaLabel = isShukla
        ? (isTe ? `శుక్ల ${pakshaTithi}` : `Shukla ${pakshaTithi}`)
        : (isTe ? `కృష్ణ ${pakshaTithi}` : `Krishna ${pakshaTithi}`);
    if (e < 1 || e >= 359) {
        pakshaLabel = isTe ? 'అమావాస్య' : 'Amavasya';
    } else if (Math.abs(e - 180) < 1) {
        pakshaLabel = isTe ? 'పూర్ణిమ' : 'Pournami';
    }

    return { e, illum, name, tithiNum, pakshaLabel, isShukla };
}

export function drawMoonCycle(canvas, { progressDays, tidallyLocked, lang }) {
    const isTe = lang === 'te';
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
    bgGrad.addColorStop(0, '#12100d');
    bgGrad.addColorStop(1, '#000000');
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
    ctx.strokeStyle = 'rgba(227, 168, 87, 0.26)';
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
    sunGlow.addColorStop(0, 'rgba(240, 211, 160, 0.72)');
    sunGlow.addColorStop(0.35, 'rgba(245, 158, 11, 0.25)');
    sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2);
    ctx.fill();

    const sunCore = ctx.createRadialGradient(sunX - sunR * 0.2, sunY - sunR * 0.2, 2, sunX, sunY, sunR);
    sunCore.addColorStop(0, '#fef9c3');
    sunCore.addColorStop(0.6, '#e3a857');
    sunCore.addColorStop(1, '#d97706');
    ctx.fillStyle = sunCore;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '600 11px Lora, "Noto Serif Telugu", serif';
    ctx.fillStyle = '#f0d3a0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(isTe ? 'సూర్యుడు' : 'Sun', sunX, sunY + sunR + 7);

    // Earth–Sun sightline (highlights bright solid gold at New Moon / Synodic alignment!)
    const sunDirFromEarth = Math.atan2(ey - sunY, sunX - ex); // math coords (+y up)
    const synAligned = Math.abs(Math.atan2(Math.sin(moonStarAngle - sunDirFromEarth), Math.cos(moonStarAngle - sunDirFromEarth))) < 0.08;
    ctx.save();
    if (synAligned) {
        ctx.strokeStyle = '#e3a857';
        ctx.globalAlpha = 0.96;
        ctx.lineWidth = 2.6;
        ctx.shadowColor = 'rgba(227, 168, 87, 0.85)';
        ctx.shadowBlur = 9;
    } else {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(227, 168, 87, 0.45)';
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
        ctx.font = '600 9.5px Lora, "Noto Serif Telugu", serif';
        ctx.fillStyle = '#f0d3a0';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
            progressDays > 20
                ? (isTe ? '☀ సూర్య దిశ (అమావాస్య)' : '☀ Synodic align')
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
    ctx.strokeStyle = sidAligned ? '#86b9d6' : 'rgba(134, 185, 214, 0.5)';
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
    ctx.font = '600 9.5px Lora, "Noto Serif Telugu", serif';
    ctx.fillStyle = '#a9cfe4';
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
        ctx.strokeStyle = 'rgba(227, 168, 87, 0.75)';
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

    ctx.font = '600 10px Lora, "Noto Serif Telugu", serif';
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

    ctx.font = '600 9.5px Lora, "Noto Serif Telugu", serif';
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
    ctx.font = '700 11.5px Lora, "Noto Serif Telugu", serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`${phase.illum}%`, pCx, cardY + 90);

    ctx.font = '500 10.5px Lora, "Noto Serif Telugu", serif';
    ctx.fillStyle = '#f0d3a0';
    ctx.fillText(phase.name, pCx, cardY + 107);

    ctx.font = '600 10px Lora, "Noto Serif Telugu", serif';
    ctx.fillStyle = '#a9cfe4';
    ctx.fillText(`${phase.pakshaLabel} (${Math.round(phase.e)}°)`, pCx, cardY + 124);
    ctx.restore();

    ctx.restore();
}
