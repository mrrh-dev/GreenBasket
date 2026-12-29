import { Suspense } from 'react';
import { RequireAuth } from '@/components/Guards';
import { PageLoader } from '@/components/ui';
import ProductDetails from '@/views/ProductDetails';

export default function Page() {
  return (
    <RequireAuth>
      <Suspense fallback={<PageLoader />}>
        <ProductDetails />
      </Suspense>
    </RequireAuth>
  );
}
