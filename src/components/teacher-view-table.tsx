import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
// import { useReducer } from 'react';
import {
 Column,
 Table,
 ColumnDef,
 useReactTable,
 getCoreRowModel,
 getFilteredRowModel,
 getPaginationRowModel,
 flexRender,
 RowData,
} from '@tanstack/react-table';
import { TableRow } from '../types/table-row';

declare module '@tanstack/react-table' {
 interface TableMeta<TData extends RowData> {
    updateData: (rowIndex: number, columnId: string, value: unknown) => void;
 }
}

const defaultColumn: Partial<ColumnDef<TableRow>> = {
 cell: ({ getValue, row: { index }, column: { id }, table }) => {
    const initialValue = getValue() as string; 
    const [value, setValue] = useState(initialValue);
    const onBlur = () => {
      table.options.meta?.updateData(index, id, value);
    };
    useEffect(() => {
      setValue(initialValue);
    }, [initialValue]);

    return (
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        onBlur={onBlur}
      />
    );
 },
};

function useSkipper() {
 const shouldSkipRef = useRef(true);
 const shouldSkip = shouldSkipRef.current;

 const skip = useCallback(() => {
    shouldSkipRef.current = false;
 }, []);

 useEffect(() => {
    shouldSkipRef.current = true;
 });

 return [shouldSkip, skip] as const;
}

