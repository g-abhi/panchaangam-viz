import assert from 'node:assert/strict';
import test from 'node:test';
import { placeLabel } from '../src/components/scene/labelPlacement.js';

const UP = -Math.PI / 2;
const size = { width: 50, height: 22 };
const body = { x: 0, y: 0, radius: 5 };
const overlaps = (a, b) => Math.abs(a.x - b.x) < (a.width + b.width) / 2 && Math.abs(a.y - b.y) < (a.height + b.height) / 2;

test('a label with free space sits above its body', () => {
    const place = placeLabel(body, size, UP, []);
    assert.equal(place.index, 0);
    assert.ok(Math.abs(place.x) < 1e-9 && place.y < 0);
});

test('a label moves off an occupied place', () => {
    const blocker = { x: 0, y: -23, width: 60, height: 24 };
    assert.ok(!overlaps(placeLabel(body, size, UP, [blocker]), blocker));
});

test('a label returns to its preferred place once that is free', () => {
    assert.equal(placeLabel(body, size, UP, [], 4).index, 0);
});
