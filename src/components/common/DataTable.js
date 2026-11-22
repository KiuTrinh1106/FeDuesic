import EmptyState from './EmptyState';

export default function DataTable({ columns = [], rows = [], rowKey = 'id', emptyTitle }) {
  if (!rows.length) return <EmptyState title={emptyTitle} />;
  return <div style={{ overflowX: 'auto' }}><table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff' }}><thead><tr>{columns.map((column) => <th key={column.key} style={{ textAlign: 'left', padding: 12, borderBottom: '1px solid #e3e9f0' }}>{column.label}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={row[rowKey] ?? index}>{columns.map((column) => <td key={column.key} style={{ padding: 12, borderBottom: '1px solid #edf0f4' }}>{column.render ? column.render(row) : row[column.key]}</td>)}</tr>)}</tbody></table></div>;
}
