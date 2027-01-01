import { useEffect, useRef, useState } from 'react';

// Computers, and phones held sideways. Keep in step with the `wide` variant in tailwind.config.js.
const SIDE_BY_SIDE = '(min-width: 1024px), (min-width: 560px) and (max-height: 500px) and (orientation: landscape)';
const isSideBySide = () => window.matchMedia(SIDE_BY_SIDE).matches;
const DIVIDER_PX = 8;
const DEFAULT_PANEL_WIDTH_PX = 410;
const DEFAULT_SHEET_HEIGHT_VH = 52;
const MIN_PANEL_WIDTH_PX = 280;
const MIN_CANVAS_WIDTH_PX = 280;
const MIN_SHEET_HEIGHT_VH = 22;
const MAX_SHEET_HEIGHT_VH = 82;

const clampPanelWidth = (widthPx, containerWidth = window.innerWidth) => {
    const maxW = Math.max(MIN_PANEL_WIDTH_PX, containerWidth - MIN_CANVAS_WIDTH_PX - DIVIDER_PX);
    return Math.round(Math.max(MIN_PANEL_WIDTH_PX, Math.min(maxW, widthPx)));
};

const clampSheetHeight = (vh, containerHeight = window.innerHeight) => {
    const safeH = Math.max(containerHeight, 1);
    const minVhFromPx = (160 / safeH) * 100;
    const maxVhFromPx = ((safeH - 160) / safeH) * 100;
    const minVh = Math.max(MIN_SHEET_HEIGHT_VH, minVhFromPx);
    const maxVh = Math.min(MAX_SHEET_HEIGHT_VH, Math.max(minVh, maxVhFromPx));
    return Math.max(minVh, Math.min(maxVh, vh));
};

/**
 * The draggable divider between the panel and the 3D view: side by side on desktop, stacked on
 * smaller screens. Supports pointer, keyboard (arrows, Home, End) and double-click to reset.
 */
