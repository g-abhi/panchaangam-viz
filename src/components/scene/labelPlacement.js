// Keeps the name tags around Earth from covering each other. Angles are in radians, measured on
// screen with y pointing down; sizes are in pixels.

const GAP = 7;
const TURNS = [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.4, -2.4, Math.PI];
const REACHES = [0, 26];
// A tag moves only to a place with room to spare, so it does not flicker between two places.
const KEEP_PADDING = 1;
const MOVE_PADDING = 6;

const overlap = (a, b, padding) => {
    const x = (a.width + b.width) / 2 + padding - Math.abs(a.x - b.x);
    const y = (a.height + b.height) / 2 + padding - Math.abs(a.y - b.y);
    return x > 0 && y > 0 ? x * y : 0;
};

const totalOverlap = (box, others, padding) => others.reduce((sum, other) => sum + overlap(box, other, padding), 0);

/**
 * Center of a tag beside a body.
 * @param body     { x, y, radius } on screen
 * @param size     { width, height } of the tag
 * @param angle    preferred direction from the body
 * @param others   boxes { x, y, width, height } to avoid
 * @param previous index returned last time, to stay put while that place is still free
 */
export const placeLabel = (body, size, angle, others, previous = 0) => {
    const boxes = REACHES.flatMap((reach) => TURNS.map((turn) => {
        const dx = Math.cos(angle + turn);
        const dy = Math.sin(angle + turn);
        const distance = body.radius + GAP + reach;
        return {
            x: body.x + dx * (distance + size.width / 2),
            y: body.y + dy * (distance + size.height / 2),
            ...size,
        };
    }));
    let index = boxes.findIndex((box) => totalOverlap(box, others, MOVE_PADDING) === 0);
    if ((index === -1 || index > previous) && totalOverlap(boxes[previous], others, KEEP_PADDING) === 0) index = previous;
    if (index === -1) {
        const overlaps = boxes.map((box) => totalOverlap(box, others, 0));
        index = overlaps.indexOf(Math.min(...overlaps));
    }
    return { index, ...boxes[index] };
};
