import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import EntityInfoPopup from '@/components/EntityInfoPopup';
import GlossaryTab from '@/components/GlossaryTab';
import SearchModal from '@/components/SearchModal';
import FunFactsTab from '@/components/facts/FunFactsTab';
import FeedbackModal from '@/components/modals/FeedbackModal';
import JupiterLoopModal from '@/components/modals/JupiterLoopModal';
import MoonCycleModal from '@/components/modals/MoonCycleModal';
import SiderealSolarModal from '@/components/modals/SiderealSolarModal';
import LanguageToggle from '@/components/panel/LanguageToggle';
import LimbsTab from '@/components/panel/LimbsTab';
import PanchangaTab from '@/components/panel/PanchangaTab';
import PanelHeader from '@/components/panel/PanelHeader';
import TimeControls from '@/components/panel/TimeControls';
import SceneView from '@/components/scene/SceneView';
import ViewBar from '@/components/scene/ViewBar';
import Tour from '@/components/tour/Tour';
import { UI_STRINGS } from '@/data/uiStrings';
import { SkyLinksContext } from '@/hooks/useSkyLinks';
import useSplitPane from '@/hooks/useSplitPane';
import useTheme from '@/hooks/useTheme';
import useUrlSync from '@/hooks/useUrlSync';
import { eclipseClassLabel, eclipseName } from '@/lib/eclipseLabels';
import { computePanchanga } from '@/lib/panchanga';
import { REAL_TIME_SPEED, isRealTime } from '@/lib/speed';
import { readSetting, writeSetting } from '@/lib/storage';
import { toJD } from '@/lib/time';
import { VIEW_PRESETS, buildUrl, hasDetails, readUrlState } from '@/lib/viewState';

const REPOSITORY_URL = 'https://github.com/g-abhi/panchaangam-viz';
const TOUR_SEEN_KEY = 'tutorial_seen_v2';
const LIVE_TOLERANCE_DAYS = 5 / 1440;
const SMALL_SCREEN_PX = 640;
const LARGE_SCREEN_PX = 1024; // smaller screens open on the sky, with the panel hidden

const DEFAULT_LOCATION = {
    name: 'Hyderabad, Telangana, India',
    cityName: 'Hyderabad',
    stateName: 'Telangana',
    countryName: 'India',
    countryCode: 'IN',
    lat: 17.385,
    lon: 78.4867,
    alt: 0,
    timezone: 'Asia/Kolkata',
};

const nowJD = () => toJD(Date.now());

/** The view that a link asks for; a link to a moment also says where its camera was. */
const linkedView = ({ view, camera }, stamp) => {
    if (camera) return { id: view ?? 'link', ...camera, followTarget: 'EARTH', camera, stamp };
    return view && { id: view, ...VIEW_PRESETS[view], stamp };
};