export default function useSplitPane() {
    const [isDesktop, setIsDesktop] = useState(() => isSideBySide());
    const splitContainerRef = useRef(null);
    const activeDragCleanupRef = useRef(null);
    const [panelWidthPx, setPanelWidthPx] = useState(() => clampPanelWidth(DEFAULT_PANEL_WIDTH_PX));
    const [sheetHeightVh, setSheetHeightVh] = useState(DEFAULT_SHEET_HEIGHT_VH);
    const [isDraggingPanel, setIsDraggingPanel] = useState(false);

    useEffect(() => {
        const onResize = () => {
            const desktop = isSideBySide();
            setIsDesktop(desktop);
            const rect = splitContainerRef.current?.getBoundingClientRect();
            if (desktop) {
                setPanelWidthPx(prev => clampPanelWidth(prev, rect?.width || window.innerWidth));
            } else {
                setSheetHeightVh(prev => clampSheetHeight(prev, rect?.height || window.innerHeight));
            }
        };
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    useEffect(() => {
        return () => {
            activeDragCleanupRef.current?.();
        };
    }, []);

    const handlePanelResizeStart = (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        activeDragCleanupRef.current?.();

        const dividerEl = e.currentTarget;
        const pointerId = e.pointerId;
        const rect = splitContainerRef.current?.getBoundingClientRect() || {
            left: 0,
            top: 0,
            right: window.innerWidth,
            bottom: window.innerHeight,
            width: window.innerWidth,
            height: window.innerHeight,
        };
        const desktop = isSideBySide();
        const grabOffset = desktop
            ? e.clientX - (rect.left + panelWidthPx)
            : e.clientY - (rect.bottom - (sheetHeightVh / 100) * rect.height);

        const prevCursor = document.body.style.cursor;
        const prevUserSelect = document.body.style.userSelect;
        document.body.style.cursor = desktop ? 'col-resize' : 'row-resize';
        document.body.style.userSelect = 'none';
        setIsDraggingPanel(true);

        try {
            dividerEl.setPointerCapture(pointerId);
        } catch {
            // Pointer capture may fail on synthetic events; window listeners still handle drag.
        }

        let rafId = null;
        let pendingValue = null;

        const flushUpdate = () => {
            rafId = null;
            if (pendingValue === null) return;
            const nextVal = pendingValue;
            pendingValue = null;
            if (desktop) {
                setPanelWidthPx(nextVal);
            } else {
                setSheetHeightVh(nextVal);
            }
        };

        const onPointerMove = (moveEvent) => {
            if (desktop) {
                pendingValue = clampPanelWidth(moveEvent.clientX - rect.left - grabOffset, rect.width);
            } else {
                const nextPanelHeightPx = rect.bottom - (moveEvent.clientY - grabOffset);
                pendingValue = clampSheetHeight((nextPanelHeightPx / Math.max(rect.height, 1)) * 100, rect.height);
            }
            if (rafId === null) {
                rafId = window.requestAnimationFrame(flushUpdate);
            }
        };

        const cleanup = () => {
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            }
            if (pendingValue !== null) {
                if (desktop) {
                    setPanelWidthPx(pendingValue);
                } else {
                    setSheetHeightVh(pendingValue);
                }
                pendingValue = null;
            }
            setIsDraggingPanel(false);
            document.body.style.cursor = prevCursor;
            document.body.style.userSelect = prevUserSelect;
            try {
                if (dividerEl.hasPointerCapture?.(pointerId)) {
                    dividerEl.releasePointerCapture(pointerId);
                }
            } catch {
                // Ignore if already released.
            }
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', cleanup);
            window.removeEventListener('pointercancel', cleanup);
            window.removeEventListener('blur', cleanup);
            if (activeDragCleanupRef.current === cleanup) {
                activeDragCleanupRef.current = null;
            }
        };

        activeDragCleanupRef.current = cleanup;
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', cleanup);
        window.addEventListener('pointercancel', cleanup);
        window.addEventListener('blur', cleanup);
    };

    const handlePanelResizeReset = () => {
        const rect = splitContainerRef.current?.getBoundingClientRect();
        if (isSideBySide()) {
            setPanelWidthPx(clampPanelWidth(DEFAULT_PANEL_WIDTH_PX, rect?.width || window.innerWidth));
        } else {
            setSheetHeightVh(clampSheetHeight(DEFAULT_SHEET_HEIGHT_VH, rect?.height || window.innerHeight));
        }
    };

    const handlePanelResizeKeyDown = (e) => {
        const step = e.shiftKey ? (isDesktop ? 64 : 8) : (isDesktop ? 24 : 3);
        const rect = splitContainerRef.current?.getBoundingClientRect();
        if (isDesktop) {
            const containerW = rect?.width || window.innerWidth;
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setPanelWidthPx(prev => clampPanelWidth(prev - step, containerW));
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setPanelWidthPx(prev => clampPanelWidth(prev + step, containerW));
            } else if (e.key === 'Home') {
                e.preventDefault();
                setPanelWidthPx(MIN_PANEL_WIDTH_PX);
            } else if (e.key === 'End') {
                e.preventDefault();
                setPanelWidthPx(clampPanelWidth(containerW, containerW));
            }
        } else {
            const containerH = rect?.height || window.innerHeight;
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSheetHeightVh(prev => clampSheetHeight(prev + step, containerH));
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSheetHeightVh(prev => clampSheetHeight(prev - step, containerH));
            } else if (e.key === 'Home') {
                e.preventDefault();
                setSheetHeightVh(clampSheetHeight(0, containerH));
            } else if (e.key === 'End') {
                e.preventDefault();
                setSheetHeightVh(clampSheetHeight(100, containerH));
            }
        }
    };

    const containerWidth = splitContainerRef.current?.clientWidth || window.innerWidth;

    return {
        containerRef: splitContainerRef,
        isDesktop,
        isDragging: isDraggingPanel,
        panelStyle: isDesktop ? { width: `${panelWidthPx}px` } : { height: `${sheetHeightVh}dvh` },
        dividerProps: {
            onPointerDown: handlePanelResizeStart,
            onDoubleClick: handlePanelResizeReset,
            onKeyDown: handlePanelResizeKeyDown,
            tabIndex: 0,
            role: 'separator',
            'aria-orientation': isDesktop ? 'vertical' : 'horizontal',
            'aria-valuemin': isDesktop ? MIN_PANEL_WIDTH_PX : MIN_SHEET_HEIGHT_VH,
            'aria-valuemax': isDesktop
                ? Math.max(MIN_PANEL_WIDTH_PX, containerWidth - MIN_CANVAS_WIDTH_PX - DIVIDER_PX)
                : MAX_SHEET_HEIGHT_VH,
            'aria-valuenow': Math.round(isDesktop ? panelWidthPx : sheetHeightVh),
        },
    };
}
