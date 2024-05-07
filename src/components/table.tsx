export default function Table({
  data,
  columns,
}: {
  data: any[]; // fix types
  columns: any[]; // fix types
}) {
  return (
    <div className="w-full overflow-auto p-4">
      <table className="min-w-full divide-y divide-gray-200 table-auto border-collapse">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row) => (
            <tr key={row.vpnid}>
              {columns.map((column) => (
                <td
                  key={column.id}
                  className="px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap"
                >
                  {row[column.id]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
