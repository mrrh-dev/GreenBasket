'use client';

import toast from 'react-hot-toast';
import { PagedTable, type Column } from '../../components/PagedTable';
import { Badge } from '../../components/ui';
import { api, errorMessage } from '../../lib/api';
import type { User } from '../../types';

export default function Users({ role }: { role: 'manager' | 'customer' }) {
  const toggle = async (user: User, reload: () => void) => {
    try {
      await api(`/admin/users/${user._id}`, {
        method: 'PATCH',
        body: { isActive: !user.isActive },
      });
      toast.success(
        user.isActive ? 'Account deactivated' : 'Account activated',
      );
      reload();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const columns: Column<User>[] = [
    { header: 'Name', cell: (u) => u.name },
    { header: 'Email', cell: (u) => u.email },
    { header: 'Phone', cell: (u) => u.phone || 'Not added' },
    {
      header: 'Status',
      cell: (u) => <Badge text={u.isActive ? 'Active' : 'Inactive'} />,
    },
    {
      header: 'Action',
      cell: (u, reload) => (
        <button
          className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-soft'}`}
          onClick={() => toggle(u, reload)}
        >
          {u.isActive ? 'Deactivate' : 'Activate'}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="heading">
        {role === 'manager' ? 'Store managers' : 'Customers'}
      </h1>
      <PagedTable
        key={role}
        path={`/admin/users?role=${role}`}
        columns={columns}
        empty={
          role === 'manager' ? 'No store managers yet' : 'No customers yet'
        }
      />
    </div>
  );
}
