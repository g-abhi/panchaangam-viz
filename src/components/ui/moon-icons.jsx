import { createLucideIcon } from 'lucide-react';

// Drawn to match Lucide's Sunrise and Sunset, which have no Moon counterpart.
const MOON_ON_HORIZON = [
    ['path', { d: 'M12 11.5a3 3 0 0 0 4.5 4.5 4.5 4.5 0 1 1-4.5-4.5Z', key: 'moon' }],
    ['path', { d: 'M22 22H2', key: 'horizon' }],
    ['path', { d: 'M12 2v6', key: 'shaft' }],
];

export const Moonrise = createLucideIcon('Moonrise', [...MOON_ON_HORIZON, ['path', { d: 'm8 6 4-4 4 4', key: 'up' }]]);
export const Moonset = createLucideIcon('Moonset', [...MOON_ON_HORIZON, ['path', { d: 'm16 4-4 4-4-4', key: 'down' }]]);
