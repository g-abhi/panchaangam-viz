// Finds the inside of a line drawing, also where its strokes do not quite meet.

/**
 * Marks the pixels that cannot be reached from the edge of the picture without crossing a line.
 * `isLine` holds 1 for each pixel on a line, row by row. Returns 1 for pixels inside or on a line.
 */
export const insideOfLines = (isLine, width, height) => {
    const inside = new Uint8Array(width * height).fill(1);
    const queue = [];
    const visit = (x, y) => {
        const i = y * width + x;
        if (x < 0 || y < 0 || x >= width || y >= height || isLine[i] || !inside[i]) return;
        inside[i] = 0;
        queue.push(i);
    };
    for (let x = 0; x < width; x++) { visit(x, 0); visit(x, height - 1); }
    for (let y = 0; y < height; y++) { visit(0, y); visit(width - 1, y); }
    while (queue.length > 0) {
        const i = queue.pop();
        const [x, y] = [i % width, Math.floor(i / width)];
        visit(x + 1, y);
        visit(x - 1, y);
        visit(x, y + 1);
        visit(x, y - 1);
    }
    return inside;
};
