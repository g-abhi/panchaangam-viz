// Canvas drawing for the animation of Jupiter's apparent backward motion. On the left, the orbits from above, with true
// distances and directions; on the right, where Jupiter is seen from Earth as the months pass. Up is forward in both.

import { pathAt } from '../../lib/jupiterPath.js';

const RAD = Math.PI / 180;
const FORWARD = '#f0c987';
const BACKWARD = '#f87171';
const JUPITER = '#d9a066';
const font = (size, weight = 600) => `${weight} ${size}px Lora, "Noto Serif Telugu", serif`;

/**
 * `boundary` is the longitude where one Rashi ends and the next begins; `labels` are { before, after, sun, earth, jupiter, view }.
 * `crossings` are days; `ticks` are { day, label } for the time axis.
 */
export function drawJupiterLoop(canvas, { path, days, boundary, crossings, ticks, labels }) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(rect.width, 300);
    const H = Math.max(rect.height, 240);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    const now = pathAt(path, days);
    const tone = now.seenSpeed < 0 ? BACKWARD : FORWARD;
    const text = (value, x, y, color, align = 'center', size = 11) => {
        ctx.font = font(size);
        ctx.fillStyle = color;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.fillText(value, x, y);
    };
    const line = (points, color, width = 1.2, dash = []) => {
        ctx.beginPath();
        points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.setLineDash(dash);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
        ctx.setLineDash([]);
    };
    const disc = ([x, y], r, color) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
    };

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#050403';
    ctx.fillRect(0, 0, W, H);

    // ── From above ──
    const panelW = W * 0.56;
    const top = 44;
    const unit = Math.min((panelW - 30) / 7.4, (H - top - 20) / 2.5); // pixels per AU
    const sun = [14 + unit * 1.05, top + (H - top) / 2];
    // Turned so that the boundary between the two Rashis points almost to the right.
    const place = ([x, y]) => {
        const angle = -(boundary + 3) * RAD;
        return [
            sun[0] + unit * (x * Math.cos(angle) - y * Math.sin(angle)),
            sun[1] - unit * (x * Math.sin(angle) + y * Math.cos(angle)),
        ];
    };
    const earth = place(now.earth);
    const jupiter = place(now.jupiter);
    const towards = (longitude, length = W) => {
        const angle = (longitude - boundary - 3) * RAD;
        return [earth[0] + length * Math.cos(angle), earth[1] - length * Math.sin(angle)];
    };

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, panelW, H);
    ctx.clip();
    // The two Rashis as seen from Earth: fixed directions, so their wedges move along with it.
    for (const [from, color] of [[boundary - 30, 'rgba(134, 185, 214, 0.13)'], [boundary, 'rgba(227, 168, 87, 0.17)']]) {
        ctx.beginPath();
        ctx.moveTo(...earth);
        ctx.lineTo(...towards(from));
        ctx.lineTo(...towards(from + 30));
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }
    line([earth, towards(boundary)], 'rgba(240, 211, 160, 0.75)');
    for (const radius of [1, 5.3]) {
        ctx.beginPath();
        ctx.arc(...sun, radius * unit, 0, Math.PI * 2);
        ctx.strokeStyle = radius === 1 ? 'rgba(96, 165, 250, 0.45)' : 'rgba(217, 160, 102, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }
    line([earth, towards(now.seen)], tone, 1.8, [5, 4]);
    disc(sun, Math.max(6, unit * 0.2), '#f5b041');
    text(labels.sun, sun[0], sun[1] + Math.max(6, unit * 0.2) + 9, '#f0d3a0');
    disc(earth, 5, '#60a5fa');
    text(labels.earth, earth[0], earth[1] + (earth[1] < sun[1] + unit * 0.6 ? -13 : 13), '#bfdbfe');
    disc(jupiter, 8, JUPITER);
    text(labels.jupiter, jupiter[0] - 15, jupiter[1] + 16, '#f3d9b8', 'right');
    const edge = (longitude) => earth[1] + Math.tan((boundary + 3 - longitude) * RAD) * (panelW - earth[0]);
    text(labels.after, panelW - 8, edge(boundary) - 14, '#f0d3a0', 'right');
    text(labels.before, panelW - 8, edge(boundary) + 14, '#a9cfe4', 'right');
    ctx.restore();

    // ── Seen from Earth ──
    const box = { x: panelW + 10, y: 74, w: W - panelW - 22, h: H - 74 - 26 };
    const range = [boundary - 14, boundary + 15];
    const at = (day, seen) => [
        box.x + (day / (path.length - 1)) * box.w,
        box.y + box.h * (1 - (seen - range[0]) / (range[1] - range[0])),
    ];
    const middle = at(0, boundary)[1];
    ctx.fillStyle = 'rgba(227, 168, 87, 0.17)';
    ctx.fillRect(box.x, box.y, box.w, middle - box.y);
    ctx.fillStyle = 'rgba(134, 185, 214, 0.13)';
    ctx.fillRect(box.x, middle, box.w, box.y + box.h - middle);
    line([[box.x, middle], [box.x + box.w, middle]], 'rgba(240, 211, 160, 0.75)');
    text(labels.view, box.x, 60, '#e7dcc8', 'left');
    text(labels.after, box.x + 6, box.y + 11, '#f0d3a0', 'left');
    text(labels.before, box.x + box.w - 6, box.y + box.h - 11, '#a9cfe4', 'right');
    for (const { day, label } of ticks) text(label, at(day, boundary)[0], H - 13, 'rgba(231, 220, 200, 0.7)', 'center', 10);

    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w + 8, box.h);
    ctx.clip();
    for (let day = 0; day < days; day++) {
        const next = Math.min(day + 1, days);
        line([at(day, path[day].seen), at(next, pathAt(path, next).seen)], pathAt(path, day).seenSpeed < 0 ? BACKWARD : FORWARD, 2.4);
    }
    crossings.forEach((day, i) => {
        if (day > days + 0.5) return;
        const point = at(day, boundary);
        disc(point, 8, '#1c1510');
        ctx.strokeStyle = pathAt(path, day).seenSpeed < 0 ? BACKWARD : FORWARD;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        text(String(i + 1), point[0], point[1] + 0.5, '#fff');
    });
    const head = at(days, now.seen);
    if (crossings.every((day) => Math.abs(day - days) > 4)) disc(head, 6, JUPITER);
    ctx.restore();
    ctx.restore();
}
