'use client';

import { Suspense } from 'react';
import Navbar from '@/components/Navbar';

export default function NavbarWrapper() {
  return (
    <Suspense fallback={<header className="sticky top-0 z-50 h-16 bg-white shadow-sm" />}>
      <Navbar />
    </Suspense>
  );
}
