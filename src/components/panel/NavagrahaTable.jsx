import { Crown, Shield, Sparkles } from 'lucide-react';
import { GRAHA_INFO, GRAHA_TEAMS, NAVAGRAHA_KEYS, formatDegInRasi } from '@/data/astrologyData';
import { RASIS } from '@/data/calendarNames';
import HelpTip from './HelpTip';

const TeamIcon = ({ team, ...props }) => (team === 'deva' ? <Sparkles {...props} /> : <Shield {...props} />);

export default function NavagrahaTable({ ui, lang, grahaLongs, onSelect }) {
    return (
        <section>
            <h2 className="section-title">{ui.navagrahas}</h2>
            <table className="mt-2 w-full border-collapse text-left text-[13px] leading-snug">
                <thead>
                    <tr className="border-b">
                        <th className="field-label py-1.5 pr-2 font-normal">{ui.graha}</th>
                        <th className="field-label py-1.5 pr-2 font-normal">
                            <span className="inline-flex items-center gap-1">
                                {ui.currentRasi}
                                <HelpTip label={`${ui.currentRasi}: ${ui.explain}`}>{ui.degreesDesc}</HelpTip>
                            </span>
                        </th>
                        <th className="field-label py-1.5 font-normal">{ui.lordOf}</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {NAVAGRAHA_KEYS.map((key) => {
                        const graha = GRAHA_INFO[key];
                        const longitude = grahaLongs[key];
                        const rasiIdx = Math.floor(longitude / 30);
                        const team = GRAHA_TEAMS[graha.team];
                        return (
                            <tr key={key}>
                                <td className="py-1.5 pr-2 align-top">
                                    <span className="flex items-center gap-1.5">
                                        <button type="button" onClick={() => onSelect(key)} className="link font-semibold">
                                            {graha.name[lang]}
                                        </button>
                                        <TeamIcon team={graha.team} aria-label={team.label[lang]} className="h-3 w-3 shrink-0 text-muted-foreground" />
                                        {team.head === key && <Crown aria-label={ui.teamHead} className="h-3 w-3 shrink-0 text-solar" />}
                                    </span>
                                </td>
                                <td className="py-1.5 pr-2 align-top tabular-nums">
                                    <button type="button" onClick={() => onSelect(`RASI_${rasiIdx}`)} className="link">
                                        {RASIS[lang][rasiIdx]}
                                    </button>{' '}
                                    <span className="whitespace-nowrap text-xs text-muted-foreground">{formatDegInRasi(longitude)}</span>
                                </td>
                                <td className="py-1.5 align-top">
                                    {graha.lordOf.length === 0 ? (
                                        <span className="text-muted-foreground">{ui.none}</span>
                                    ) : graha.lordOf.map((idx, i) => (
                                        <span key={idx}>
                                            {i > 0 && ', '}
                                            <button type="button" onClick={() => onSelect(`RASI_${idx}`)} className="link">
                                                {RASIS[lang][idx]}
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
            <p className="field-label mt-1">{ui.navagrahaNote}</p>
        </section>
    );
}
