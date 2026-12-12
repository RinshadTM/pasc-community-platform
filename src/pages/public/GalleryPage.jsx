import React from 'react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { GallerySection } from '@/components/home/GallerySection';

export function GalleryPage() {
  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Visual Archive"
          title="Moments from PASC festivals, sports & community drives."
          description="Explore curated photography from Onam Sadhya, Kalotsavam cultural nights, floodlit football tournaments, and welfare camps."
        />
        <GallerySection />
      </PageTransition>
    </PublicLayout>
  );
}
