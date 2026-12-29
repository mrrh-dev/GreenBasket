import { Suspense } from 'react';
import { PageLoader } from '@/components/ui';
import Login from '@/views/Login';

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Login />
    </Suspense>
  );
}
