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
