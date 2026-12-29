import { Suspense } from 'react';
import { PageLoader } from '@/components/ui';
import Register from '@/views/Register';

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Register />
    </Suspense>
  );
}
