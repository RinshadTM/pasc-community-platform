import React from 'react';
import { PublicNavbar } from '@/components/navigation/PublicNavbar';
import { PublicFooter } from '@/components/navigation/PublicFooter';

export function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#1F2937]">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
