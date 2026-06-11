import { Suspense } from 'react';
import OffersPage from './OffersPage';
import { Loading } from '@/components/Loading';

export const metadata = {
  title: 'Offers',
  description: 'Exclusive deals and special offers on your favourite Glamstreet products.',
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <OffersPage />
    </Suspense>
  );
}
