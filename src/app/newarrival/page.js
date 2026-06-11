import { Suspense } from 'react';
import NewArrivalsPage from './NewArrivalsPage';
import { Loading } from '@/components/Loading';

export const metadata = {
  title: 'New Arrivals',
  description: 'Discover the latest beauty and wellness products newly added to Glamstreet.',
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <NewArrivalsPage />
    </Suspense>
  );
}
