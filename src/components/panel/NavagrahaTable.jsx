import { Crown, Shield, Sparkles } from 'lucide-react';
import SkyText from '@/components/SkyText';
import { GRAHA_INFO, GRAHA_TEAMS, NAVAGRAHA_KEYS, formatDegInRasi } from '@/data/astrologyData';
import { grahaName, rashiName } from '@/lib/names';
import HelpTip from './HelpTip';

const TeamIcon = ({ team, ...props }) => (team === 'deva' ? <Sparkles {...props} /> : <Shield {...props} />);

export default function NavagrahaTable({ ui, lang, grahaLongs, onSelect }) {
    return (
        <section>
            <h2 className="section-title">{ui.navagrahas}</h2>
            <table className="data-table mt-2 text-[13px]">
                <thead>
                    <tr>
                        <th><SkyText>{ui.graha}</SkyText></th>
                        <th>
                            <span className="inline-flex items-center gap-1">
                                <SkyText>{ui.currentRasi}</SkyText>
                                <HelpTip label={`${ui.currentRasi}: ${ui.explain}`}>{ui.degreesDesc}</HelpTip>
                            </span>
                        </th>
                        <th>{ui.lordOf}</th>
                    </tr>
                </thead>
                <tbody>
                    {NAVAGRAHA_KEYS.map((key) => {
                        const graha = GRAHA_INFO[key];
                        const longitude = grahaLongs[key];
                        const rasiIdx = Math.floor(longitude / 30);
                        const team = GRAHA_TEAMS[graha.team];
                        return (
                            <tr key={key}>
                                <td>
                                    <span className="flex items-center gap-1.5">
                                        <button type="button" onClick={() => onSelect(key)} className="link">
                                            {grahaName(key, lang)}
                                        </button>
                                        <TeamIcon team={graha.team} aria-label={team.label[lang]} className="h-3 w-3 shrink-0 text-muted-foreground" />
                                        {team.head === key && <Crown aria-label={ui.teamHead} className="h-3 w-3 shrink-0 text-solar" />}
                                    </span>
                                </td>
                                <td>
                                    <button type="button" onClick={() => onSelect(`RASI_${rasiIdx}`)} className="link">
                                        {rashiName(rasiIdx, lang)}
                                    </button>{' '}
                                    <span className="whitespace-nowrap text-xs text-muted-foreground">{formatDegInRasi(longitude)}</span>
                                </td>
                                <td>
                                    {graha.lordOf.length === 0 ? (
                                        <span className="text-muted-foreground">{ui.none}</span>
                                    ) : graha.lordOf.map((idx, i) => (
                                        <span key={idx}>
                                            {i > 0 && ', '}
                                            <button type="button" onClick={() => onSelect(`RASI_${idx}`)} className="link">
                                                {rashiName(idx, lang)}
                                            </button>
                                        </span>
                                    ))}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <p className="field-label mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1"><Sparkles className="h-3 w-3" />{GRAHA_TEAMS.deva.label[lang]}</span>
                <span className="inline-flex items-center gap-1"><Shield className="h-3 w-3" />{GRAHA_TEAMS.asura.label[lang]}</span>
                <span className="inline-flex items-center gap-1"><Crown className="h-3 w-3" />{ui.teamHead}</span>
            </p>
            <p className="field-label mt-1"><SkyText>{ui.navagrahaNote}</SkyText></p>
        </section>
    );
}
