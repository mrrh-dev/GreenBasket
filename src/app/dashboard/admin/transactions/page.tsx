import { Suspense } from 'react';
import { PageLoader } from '@/components/ui';
import Transactions from '@/views/admin/Transactions';

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Transactions />
    </Suspense>
  );
}
