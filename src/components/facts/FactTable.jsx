import { Fragment } from 'react';

const text = (value, lang) => (typeof value === 'string' ? value : value[lang]);

/** `rowNotes` are optional lines under each row, across its full width. */
export default function FactTable({ columns, rows, rowNotes = [], highlightRow = -1, lang }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs leading-snug">
                <thead>
                    <tr className="border-b">
                        {columns.map((column, i) => (
                            <th key={i} className="py-1.5 pr-3 align-bottom font-semibold">{text(column, lang)}</th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y text-muted-foreground">
                    {rows.map((row, r) => (
                        <Fragment key={r}>
                            <tr className={r === highlightRow ? 'bg-accent text-foreground' : ''}>
                                {row.map((value, c) => (
                                    <td key={c} className={`py-1.5 pr-3 align-top tabular-nums ${c === 0 ? 'whitespace-pre-line font-semibold text-foreground' : ''}`}>
                                        {text(value, lang)}
                                    </td>
                                ))}
                            </tr>
                            {rowNotes[r] && (
                                <tr className="!border-t-0">
                                    <td colSpan={row.length} className="pb-2 pr-3">{text(rowNotes[r], lang)}</td>
                                </tr>
                            )}
                        </Fragment>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