/** The whole application. Expects the ephemeris to be initialized (see App.jsx). */
export default function Panchanga() {
    const [initial] = useState(() => readUrlState(window.location));

    // Presentation
    const [lang, setLang] = useState(() => initial.lang ?? (readSetting('lang') === 'te' ? 'te' : 'en'));
    const { theme, toggleTheme } = useTheme();
    const ui = UI_STRINGS[lang];
    const [activeTab, setActiveTab] = useState(initial.tab);
    const [term, setTerm] = useState(initial.term); // the glossary entry asked for
    const [readingPlace, setReadingPlace] = useState(null); // { tab, scroll } of the text that linked to the glossary
    const panelRef = useRef(null);
    const scrollToRestore = useRef(null);
    const [article, setArticle] = useState(null); // { id } of the article to scroll to
    const splitPane = useSplitPane();
    const [isPanelOpen, setIsPanelOpen] = useState(() => initial.moment !== null || window.innerWidth >= LARGE_SCREEN_PX);
    const [showTour, setShowTour] = useState(() => initial.tutorial || (!initial.moment && !readSetting(TOUR_SEEN_KEY)));
    const [modal, setModal] = useState(null); // { type: 'search' | 'feedback' | 'moon' | 'day' | 'jupiter', planetId? }

    // Simulation
    const [location, setLocation] = useState(() => initial.moment?.location ?? DEFAULT_LOCATION);
    // An object, so that jumping to the same instant twice still restarts the clock from it.
    const [anchor, setAnchor] = useState(() => ({ jd: initial.moment?.jd ?? nowJD() }));
    const [moment, setMoment] = useState(initial.moment); // from a link; stays in the address until the time or place changes
    const [speed, setSpeed] = useState(REAL_TIME_SPEED);
    const [paused, setPaused] = useState(initial.moment !== null);
    const [data, setData] = useState(() => computePanchanga(anchor.jd, location, lang));

    // Selection in the 3D view
    const [focusTarget, setFocusTarget] = useState(initial.focus);
    const [sky, setSky] = useState(initial.sky); // a star or constellation picked out with it
    const [viewPreset, setViewPreset] = useState(() => linkedView(initial, 1));
    const [detailsTarget, setDetailsTarget] = useState(null);
    const [highlight, setHighlight] = useState(null);
    const stampRef = useRef(1);
    const cameraRef = useRef(null); // () => { position, target }

    useEffect(() => {
        document.documentElement.lang = lang;
        document.title = `${ui.title} · ${ui.subtitle}`;
    }, [lang, ui]);

    const changeLang = (next) => {
        setLang(next);
        writeSetting('lang', next);
    };

    const view = VIEW_PRESETS[viewPreset?.id] ? viewPreset.id : null;
    useUrlSync(
        { focus: focusTarget, sky, view, tab: activeTab, term, tutorial: showTour, lang, moment, camera: viewPreset?.camera ?? null },
        (next) => {
            setFocusTarget(next.focus);
            setSky(next.sky);
            setActiveTab(next.tab);
            setTerm(next.term);
            setReadingPlace(null);
            setShowTour(next.tutorial);
            setLang(next.lang ?? 'en');
            stampRef.current += 1;
            setViewPreset(linkedView(next, stampRef.current));
            setMoment(next.moment);
            if (next.moment) {
                setAnchor({ jd: next.moment.jd });
                setPaused(true);
                if (next.moment.location) setLocation(next.moment.location);
            }
        }
    );

    const goToTime = (jd) => {
        setAnchor({ jd });
        setMoment(null);
        setData(computePanchanga(jd, location, lang)); // now, and not with the next frame, for the next key typed
    };
    const pinTime = (jd) => {
        goToTime(jd);
        setPaused(true);
    };
    const changePaused = (next) => {
        setPaused(next);
        if (!next) setMoment(null);
    };
    const changeLocation = (next) => {
        setLocation(next);
        setMoment(null);
    };

    /** A link to the moment, place and view on the screen. */
    const getLink = () => window.location.origin + buildUrl(window.location, {
        focus: focusTarget, sky, view, tab: activeTab, term, tutorial: false, lang,
        moment: { jd: data.simJD, location }, camera: cameraRef.current?.() ?? null,
    });

    const returnToNow = () => {
        goToTime(nowJD());
        setSpeed(REAL_TIME_SPEED);
        setPaused(false);
    };

    const select = useCallback((target, skyItem = null) => {
        setFocusTarget(target);
        setSky(skyItem);
        setViewPreset(null);
        if (hasDetails(target)) setDetailsTarget(target);
    }, []);

    const define = useCallback((id) => {
        if (activeTab !== 'glossary') setReadingPlace(isPanelOpen ? { tab: activeTab, scroll: panelRef.current.scrollTop } : null);
        setTerm(id);
        setActiveTab('glossary');
        setIsPanelOpen(true);
    }, [activeTab, isPanelOpen]);

    const changeTab = (tab) => {
        setActiveTab(tab);
        setTerm(null);
        setReadingPlace(null);
    };

    const returnToReading = () => {
        scrollToRestore.current = readingPlace.scroll;
        changeTab(readingPlace.tab);
    };
    useLayoutEffect(() => {
        if (scrollToRestore.current !== null && panelRef.current) panelRef.current.scrollTop = scrollToRestore.current;
        scrollToRestore.current = null;
    }, [activeTab]);
    useEffect(() => {
        if (article) document.getElementById(`fact-${article.id}`)?.scrollIntoView();
    }, [article]);

    const skyLinks = useMemo(() => ({ select, define }), [select, define]);

    const showView = (id) => {
        stampRef.current += 1;
        setDetailsTarget(null);
        setFocusTarget(VIEW_PRESETS[id].focus);
        setSky(null);
        setViewPreset({ id, ...VIEW_PRESETS[id], stamp: stampRef.current });
    };

    const zoomTo = (target) => {
        stampRef.current += 1;
        setFocusTarget(target);
        setSky(null);
        setViewPreset({ id: 'zoom', zodiacTarget: target, stamp: stampRef.current });
        // Keep only the matching card, and not on a phone, where it would cover the zoomed area.
        setDetailsTarget((open) => (open === target && window.innerWidth >= SMALL_SCREEN_PX ? open : null));
    };

    const showLimb = (limb) => {
        if (limb === 'tithi') {
            showView('earth-moon');
            return;
        }
        zoomTo({ nakshatra: `NAK_${data.nakIdx}`, moonRasi: `RASI_${Math.floor(data.moon / 30)}`, rasi: `RASI_${data.sunRasiIdx}` }[limb]);
    };

    const goToEclipse = (maxJD) => {
        setPaused(true);
        setSpeed(1 / 1440); // a minute per second, so Play shows the shadow moving
        goToTime(maxJD);
        showView('earth-moon');
    };

    const closeTour = useCallback(() => {
        setShowTour(false);
        writeSetting(TOUR_SEEN_KEY, '1');
    }, []);
    const closeModal = () => setModal(null);
    const closeDetails = useCallback(() => setDetailsTarget(null), []);
    const openDayAnimation = (planetId) => setModal({ type: 'day', planetId });
    const openMoonAnimation = () => setModal({ type: 'moon' });
    const openJupiterAnimation = () => setModal({ type: 'jupiter' });

    const openSearchResult = ({ target, sky: skyItem, term: termId, article: articleId, view, animation }) => {
        if (target) select(target, skyItem);
        else if (termId) define(termId);
        else if (view) showView(view);
        else if (animation) setModal({ type: animation });
        else {
            changeTab('funfacts');
            setIsPanelOpen(true);
            setArticle({ id: articleId });
        }
    };
    const isCovered = showTour || modal !== null;
    useEffect(() => {
        const onKeyDown = (e) => {
            const isShortcut = (e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !e.target.closest?.('input, select, textarea'));
            if (!isShortcut || isCovered) return;
            e.preventDefault();
            setModal({ type: 'search' });
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isCovered]);

    const { eclipse } = data;
    const isShadowFalling = eclipse?.shadowStartJD && data.simJD >= eclipse.shadowStartJD && data.simJD <= eclipse.shadowEndJD;
    const isLive = !paused && isRealTime(speed) && Math.abs(data.simJD - nowJD()) < LIVE_TOLERANCE_DAYS;

    return (
        <SkyLinksContext.Provider value={skyLinks}>
            <div ref={splitPane.containerRef} className="flex h-[100dvh] w-full flex-col-reverse overflow-hidden wide:flex-row">
                {isPanelOpen && (
                    <>
                        <aside aria-label={ui.title} className="flex min-h-0 min-w-0 shrink-0 flex-col bg-background" style={splitPane.panelStyle}>
                            <PanelHeader
                                ui={ui}
                                lang={lang}
                                onLangChange={changeLang}
                                theme={theme}
                                onToggleTheme={toggleTheme}
                                onSearch={() => setModal({ type: 'search' })}
                                onOpenTour={() => setShowTour(true)}
                                onHide={() => setIsPanelOpen(false)}
                                activeTab={activeTab}
                                onTabChange={changeTab}
                            />
                            <div key={activeTab} ref={panelRef} role="tabpanel" className="panel-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4 sm:px-5">
                                {activeTab === 'panchaangam' && (
                                    <div className="space-y-5">
                                        <TimeControls
                                            ui={ui}
                                            lang={lang}
                                            data={data}
                                            jd={data.simJD}
                                            location={location}
                                            onLocationChange={changeLocation}
                                            speed={speed}
                                            onSpeedChange={setSpeed}
                                            paused={paused}
                                            onPausedChange={changePaused}
                                            isLive={isLive}
                                            onReturnToNow={returnToNow}
                                            onPickDate={goToTime}
                                            onPickTime={pinTime}
                                            getLink={getLink}
                                        />
                                        <div className="border-t pt-5">
                                            <PanchangaTab
                                                ui={ui}
                                                lang={lang}
                                                data={data}
                                                highlight={highlight}
                                                onHighlight={setHighlight}
                                                onShow={showLimb}
                                                onSelect={select}
                                                onGoToEclipse={goToEclipse}
                                            />
                                        </div>
                                    </div>
                                )}
                                {activeTab === 'glance' && <LimbsTab ui={ui} lang={lang} data={data} />}
                                {activeTab === 'funfacts' && (
                                    <FunFactsTab onSelect={select} ui={ui} lang={lang} data={data} onOpenDayAnimation={openDayAnimation} onOpenMoonAnimation={openMoonAnimation} onOpenJupiterAnimation={openJupiterAnimation} />
                                )}
                                {activeTab === 'glossary' && <GlossaryTab ui={ui} lang={lang} term={term} onBack={readingPlace && returnToReading} />}
                                <footer className="mt-6 flex flex-wrap gap-x-5 gap-y-1 border-t pt-4 text-[13px]">
                                    <button type="button" onClick={() => setModal({ type: 'feedback' })} className="link">{ui.feedback}</button>
                                    <a href={REPOSITORY_URL} target="_blank" rel="noreferrer" className="link">{ui.sourceCode}</a>
                                </footer>
                            </div>
                        </aside>
                        <div
                            {...splitPane.dividerProps}
                            aria-label={ui.resizeLabel}
                            title={ui.resizeHint}
                            className="tap-area group relative z-50 flex h-2.5 w-full shrink-0 cursor-row-resize touch-none select-none items-center justify-center border-y bg-secondary outline-none focus-visible:bg-primary/40 wide:h-full wide:w-2 wide:cursor-col-resize wide:border-x wide:border-y-0"
                        >
                            <div className={`h-1 w-12 rounded-full wide:h-12 wide:w-0.5 ${splitPane.isDragging ? 'bg-primary' : 'bg-muted-foreground/50 group-hover:bg-primary'}`} />
                        </div>
                    </>
                )}

                {/* On an upright phone the details card covers the lower 46%, so the sky moves above it. */}
                <main className={`relative isolate min-h-0 min-w-0 flex-1 overflow-hidden bg-black ${detailsTarget && !isPanelOpen ? 'phone:mb-[46dvh]' : ''}`}>
                    <div className={`scene absolute inset-0 isolate ${splitPane.isDragging ? 'pointer-events-none' : ''}`}>
                        <SceneView
                            ui={ui}
                            lang={lang}
                            speed={speed}
                            paused={paused}
                            anchor={anchor}
                            location={location}
                            onUpdate={setData}
                            onFocus={select}
                            focusTarget={focusTarget}
                            sky={sky}
                            viewPreset={viewPreset}
                            cameraRef={cameraRef}
                            eclipseType={isShadowFalling ? eclipse.type : null}
                            highlightedLimb={highlight}
                        />
                    </div>

                    <EntityInfoPopup
                        target={detailsTarget}
                        ui={ui}
                        lang={lang}
                        data={data}
                        isPanelOpen={isPanelOpen}
                        onSelect={select}
                        onClose={closeDetails}
                        onZoom={zoomTo}
                        onOpenDayAnimation={openDayAnimation}
                        onOpenMoonAnimation={openMoonAnimation}
                        onOpenJupiterAnimation={openJupiterAnimation}
                    />

                    <div className="scene">
                        {eclipse && (
                            <p className={`pointer-events-none absolute left-1/2 z-[200] w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded border border-eclipse/60 bg-card px-3 py-1.5 text-[13px] font-semibold text-eclipse ${isPanelOpen ? 'top-4' : 'top-16'}`}>
                                {eclipseName(eclipse, ui)} · {eclipseClassLabel(eclipse, ui)}
                            </p>
                        )}
                        <ViewBar ui={ui} activeView={viewPreset?.id} onView={showView} />
                        {!isPanelOpen && (
                            <div className="absolute inset-x-4 top-4 z-40 flex items-center justify-between gap-3">
                                <button type="button" onClick={() => setIsPanelOpen(true)} aria-label={ui.showPanel} className="flex h-9 items-center gap-2 rounded border border-input bg-card px-3 font-display text-sm font-bold hover:bg-accent">
                                    {ui.title}<Eye className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <div className="flex items-center gap-1.5">
                                    <button type="button" className="icon-button" onClick={() => setModal({ type: 'search' })} aria-label={ui.search} title={ui.search}>
                                        <Search className="h-4 w-4" />
                                    </button>
                                    <LanguageToggle lang={lang} onChange={changeLang} />
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {showTour && <Tour ui={ui} lang={lang} onLangChange={changeLang} onClose={closeTour} />}
            {modal?.type === 'search' && <SearchModal ui={ui} lang={lang} onChoose={openSearchResult} onClose={closeModal} />}
            {modal?.type === 'feedback' && <FeedbackModal ui={ui} onClose={closeModal} />}
            {modal?.type === 'day' && <SiderealSolarModal ui={ui} lang={lang} initialPlanetId={modal.planetId} onClose={closeModal} />}
            {modal?.type === 'jupiter' && <JupiterLoopModal ui={ui} lang={lang} onClose={closeModal} />}
            {modal?.type === 'moon' && <MoonCycleModal ui={ui} lang={lang} onClose={closeModal} />}
        </SkyLinksContext.Provider>
    );
}
