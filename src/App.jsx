import { useCallback, useEffect, useState } from 'react';
import { UI_STRINGS } from '@/data/uiStrings';
import { readSetting } from '@/lib/storage';

// three.js and the ephemeris are large, so they load after the first paint of index.html.
const loadApp = async () => {
    const [app, { initEphemeris }] = await Promise.all([import('./Panchaangam'), import('@/lib/ephemeris')]);
    await initEphemeris();
    return app;
};

const hideLoadingScreen = () => document.getElementById('loading-screen')?.remove();

export default function App() {
    const [Loaded, setLoaded] = useState(null);
    const [failed, setFailed] = useState(false);

    const load = useCallback(() => {
        setFailed(false);
        loadApp()
            .then((app) => setLoaded(() => app.default))
            .catch((error) => {
                console.error('Start-up failed:', error);
                setFailed(true);
            });
    }, []);

    useEffect(load, [load]);
    useEffect(() => {
        if (Loaded || failed) hideLoadingScreen();
    }, [Loaded, failed]);

    if (Loaded) return <Loaded />;
    const ui = UI_STRINGS[readSetting('lang') === 'te' ? 'te' : 'en'];
    return (
        <div className="flex h-screen flex-col items-center justify-center gap-4 p-6 text-center">
            <p role="status">{failed ? ui.loadFailed : ui.loading}</p>
            {failed && (
                <button type="button" onClick={load} className="rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                    {ui.retry}
                </button>
            )}
        </div>
    );
}
