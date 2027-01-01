"""Draws public/assets/mercury.jpg: a cratered grey surface in the style of Mercury. It is not a map of real craters.

Everything is calculated on a sphere, so the picture has no seam at its sides and no stretching at the poles.
Run with: python3 scripts/make-mercury-texture.py   (needs numpy and Pillow)
"""
from pathlib import Path

import numpy as np
from PIL import Image

WIDTH, HEIGHT = 2048, 1024
OUTPUT = Path(__file__).resolve().parent.parent / 'public/assets/mercury.jpg'
rng = np.random.default_rng(88)  # one Mercury year, in days

lat = (0.5 - (np.arange(HEIGHT) + 0.5) / HEIGHT) * np.pi
lon = (np.arange(WIDTH) + 0.5) / WIDTH * 2 * np.pi
LAT, LON = np.meshgrid(lat, lon, indexing='ij')
POINTS = np.stack([np.cos(LAT) * np.cos(LON), np.cos(LAT) * np.sin(LON), np.sin(LAT)], -1).astype(np.float32)


def noise(points, frequency):
    """Smooth random values between about -1 and 1, without repeats at this scale."""
    size = 64
    grid = rng.uniform(-1, 1, (size, size, size)).astype(np.float32)
    at = points * frequency + 31.7
    cell = np.floor(at).astype(int)
    t = at - cell
    t = t * t * (3 - 2 * t)
    total = np.zeros(points.shape[:-1], np.float32)
    for corner in np.ndindex(2, 2, 2):
        weight = np.prod([t[..., i] if c else 1 - t[..., i] for i, c in enumerate(corner)], axis=0)
        index = [(cell[..., i] + c) % size for i, c in enumerate(corner)]
        total += weight * grid[tuple(index)]
    return total


def fractal(points, frequency, octaves, gain=0.5):
    return sum(noise(points, frequency * 2.03 ** i) * gain ** i for i in range(octaves))


def random_direction():
    v = rng.normal(size=3)
    return v / np.linalg.norm(v)


def near(center, reach):
    """Rows that may lie within `reach` radians of a point, and the distances there."""
    middle = np.arcsin(center[2])
    rows = np.where(np.abs(lat - middle) < reach)[0]
    rows = slice(rows[0], rows[-1] + 1) if len(rows) else slice(0, 0)
    return rows, np.arccos(np.clip(POINTS[rows] @ center.astype(np.float32), -1, 1))


wobble = fractal(POINTS, 9, 3)
height = 0.010 * fractal(POINTS, 2.5, 7, 0.55)
albedo = 0.10 * fractal(POINTS, 1.6, 5)

# Smooth, darker plains.
plains = np.clip((fractal(POINTS, 1.3, 4) - 0.12) * 4, 0, 1)
albedo -= 0.10 * plains
height *= 1 - 0.5 * plains

# Craters, largest (oldest) first. Small ones are far more common.
radii = np.sort(np.minimum(0.0065 * rng.power(1, 2600) ** -0.60, 0.15))[::-1]
for radius in radii:
    center = random_direction()
    rows, distance = near(center, radius * 2.4)
    x = distance / radius * (1 + 0.07 * wobble[rows])
    depth = 0.16 * radius ** 0.75 * 0.42 * rng.uniform(0.45, 1)
    floor = 0.55 if radius > 0.035 else 0.15
    bowl = np.where(x < 1, np.clip((x - floor) / (1 - floor), 0, 1) ** 2 - 1, 0)
    rim = 0.42 * np.exp(-((x - 1) / 0.17) ** 2) + 0.16 * np.where(x < 1, np.exp(np.minimum(x - 1, 0) * 12), np.exp((1 - x) * 2.6) * np.clip((2.4 - x) / 1.4, 0, 1))
    peak = 0.45 * np.exp(-(x / 0.13) ** 2) if 0.03 < radius < 0.10 else 0
    inside = np.clip((1.02 - x) * 6, 0, 1)
    height[rows] = height[rows] * (1 - 0.75 * inside) + depth * (bowl + rim + peak)
    albedo[rows] += inside * rng.uniform(-0.035, 0.03)

# A few young craters with bright rays.
for radius in (0.026, 0.021, 0.019, 0.016, 0.014, 0.012, 0.011):
    center = random_direction()
    rows, distance = near(center, radius * 26)
    side = np.cross(center, [0, 0, 1] if abs(center[2]) < 0.9 else [1, 0, 0])
    side /= np.linalg.norm(side)
    angle = np.arctan2(POINTS[rows] @ np.cross(center, side), POINTS[rows] @ side)
    x = distance / radius
    rays = np.zeros_like(x)
    for _ in range(13):
        away = np.abs((angle - rng.uniform(-np.pi, np.pi) + np.pi) % (2 * np.pi) - np.pi)
        rays += np.exp(-(away * np.maximum(x, 1) / 0.75) ** 2) * np.exp(-x / rng.uniform(4, 10))
    patchy = np.clip(0.75 + 0.5 * wobble[rows], 0, 1.3)
    albedo[rows] += 0.34 * np.clip(rays, 0, 1) * patchy * np.clip(26 - x, 0, 1) + 0.24 * np.exp(-(x / 1.5) ** 4)
    height[rows] += 0.004 * (np.where(x < 1, x ** 2 - 1, 0) + 0.4 * np.exp(-((x - 1) / 0.2) ** 2))

# Gentle shading from one side, so that the relief shows. Near the poles "east" has no meaning, so it turns to a fixed direction.
d_lat = -np.gradient(height, np.pi / HEIGHT, axis=0)
wrapped = np.concatenate([height[:, -1:], height, height[:, :1]], 1)
d_lon = (wrapped[:, 2:] - wrapped[:, :-2]) / (4 * np.pi / WIDTH)
d_east = d_lon / np.maximum(np.cos(LAT), 0.004)
polar = np.clip((np.abs(np.sin(LAT)) - 0.80) / 0.18, 0, 1)
slope = (1 - polar) * (d_east - 0.35 * d_lat) + polar * (-np.sin(LON) * d_east - np.sin(LAT) * np.cos(LON) * d_lat)
tone = 0.47 + albedo + 0.24 * np.tanh(slope * 2.6) + 0.02 * fractal(POINTS, 24, 2)

tone = np.clip(tone, 0.06, 0.97)[..., None]
Image.fromarray((tone * np.array([1.0, 0.965, 0.925]) * 255).clip(0, 255).astype(np.uint8)).save(OUTPUT, quality=86, optimize=True)
print(f'{OUTPUT.name}: {OUTPUT.stat().st_size // 1024} KB, mean brightness {tone.mean() * 255:.0f}')
