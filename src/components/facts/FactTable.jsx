const text = (value, lang) => (typeof value === 'string' ? value : value[lang]);

export default function FactTable({ columns, rows, highlightRow = -1, lang }) {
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
                        <tr key={r} className={r === highlightRow ? 'bg-accent text-foreground' : ''}>
                            {row.map((value, c) => (
                                <td key={c} className={`py-1.5 pr-3 align-top tabular-nums ${c === 0 ? 'font-semibold text-foreground' : ''}`}>
                                    {text(value, lang)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