export default function TeacherTable({
    tableData,
  }: {
    tableData: TableRow[];
  }) {
//  const rerender = useReducer(() => ({}), {})[1];

 const columns = useMemo<ColumnDef<TableRow>[]>(
    () => [
      {
        header: 'Email',
        accessor: 'email',
      },
      {
        header: 'VPN ID',
        accessor: 'vpnid',
      },
      {
        header: 'Certificate Authority',
        accessor: 'certificateAuthority',
      },
      {
        header: 'Certificate',
        accessor: 'certificate',
      },
      {
        header: 'Description',
        accessor: 'description',
      },
      {
        header: 'Data Ciphers',
        accessor: 'dataCiphers',
      },
      {
        header: 'TLS',
        accessor: 'tlsStaticKey',
      },
      {
        header: 'Data Ciphers Fallback',
        accessor: 'dataCiphersFallback',
      },
      {
        header: 'Digest',
        accessor: 'digest',
      },
      {
        header: 'Dev Mode',
        accessor: 'devMode',
      },
      {
        header: 'Protocol',
        accessor: 'protocol',
      },
      {
        header: 'Local Port',
        accessor: 'localPort',
      },
      {
        header: 'Type',
        accessor: 'type',
      },
      {
        header: 'Private Key',
        accessor: 'privateKey',
      },
    ],
    []
 );

 const [data, setData] = useState<TableRow[]>([]);
 const [autoResetPageIndex, skipAutoResetPageIndex] = useSkipper();

 useEffect(() => {
    setData(tableData);
 }, [tableData])

 const table = useReactTable({
    data,
    columns,
    defaultColumn,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    autoResetPageIndex,
    meta: {
      updateData: (rowIndex, columnId, value) => {
        skipAutoResetPageIndex();
        setData(old =>
          old.map((row, index) => {
            if (index === rowIndex) {
              return {
                ...old[rowIndex],
                [columnId]: value,
              };
            }
            return row;
          })
        );
      },
    },
    debugTable: true,
 });

  return (
    <div className="p-2">
      <div className="h-2" />
      <table>
        <thead>
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map(header => {
                return (
                  <th key={header.id} colSpan={header.colSpan}>
                    {header.isPlaceholder ? null : (
                      <div>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                        {header.column.getCanFilter() ? (
                          <div>
                            <Filter column={header.column} table={table} />
                          </div>
                        ) : null}
                      </div>
                    )}
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map(row => {
            return (
              <tr key={row.id}>
                {row.getVisibleCells().map(cell => {
                  switch(cell.column.columnDef.header) {
                    case 'Email':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[18rem] hover:text-wrap'>
                          {row.original.email}
                        </td>
                      );
                    case 'VPN ID':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.vpnid}
                        </td>
                      );
                    case 'Certificate Authority':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.certificateAuthority}
                        </td>
                      );
                    case 'Certificate':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.certificate}
                        </td>
                      );
                    case 'Description':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[9rem] hover:text-wrap'>
                          {row.original.description}
                        </td>
                      );
                    case 'Data Ciphers':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.dataCiphers}
                        </td>
                      );
                    case 'TLS':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.tlsStaticKey}
                        </td>
                      );
                    case 'Data Ciphers Fallback':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.dataCiphersFallback}
                        </td>
                      );
                    case 'Digest':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.digest}
                        </td>
                      );
                    case 'Dev Mode':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.devMode}
                        </td>
                      );
                    case 'Protocol':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.protocol}
                        </td>
                      );
                    case 'Local Port':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.localPort}
                        </td>
                      );
                    case 'Type':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.type}
                        </td>
                      );
                    case 'Private Key':
                      return (
                        <td key={cell.id} className='text-black px-4 py-2 whitespace-nowrap border truncate max-w-[6rem] hover:text-wrap'>
                          {row.original.privateKey}
                        </td>
                      );
                  }
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="h-2" />
      <div className="flex items-center gap-2">
        <button
          className="border rounded p-1"
          onClick={() => table.setPageIndex(0)}
          disabled={!table.getCanPreviousPage()}
        >
          {'<<'}
        </button>
        <button
          className="border rounded p-1"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          {'<'}
        </button>
        <button
          className="border rounded p-1"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          {'>'}
        </button>
        <button
          className="border rounded p-1"
          onClick={() => table.setPageIndex(table.getPageCount() - 1)}
          disabled={!table.getCanNextPage()}
        >
          {'>>'}
        </button>
        <span className="flex items-center gap-1">
          <div>Page</div>
          <strong>
            {table.getState().pagination.pageIndex + 1} of{' '}
            {table.getPageCount()}
          </strong>
        </span>
        <span className="flex items-center gap-1">
          | Go to page:
          <input
            type="number"
            defaultValue={table.getState().pagination.pageIndex + 1}
            onChange={e => {
              const page = e.target.value ? Number(e.target.value) - 1 : 0
              table.setPageIndex(page)
            }}
            className="border p-1 rounded w-16"
          />
        </span>
        <select
          value={table.getState().pagination.pageSize}
          onChange={e => {
            table.setPageSize(Number(e.target.value))
          }}
        >
          {[10, 20, 30, 40, 50].map(pageSize => (
            <option key={pageSize} value={pageSize}>
              Show {pageSize}
            </option>
          ))}
        </select>
      </div>
      <div>{table.getRowModel().rows.length} Rows</div>
      {/* <div>
        <button onClick={() => rerender()}>Force Rerender</button>
      </div> */}
    </div>
  )
}

function Filter({
  column,
  table,
}: {
  column: Column<any, any>
  table: Table<any>
}) {
  const firstValue = table
    .getPreFilteredRowModel()
    .flatRows[0]?.getValue(column.id)

  const columnFilterValue = column.getFilterValue()

  return typeof firstValue === 'number' ? (
    <div className="flex space-x-2">
      <input
        type="number"
        value={(columnFilterValue as [number, number])?.[0] ?? ''}
        onChange={e =>
          column.setFilterValue((old: [number, number]) => [
            e.target.value,
            old?.[1],
          ])
        }
        placeholder={`Min`}
        className="w-24 border shadow rounded"
      />
      <input
        type="number"
        value={(columnFilterValue as [number, number])?.[1] ?? ''}
        onChange={e =>
          column.setFilterValue((old: [number, number]) => [
            old?.[0],
            e.target.value,
          ])
        }
        placeholder={`Max`}
        className="w-24 border shadow rounded"
      />
    </div>
  ) : (
    <input
      type="text"
      value={(columnFilterValue ?? '') as string}
      onChange={e => column.setFilterValue(e.target.value)}
      placeholder={`Search...`}
      className="w-36 border shadow rounded"
    />
  )
}
