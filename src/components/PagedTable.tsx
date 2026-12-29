'use client';

import { useState, type ReactNode } from 'react';
import { useFetch } from '../hooks/useFetch';
import type { Page } from '../types';
import { Async, EmptyState, Pagination, SkeletonGrid } from './ui';

export interface Column<T> {
  header: string;
  cell: (row: T, reload: () => void) => ReactNode;
}

export function Table<T extends { _id: string }>({
  rows,
  columns,
  reload,
}: {
  rows: T[];
  columns: Column<T>[];
  reload: () => void;
}) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-mint text-muted">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                className="whitespace-nowrap px-4 py-3 font-medium"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id} className="border-b border-mint/60 last:border-0">
              {columns.map((column) => (
                <td key={column.header} className="px-4 py-3 align-middle">
                  {column.cell(row, reload)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A server-paginated table. `path` may already contain a query string. */
export function PagedTable<T extends { _id: string }>({
  path,
  columns,
  empty,
}: {
  path: string;
  columns: Column<T>[];
  empty: string;
}) {
  const [position, setPosition] = useState({ path, page: 1 });
  // A new filter starts again from the first page.
  const page = position.path === path ? position.page : 1;
  const separator = path.includes('?') ? '&' : '?';
  const state = useFetch<Page<T>>(`${path}${separator}page=${page}`);

  return (
    <Async state={state} skeleton={<SkeletonGrid count={4} className="h-24" />}>
      {(data) =>
        data.items.length ? (
          <>
            <Table rows={data.items} columns={columns} reload={state.reload} />
            <Pagination
              data={data}
              onChange={(next) => setPosition({ path, page: next })}
            />
          </>
        ) : (
          <EmptyState title={empty}>
            {page > 1 && (
              <button
                className="btn btn-soft"
                onClick={() => setPosition({ path, page: 1 })}
              >
                Back to first page
              </button>
            )}
          </EmptyState>
        )
      }
    </Async>
  );
}
