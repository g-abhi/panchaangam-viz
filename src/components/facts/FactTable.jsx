import { Fragment } from 'react';
import SkyText from '@/components/SkyText';

const Cell = ({ value, lang }) => <SkyText home={value.home}>{typeof value === 'string' ? value : value[lang]}</SkyText>;

/** `rowNotes` are optional lines under each row, across its full width. */
export default function FactTable({ columns, rows, rowNotes = [], highlightRow = -1, lang }) {
    return (
        <div className="overflow-x-auto">
            <table className="data-table text-xs">
                <thead>
                    <tr>{columns.map((column, i) => <th key={i}><Cell value={column} lang={lang} /></th>)}</tr>
                </thead>
                <tbody>
                    {rows.map((row, r) => (
                        <Fragment key={r}>
                            <tr className={r === highlightRow ? 'bg-accent' : ''}>
                                {row.map((value, c) => (
                                    <td key={c} className={c === 0 ? 'whitespace-pre-line' : ''}><Cell value={value} lang={lang} /></td>
                                ))}
                            </tr>
                            {rowNotes[r] && (
                                <tr className="table-note">
                                    <td colSpan={row.length}><Cell value={rowNotes[r]} lang={lang} /></td>
                                </tr>
                            )}
                        </Fragment>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
