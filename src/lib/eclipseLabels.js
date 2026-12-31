export const eclipseName = (eclipse, ui) => (eclipse.type === 'SOLAR' ? ui.solarEclipse : ui.lunarEclipse);

export const eclipseClassLabel = (eclipse, ui) => ({
    Total: ui.eclipseTotal,
    Partial: ui.eclipsePartial,
    Annular: ui.eclipseAnnular,
    Penumbral: ui.eclipsePenumbral,
    Hybrid: ui.eclipseHybrid,
}[eclipse.classification] ?? ui.eclipseUnknown);
