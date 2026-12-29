import { Suspense } from 'react';
import { PageLoader } from '@/components/ui';
import Shop from '@/views/Shop';

export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Shop />
    </Suspense>
  );
}
