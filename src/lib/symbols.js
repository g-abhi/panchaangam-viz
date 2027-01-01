// Turns the strokes of src/data/symbols.js into points along smooth lines.

const STEPS = 6;

/** A Catmull–Rom curve through the points. */
const smooth = (points, closed) => {
    const at = (i) => points[closed ? (i + points.length) % points.length : Math.min(points.length - 1, Math.max(0, i))];
    const curve = [];
    for (let i = 0; i < points.length - (closed ? 0 : 1); i++) {
        const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
        for (let step = 0; step < STEPS; step++) {
            const t = step / STEPS;
            curve.push([0, 1].map((axis) => 0.5 * (
                2 * b[axis] + (c[axis] - a[axis]) * t
                + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t ** 2
                + (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t ** 3)));
        }
    }
    curve.push(closed ? curve[0] : points[points.length - 1]);
    return curve;
};

/** "c 1,2 3,4 …" as a list of [x, y] to join in order. */
export const strokePoints = (stroke) => {
    const [kind, ...pairs] = stroke.split(' ');
    const points = pairs.map((pair) => pair.split(',').map(Number));
    if (kind === 'l') return points;
    if (kind === 'z') return [...points, points[0]];
    return smooth(points, kind === 'c');
};

const STEP = 0.25;

/** The same line with a point at least every quarter of a degree, so that it can bend. */
const withMorePoints = (points) => points.flatMap((point, i) => {
    if (i === 0) return [point];
    const [[x, y], [dx, dy]] = [points[i - 1], [point[0] - points[i - 1][0], point[1] - points[i - 1][1]]];
    const count = Math.max(1, Math.ceil(Math.hypot(dx, dy) / STEP));
    return Array.from({ length: count }, (_, k) => [x + (dx * (k + 1)) / count, y + (dy * (k + 1)) / count]);
});

/** Bends lines gently so that they pass through each of `stars` that is at most `reach` degrees away. */
export const bendToStars = (lines, stars, reach) => {
    let bent = lines.map(withMorePoints);
    for (let round = 0; round < 12; round++) {
        for (const star of stars) {
            const nearest = bent.flat().reduce((best, point) => {
                const distance = Math.hypot(star[0] - point[0], star[1] - point[1]);
                return distance < best.distance ? { point, distance } : best;
            }, { distance: Infinity });
            if (nearest.distance > reach || nearest.distance < 0.02) continue;
            const [cx, cy] = nearest.point;
            const width = Math.min(2.5, Math.max(0.45, nearest.distance * 1.7));
            const [dx, dy] = [star[0] - cx, star[1] - cy];
            bent = bent.map((line) => line.map(([x, y]) => {
                const pull = Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * width ** 2));
                return [x + dx * pull, y + dy * pull];
            }));
        }
    }
    return bent;
};
