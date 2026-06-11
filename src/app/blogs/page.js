import { Suspense } from 'react';
import BlogsPage from './BlogsPage';
import { Loading } from '@/components/Loading';

export const metadata = {
  title: 'Blogs',
  description: 'Beauty guides, ingredient insights, and skincare tips from Glamstreet.',
};

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <BlogsPage />
    </Suspense>
  );
}
