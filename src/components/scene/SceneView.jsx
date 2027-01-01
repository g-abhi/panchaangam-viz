import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { VIEW_PRESETS } from '../../lib/viewState.js';
import CameraFollower from './CameraFollower.jsx';
import ResponsiveCameraRig from './ResponsiveCameraRig.jsx';
import SolarSystem from './SolarSystem.jsx';
import { resetBodyTextures } from './textures.js';

const CONTEXT_RESTORE_TIMEOUT_MS = 1500;

const Notice = ({ message, action, onAction }) => (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/80 p-6 text-center text-sm">
        <p role="alert" className="max-w-sm">{message}</p>
        <button type="button" onClick={onAction} className="rounded border border-input bg-card px-3 py-1.5 font-semibold hover:bg-accent">
            {action}
        </button>
    </div>
);

/** Keeps the panel usable when WebGL is unavailable. */
class SceneErrorBoundary extends Component {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    retry = () => {
        resetBodyTextures();
        this.setState({ failed: false });
    };

    render() {
        if (!this.state.failed) return this.props.children;
        const { ui } = this.props;
        return <Notice message={ui.sceneFailed} action={ui.retry} onAction={this.retry} />;
    }
}

/** Rendered beside the model inside Suspense, so it mounts once the model can be drawn. */
const ReportReady = ({ onReady }) => {
    useEffect(onReady, [onReady]);
    return null;
};

/** The 3D canvas: stars, model, camera, and recovery from a lost graphics context. */
export default function SceneView({ ui, focusTarget, sky, viewPreset, cameraRef, ...sceneProps }) {
    const [canvasKey, setCanvasKey] = useState(0);
    const [ready, setReady] = useState(false);
    const [contextLost, setContextLost] = useState(false);
    const restoreTimerRef = useRef(null);
    const targetsRef = useRef({});

    const remount = useCallback(() => {
        clearTimeout(restoreTimerRef.current);
        setContextLost(false);
        setCanvasKey((key) => key + 1);
    }, []);
    const handleReady = useCallback(() => setReady(true), []);
    useEffect(() => () => clearTimeout(restoreTimerRef.current), []);

    const handleCreated = ({ gl }) => {
        // The listeners go away with the canvas element when it is remounted.
        gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            if (!gl.domElement.isConnected) return; // expected while unmounting
            setContextLost(true);
            clearTimeout(restoreTimerRef.current);
            restoreTimerRef.current = setTimeout(remount, CONTEXT_RESTORE_TIMEOUT_MS);
        });
        gl.domElement.addEventListener('webglcontextrestored', () => {
            clearTimeout(restoreTimerRef.current);
            setContextLost(false);
        });
    };

    return (
        <SceneErrorBoundary ui={ui}>
            <Canvas
                key={canvasKey}
                camera={{ position: VIEW_PRESETS.solar.position, fov: 45, far: 20000 }}
                dpr={[1, 2]}
                gl={{ antialias: true }}
                resize={{ scroll: true, debounce: 50 }}
                onCreated={handleCreated}
            >
                <Suspense fallback={null}>
                    <SolarSystem targetsRef={targetsRef} focusTarget={focusTarget} sky={sky} {...sceneProps} />
                    <ReportReady onReady={handleReady} />
                </Suspense>
                <ResponsiveCameraRig />
                <CameraFollower target={focusTarget} sky={sky} targetsRef={targetsRef} viewPreset={viewPreset} cameraRef={cameraRef} />
                <OrbitControls makeDefault enableDamping dampingFactor={0.07} screenSpacePanning={false} rotateSpeed={0.75} panSpeed={0.85} />
            </Canvas>
            {!ready && (
                <p role="status" className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                    {ui.loadingSky}
                </p>
            )}
            {contextLost && <Notice message={ui.restoring} action={ui.retry} onAction={remount} />}
        </SceneErrorBoundary>
    );
}
