import { useState, useEffect, useRef, useCallback, useMemo, ChangeEvent } from 'react';
import RunScriptsButton from "./run-scripts-button";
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
import { ToastContainer, toast } from 'react-toastify';
import "react-toastify/dist/ReactToastify.css";
import { TableRow } from '../types/table-row';
import { updateUser, getAll, exportCSV, importCSV, deleteStudent, getVpnIds, addStudent, getStudent } from '../services/user-service';
import { LoaderCircle } from "lucide-react";
import { VpnId } from '../types/vpnid';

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

function timeout(delay: number) {
  return new Promise(res => setTimeout(res, delay));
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
  const [vpnIds, setVpnIds] = useState<VpnId[]>([]);
  const [autoResetPageIndex, skipAutoResetPageIndex] = useSkipper();
  const [updatedRows, setUpdatedRows] = useState<{ row: number, updating: boolean }>({ row: 0, updating: false });
  const [newEmail, setNewEmail] = useState("");
  const [newVpnId, setNewVpnId] = useState("");
  const [fileUrl, setFileUrl] = useState<string | undefined>(undefined);
  const [updateExisting, setUpdateExisting] = useState(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [addStudentEmail, setAddStudentEmail] = useState("");
  const [addStudentVpn, setAddStudentVpn] = useState("");
  const [selectDisabled, setSelectDisabled] = useState<boolean>(true);
  const [selectFirst, setSelectFirst] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string[]>(['""', 'vpnid', "ASC"]);
  const [expanded, setExpanded] = useState<{row: number, expanded: boolean}>({row: 0, expanded: false});
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileClick = (update: boolean) => {
    setUpdateExisting(update);
    if (fileRef.current) {
      fileRef.current.click();
    }
  }

  const fileInput = async (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files !== null) {
      setIsLoading(true);
      const response = await importCSV(event.target.files[0], updateExisting);
      if (response.status === 200) {
        await timeout(2000)
        const res = await getAll(searchQuery[0], searchQuery[1], searchQuery[2]);
        setData(res);
        getCsv();
        setUpdateExisting(true);
        setIsLoading(false);
        await timeout(1000);
        toast.success("Success updating table!");
      }
      else {
        setIsLoading(false);
        await timeout(1000);
        toast.error("Error updating table");
      }
      
    }
  }

  function updateStudent(oldData: { email: string, vpnid: string }, studentData: { email: string; vpnid: string; }) {
    const updateStudent = async () => {
      const index = data.findIndex(user => user.email === oldData.email && user.vpnid === oldData.vpnid)
      if (index === -1) return;
      const updatedData = [...data];
      updatedData[index] = {
        ...updatedData[index],
        email: studentData.email,
        vpnid: studentData.vpnid,
      }
      setData(updatedData);
    };

    updateStudent();
  }

  function getCsv() {
    const getCSV = async () => {
      try {
        const fileUrl = await exportCSV();
        if (fileUrl) setFileUrl(fileUrl);
      } catch (error) {
        toast.error("Error creating export file")
        console.error(error);
      }
    };

    getCSV();
  }

  function getVpnids() {
    const getVpnIDs = async () => {
      try {
        const vpnIds = await getVpnIds();
        setVpnIds(vpnIds);
      } catch (error) {
        toast.error("Error fetching VPN IDs")
        console.error(error);
      }
    };

    getVpnIDs();
  }

  useEffect(() => {
    setIsLoading(true);
    setSearchQuery(['""', 'vpnid', "ASC"])
    timeout(2000);
    setData(tableData);
    getCsv();
    getVpnids();
    setIsLoading(false);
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
    debugTable: false,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoaderCircle className="animate-spin rounded-full h-32 w-32 text-primary-purple" />
      </div>
    );
  }

  return (
    <div className='flex flex-col items-center'>
      {/* search bar + import export*/}
      <div className='p-2 mt-2'>
        <div className='xl:flex justify-between'>
          <div className="flex space-x-2 max-xl:justify-center">
            <input
            type='text'
            placeholder='Search for a student...'
            value={searchQuery[0] === '""' ? '' : searchQuery[0]}
            className='border-primary-purple border-2 focus:border-primary-purple focus:ring-2 focus:ring-primary-purple focus:outline-none rounded-md p-1 overflow-auto w-72 max-w-[18rem] mr-1'
            onChange={async (e) => {
              setSearchQuery([e.target.value.length === 0 ? '""' : e.target.value, searchQuery[1], searchQuery[2]])
              if (e.target.value.length === 0) {
                const res = await getAll('""', searchQuery[1], searchQuery[2])
                setData(res)
              }
              else {
                const res = await getAll(e.target.value, searchQuery[1], searchQuery[2])
                setData(res)
              }
            }}
            >
            </input>
            <p className='text-nowrap py-2'>Filter by:</p>
            <select
            className='w-fit ml-2 border-primary-purple border-2 focus:border-primary-purple focus:ring-2 focus:ring-primary-purple focus:outline-none rounded-md p-1'
            onChange={async (e) => { 
              const filter = e.target.value.split(',');
              setSearchQuery([searchQuery[0], filter[0], filter[1]])
              const res = await getAll(searchQuery[0], filter[0], filter[1])
              setData(res)
            }}
            >
              <option value={"vpnid,ASC"} selected={selectFirst}>VPN ID - Ascending</option>
              <option value={"vpnid,DESC"}>VPN ID - Descending</option>
              <option value={"email,ASC"}>Email - Ascending</option>
              <option value={"email,DESC"}>Email - Descending</option>
            </select>
            <button
            onClick={async () => { 
              setSelectFirst(true);
              setSearchQuery(['""', 'vpnid', 'ASC'])
              const res = await getAll('""', 'vpnid', 'ASC')
              setData(res)
            }}
            className="text-white bg-primary-purple hover:bg-primary-purple-dark px-3 py-1.5 rounded-md hover:cursor-pointer text-nowrap ml-2">
              Clear filters
            </button>
          </div>
          <div className="flex space-x-2 max-xl:mt-2 max-xl:justify-center">
            <input
              type='file'
              accept='.csv'
              ref={fileRef}
              className='hidden'
              onChange={(event) => {
                fileInput(event);
                event.target.value = "";
              }}
            >
            </input>
            <button
              type='button'
              onClick={() => handleFileClick(true)}
              className="text-white bg-primary-purple hover:bg-primary-purple-dark px-3 py-1.5 rounded-md hover:cursor-pointer text-nowrap ml-2"
              >
              Update rows
            </button>
            <button
              type='button'
              onClick={() => handleFileClick(false)}
              className="text-white bg-primary-purple hover:bg-primary-purple-dark px-3 py-1.5 rounded-md hover:cursor-pointer text-nowrap ml-2"
              >
              Overwrite rows
            </button>
            {fileUrl && (
              <a
                href={fileUrl}
                download="users_export.csv"
                className="text-white bg-primary-purple hover:bg-primary-purple-dark px-3 py-1.5 rounded-md hover:cursor-pointer text-nowrap ml-2"
              >
                Export CSV file
              </a>
            )}
            <RunScriptsButton />
          </div>
        </div>
      </div>
      {/* table */}
      <div className='p-2 mt-4'>
      {data.length > 0 ? (
        <table>
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                <th></th>
                {headerGroup.headers.map(header => {
                  return (
                    <th key={header.id} colSpan={header.colSpan}
                    className={header.id === 'Certificate Authority' || header.id === 'Certificate' || header.id === 'TLS' || header.id === 'Private Key' || header.id === 'Data Ciphers' ? 'max-2xl:hidden' : header.id === 'Email' || header.id === 'VPN ID' ? '' : header.id === 'Data Ciphers Fallback' ? 'max-[1700px]:hidden' : 'max-xl:hidden'}
                    >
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
                  <td className='text-black px-2 py-1 whitespace-nowrap border truncate max-w-[18rem] hover:cursor-pointer'
                  onClick={() => {
                    if (Number(row.id) === expanded.row) {
                      setExpanded({ row: Number(row.id), expanded: !expanded.expanded });
                    }
                    else {
                      setExpanded({ row: Number(row.id), expanded: true });
                    }
                  }}
                  >
                    {expanded.expanded && expanded.row === Number(row.id) ? "v" : ">"}
                  </td>
                  {row.getVisibleCells().map(cell => {
                    switch (cell.column.columnDef.header) {
                      case 'Email':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[18rem] ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {
                              updatedRows.row === Number(row.id) && updatedRows.updating ?
                                (<>
                                  <input
                                    type='text'
                                    value={newEmail}
                                    placeholder={row.original.email}
                                    className='w-64 focus:border-primary-purple focus:ring-2 focus:ring-primary-purple focus:outline-none rounded-md p-0.5'
                                    onChange={e => setNewEmail(e.target.value)}
                                  >
                                  </input>
                                </>) : (<>{row.original.email}</>)
                            }
                          </td>
                        );
                      case 'VPN ID':
                        return (
                          <td key={cell.id} className='text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] '>
                            {
                              updatedRows.row === Number(row.id) && updatedRows.updating ?
                                (<>
                                  <select
                                    value={newVpnId === "" ? row.original.vpnid : newVpnId}
                                    className='w-12 focus:border-primary-purple focus:ring-2 focus:ring-primary-purple focus:outline-none rounded-md p-0.5'
                                    onChange={e => setNewVpnId(e.target.value)}
                                  >
                                    {vpnIds.map((vpnid) => (
                                      <option value={vpnid.id}>{vpnid.id}</option>
                                    ))}
                                  </select>
                                </>) : (<>{row.original.vpnid}</>)
                            }
                          </td>
                        );
                      case 'Certificate Authority':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-2xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.certificateAuthority}
                          </td>
                        );
                      case 'Certificate':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-2xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.certificate}
                          </td>
                        );
                      case 'Description':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[9rem] max-xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.description}
                          </td>
                        );
                      case 'Data Ciphers':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-2xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.dataCiphers}
                          </td>
                        );
                      case 'TLS':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-2xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.tlsStaticKey}
                          </td>
                        );
                      case 'Data Ciphers Fallback':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-[1700px]:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.dataCiphersFallback}
                          </td>
                        );
                      case 'Digest':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.digest}
                          </td>
                        );
                      case 'Dev Mode':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.devMode}
                          </td>
                        );
                      case 'Protocol':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.protocol}
                          </td>
                        );
                      case 'Local Port':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.localPort}
                          </td>
                        );
                      case 'Type':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.type}
                          </td>
                        );
                      case 'Private Key':
                        return (
                          <td key={cell.id} className={`text-black px-2 py-1 whitespace-nowrap border truncate max-w-[6rem] max-2xl:hidden ${expanded.row === Number(row.id) && expanded.expanded ? 'text-wrap' : ''}`}>
                            {row.original.privateKey}
                          </td>
                        );
                    }
                  })}
                  <td>
                    <button
                      className='bg-primary-purple hover:bg-primary-purple-dark text-white rounded-md px-4 py-2 ml-1'
                      onClick={async () => {
                        if (updatedRows.row === Number(row.id) && updatedRows.updating === true) {
                          var response;
                          if (newEmail.length > 0 && newVpnId.length > 0) {
                            response = await updateUser(newEmail, newVpnId, row.original.email, row.original.vpnid)
                          }
                          else if (newEmail.length === 0 && newVpnId.length > 0) {
                            response = await updateUser(row.original.email, newVpnId, row.original.email, row.original.vpnid)
                          }
                          else if (newVpnId.length === 0 && newEmail.length > 0) {
                            response = await updateUser(newEmail, row.original.vpnid, row.original.email, row.original.vpnid)
                          }
                          else {
                            response = await updateUser(row.original.email, row.original.vpnid, row.original.email, row.original.vpnid)
                          }
                          if (response.status === 200) {
                            const res = await getStudent(newEmail || row.original.email, newVpnId || row.original.vpnid);
                            updateStudent({ email: row.original.email, vpnid: row.original.vpnid },res[0]);
                            getCsv()
                            toast.success("User updated successfully!");
                          }
                          else {
                            toast.error("Error updating user");
                          }
                          setUpdatedRows({ row: Number(row.id), updating: false })
                          setNewEmail("");
                          setNewVpnId("");
                        }
                        else {
                          setUpdatedRows({ row: Number(row.id), updating: true })
                          setNewEmail("");
                          setNewVpnId("");
                        }
                      }}
                    >{updatedRows.row === Number(row.id) && updatedRows.updating ? "Save" : "Edit"}</button>
                    <button
                      className='bg-red-900 hover:bg-danger-dark text-white rounded-md px-4 py-2 ml-1'
                      onClick={async () => {
                        if (!(updatedRows.row === Number(row.id) && updatedRows.updating)) {
                          const response = await deleteStudent(row.original.email);
                          if (response.status === 200) {
                            const res = await getAll(searchQuery[0], searchQuery[1], searchQuery[2]);
                            setData(res);
                            getCsv()
                            toast.success("Success deleting student!");
                          }
                          else {
                            toast.error("Error deleting student");
                          }
                        }
                        else {
                          setUpdatedRows({ row: 0, updating: false })
                          setNewEmail("");
                          setNewVpnId("");
                        }
                      }}>
                      {updatedRows.row === Number(row.id) && updatedRows.updating ? "Cancel" : "Delete"}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        ) : (
          <p className='text-3xl text-center mt-4'>No users matched the search query.</p>
        )}
      </div>
      {/* table controls */}
      <div className='p-2 '>
        {data.length > 0 && (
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
              min={1}
              max={table.getPageCount()}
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
                {pageSize} per page
              </option>
            ))}
          </select>
        </div>
        )}
      </div>
      {/* add student */}
      <div className='p-2 mt-4 mb-4'>
        <p className='text-2xl mb-2 text-center'>Add a new student</p>
        <label htmlFor='addStudentEmail' className='mr-2'>Email address:</label>
        <input
          id='addStudentEmail'
          type='email'
          placeholder='e.g.: j.doe@student.fontys.nl'
          value={(addStudentEmail)}
          className='border-primary-purple border-2 focus:border-primary-purple focus:ring-2 focus:ring-primary-purple focus:outline-none rounded-md p-1 overflow-auto w-72 max-w-[18rem]'
          onChange={e => setAddStudentEmail(e.target.value)}></input>
        <label htmlFor='addStudentVpnId' className='mr-2 ml-2'>VPN ID:</label>
        <select
          id='addStudentVpnId'
          className='w-16 border-primary-purple border-2 focus:border-primary-purple focus:ring-2 focus:ring-primary-purple focus:outline-none rounded-md p-1'
          onChange={e => { 
            setAddStudentVpn(e.target.value)
            setSelectDisabled(false)
          }}
        >
          <option value={undefined} disabled selected={selectDisabled}></option>
          {vpnIds.map((vpnid) => (
            <option value={vpnid.id}>{vpnid.id}</option>
          ))}
        </select>
        <button type='button' className='bg-primary-purple hover:bg-primary-purple-dark text-white rounded-md px-4 py-2 ml-2' onClick={async () => {
          if (addStudentEmail.length > 0 && addStudentVpn.length > 0) {
            const response = await addStudent(addStudentEmail, addStudentVpn);
            if (response.status === 201) {
              const res = await getAll(searchQuery[0], searchQuery[1], searchQuery[2]);
              setData(res);
              setAddStudentEmail("")
              setAddStudentVpn("")
              setSelectDisabled(true)
              getCsv()
              toast.success("Added student successfully!");
            }
            else {
              setAddStudentEmail("")
              setAddStudentVpn("")
              setSelectDisabled(true)
              toast.error("Error adding student");
            }
          }
          else {
            toast.warn("Student details cannot be empty!")
          }
        }}>Add</button>
      </div>
      <ToastContainer limit={5} autoClose={5000} style={{ marginTop: '3%' }}/>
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
