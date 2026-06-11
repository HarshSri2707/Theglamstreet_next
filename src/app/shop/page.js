import { Suspense } from 'react';
import ShopPage from './ShopPage';
import { Loading } from '@/components/Loading';

export const metadata = {
  title: 'Shop',
  description: 'Browse beauty, skincare, haircare, makeup and wellness products at Glamstreet.',
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <ShopPage />
    </Suspense>
  );
}
