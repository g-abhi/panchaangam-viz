import SkyText from '@/components/SkyText';
import HelpTip from './HelpTip';

const Until = ({ time, ui }) => <div className="field-label mt-0.5 tabular-nums">{ui.untilPre} {time}{ui.untilPost}</div>;

/**
 * One calendar value. When `onShow` is given, the value is a button that points to it in the
 * 3D view, and hovering highlights the matching part of the scene.
 * `linkTitle` replaces the button's tooltip, and `suffix` is the end of the value, left out of the link.
 * `pada` is the quarter of the value that the Moon is in, with its own end, `padaUntil`.
 */
export default function Field({ label, value, until, help, ui, pada, padaUntil, suffix = '', linkTitle = ui.showInSky, isActive = false, onHover, onLeave, onShow }) {
    return (
        <div
            onMouseEnter={onHover}
            onMouseLeave={onLeave}
            className={`-m-1.5 min-w-0 rounded p-1.5 transition-colors ${isActive ? 'bg-accent' : ''}`}
        >
            <div className="flex items-center gap-1.5">
                <span className="field-label"><SkyText>{label}</SkyText></span>
                {help && <HelpTip label={`${label}: ${ui.explain}`}>{help}</HelpTip>}
            </div>
            {onShow ? (
                <div className="text-[15px] font-semibold leading-snug">
                    <button type="button" onClick={onShow} title={linkTitle} aria-label={suffix ? `${value}${suffix}: ${linkTitle}` : undefined} className="link">
                        {value}
                    </button>
                    {suffix}
                </div>
            ) : (
                <div className="text-[15px] font-semibold leading-snug">{value}</div>
            )}
            {until && <Until time={until} ui={ui} />}
            {pada && (
                <div className="mt-2">
                    <div className="flex items-center gap-2">
                        <div className="flex max-w-[88px] flex-1 gap-1" aria-hidden="true">
                            {[1, 2, 3, 4].map((p) => (
                                <div key={p} className={`h-1 flex-1 rounded-full ${p === pada ? 'bg-primary' : 'bg-secondary'}`} />
                            ))}
                        </div>
                        <span className="field-label tabular-nums"><SkyText>{`${ui.pada} ${pada}`}</SkyText></span>
                    </div>
                    <Until time={padaUntil} ui={ui} />
                </div>
            )}
        </div>
    );
}
