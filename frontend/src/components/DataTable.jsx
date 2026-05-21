export default function DataTable({ columns, rows, emptyText = 'Нет данных.' }) {
  if (!rows?.length) {
    return <div className="empty-block">{emptyText}</div>;
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id ?? `${index}-${row[columns[0].key]}`}>
              {columns.map((column) => (
                <td key={column.key}>
                  {typeof column.render === 'function' ? column.render(row) : row[column.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
