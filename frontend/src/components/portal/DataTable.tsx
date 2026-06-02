import type { ReactNode } from 'react'

export type DataTableColumn<T> = {
  header: string
  render: (item: T) => ReactNode
}

type DataTableProps<T> = {
  columns: DataTableColumn<T>[]
  data: T[]
  getKey: (item: T) => string | number
  emptyText?: string
}

export function DataTable<T>({ columns, data, getKey, emptyText = 'Sin registros' }: DataTableProps<T>) {
  return (
    <div className="overflow-hidden rounded-2xl border border-purple-100 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-170 border-collapse text-left">
          <thead className="bg-purple-50 text-xs uppercase tracking-wide text-purple-700">
            <tr>
              {columns.map((column) => (
                <th className="px-4 py-3 font-black" key={column.header}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-100 text-sm">
            {data.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-center text-gray-500" colSpan={columns.length}>
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr className="transition hover:bg-purple-50/50" key={getKey(item)}>
                  {columns.map((column) => (
                    <td className="px-4 py-3 align-middle text-gray-700" key={column.header}>
                      {column.render(item)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
