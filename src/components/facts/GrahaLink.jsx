import { useId } from 'react';
import { GRAHA_INFO } from '@/data/astrologyData';
import { grahaName } from '@/lib/names';

// The same surface pictures as the 3D view, so the browser already has them.
const SURFACES = {
    SUN: 'sun_texture', MOON: 'moon_texture', EARTH: 'earth_vibrant',
    PLANET_2: 'mercury', PLANET_3: 'venus', PLANET_4: 'mars', PLANET_5: 'jupiter', PLANET_6: 'saturn',
};
// The 3D view lightens these two dark surfaces as well.
const BRIGHTNESS = { MOON: 1.7, PLANET_2: 1.5 };
// Where on the map, from 0 to 0.5, the half that faces us begins. Earth shows India.
const MAP_START = { EARTH: 0.467 };
const Center = 28;

/** Saturn's ring is one shape; its far half goes behind the globe and its near half in front. */
const Ring = ({ r, half, color }) => {
    const [outer, inner] = [r * 2.1, r * 1.24];
    const sweep = half === 'far' ? 1 : 0;
    return (
        <path
            d={`M${Center - outer} ${Center}A${outer} ${outer * 0.3} 0 0 ${sweep} ${Center + outer} ${Center}L${Center + inner} ${Center}A${inner} ${inner * 0.3} 0 0 ${1 - sweep} ${Center - inner} ${Center}Z`}
            fill={color}
            opacity="0.85"
        />
    );
};

/** A small picture of a graha, or of Earth, as the 3D view shows it: a globe, or a ring for the points Rahu and Ketu. */
function GrahaPicture({ target }) {
    const id = useId();
    const { color, isNode } = GRAHA_INFO[target];
    const isSun = target === 'SUN';
    const isSaturn = target === 'PLANET_6';
    const r = isSaturn ? 13 : isSun ? 19 : 22;
    return (
        <svg viewBox="0 0 56 56" className="h-14 w-14 shrink-0" aria-hidden="true">
            {isNode ? (
                <ellipse cx={Center} cy={Center} rx="17" ry="9" fill="none" stroke={color} strokeWidth="6" />
            ) : (
                <>
                    <defs>
                        <clipPath id={`${id}-globe`}><circle cx={Center} cy={Center} r={r} /></clipPath>
                        <radialGradient id={`${id}-shade`} cx="0.38" cy="0.35" r="0.72">
                            <stop offset="0.45" stopColor="#1c1208" stopOpacity="0" />
                            <stop offset="1" stopColor="#1c1208" stopOpacity="0.8" />
                        </radialGradient>
                        <radialGradient id={`${id}-glow`}>
                            <stop offset="0.62" stopColor="#ff8c00" stopOpacity="0.5" />
                            <stop offset="1" stopColor="#ff8c00" stopOpacity="0" />
                        </radialGradient>
                    </defs>
                    {isSun && <circle cx={Center} cy={Center} r="28" fill={`url(#${id}-glow)`} />}
                    {isSaturn && <Ring r={r} half="far" color={color} />}
                    {/* The map goes once round the globe, so half of it faces us. */}
                    <image
                        href={`${import.meta.env.BASE_URL}assets/${SURFACES[target]}.jpg`}
                        x={Center - r - 4 * r * (MAP_START[target] ?? 0)} y={Center - r} width={4 * r} height={2 * r}
                        preserveAspectRatio="none"
                        clipPath={`url(#${id}-globe)`}
                        style={BRIGHTNESS[target] && { filter: `brightness(${BRIGHTNESS[target]})` }}
                    />
                    {!isSun && <circle cx={Center} cy={Center} r={r} fill={`url(#${id}-shade)`} />}
                    {isSaturn && <Ring r={r} half="near" color={color} />}
                </>
            )}
        </svg>
    );
}

/** The picture and name of a graha or Earth, which open it in the 3D view. */
export default function GrahaLink({ target, lang, onSelect }) {
    return (
        <button type="button" onClick={() => onSelect(target)} className="flex items-center gap-3 pt-1">
            <GrahaPicture target={target} />
            <span className="link text-sm">{grahaName(target, lang)}</span>
        </button>
    );
}
