import { useTexture } from '@react-three/drei';

const TEXTURE_FILES = ['earth_vibrant', 'sun_texture', 'moon_texture', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];

const TEXTURE_URLS = TEXTURE_FILES.map((name) => `${import.meta.env.BASE_URL}assets/${name}.jpg`);

// Start all downloads together as soon as the scene code arrives, while the ephemeris is still
// loading. Separate useTexture calls would each wait for the one before.
useTexture.preload(TEXTURE_URLS);

/** Textures in the order of TEXTURE_FILES. Suspends until all have loaded. */
export const useBodyTextures = () => useTexture(TEXTURE_URLS);

/** Forget a failed download so that a retry fetches again. */
export const resetBodyTextures = () => useTexture.clear(TEXTURE_URLS);
