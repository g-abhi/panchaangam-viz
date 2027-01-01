import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { SYMBOLS } from '../../data/symbols.js';
import { symbolPlacer } from '../../lib/sky.js';
import { insideOfLines } from '../../lib/symbolFill.js';
import { strokePoints } from '../../lib/symbols.js';
import { R_VIS_CONSTELLATION } from './sceneScale.js';

const PIXELS = 384; // along the longer side
const MARGIN = 8;
const HALF_LINE = 2;
const LINE_WIDTH = 2 * HALF_LINE; // closes small gaps between strokes
const GRID = 16;
const NO_RAYCAST = () => null;

/** The inside of a symbol as a texture, with the rectangle it covers in the symbol's own degrees. */
const bodyTexture = (target) => {
    const strokes = SYMBOLS[target].strokes.map(strokePoints);
    const [xs, ys] = [0, 1].map((axis) => strokes.flat().map((point) => point[axis]));
    const [left, right, bottom, top] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const scale = (PIXELS - 2 * MARGIN) / Math.max(right - left, top - bottom);
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((right - left) * scale) + 2 * MARGIN;
    canvas.height = Math.ceil((top - bottom) * scale) + 2 * MARGIN;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.lineWidth = LINE_WIDTH;
    context.lineCap = 'round';
    for (const points of strokes) {
        context.beginPath();
        points.forEach(([x, y]) => context.lineTo(MARGIN + (x - left) * scale, MARGIN + (top - y) * scale));
        context.stroke();
    }
    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    const isLine = new Uint8Array(canvas.width * canvas.height).map((_, i) => (image.data[4 * i + 3] > 127 ? 1 : 0));
    image.data.fill(0);
    insideOfLines(isLine, canvas.width, canvas.height).forEach((isInside, i) => {
        if (!isInside || isLine[i]) return;
        // Reach the middle of the lines around the inside.
        for (let dy = -HALF_LINE; dy <= HALF_LINE; dy++) {
            for (let dx = -HALF_LINE; dx <= HALF_LINE; dx++) image.data.fill(255, 4 * (i + dx + dy * canvas.width), 4 * (i + dx + dy * canvas.width) + 4);
        }
    });
    context.putImageData(image, 0, 0);
    const edge = MARGIN / scale;
    return {
        texture: new THREE.CanvasTexture(canvas),
        area: { left: left - edge, top: top + edge, width: canvas.width / scale, height: canvas.height / scale },
    };
};

/** A soft tint inside the outline of a symbol, so that its stars read as one body. */
export default function SymbolBody({ target }) {
    const { texture, geometry } = useMemo(() => {
        const { texture: map, area } = bodyTexture(target);
        const plane = new THREE.PlaneGeometry(1, 1, GRID, GRID);
        const { position, uv } = plane.attributes;
        const place = symbolPlacer(target, R_VIS_CONSTELLATION);
        for (let i = 0; i < position.count; i++) {
            position.setXYZ(i, ...place([area.left + uv.getX(i) * area.width, area.top - (1 - uv.getY(i)) * area.height]));
        }
        return { texture: map, geometry: plane };
    }, [target]);
    useEffect(() => () => { texture.dispose(); geometry.dispose(); }, [texture, geometry]);

    return (
        <mesh geometry={geometry} raycast={NO_RAYCAST} renderOrder={-1} frustumCulled={false}>
            <meshBasicMaterial map={texture} color={target.startsWith('NAK') ? '#86b9d6' : '#e3a857'} transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
    );
}
