import React, { useState } from 'react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { HeroSection } from '@/components/home/HeroSection';
import { StatsSection } from '@/components/home/StatsSection';
import { AboutSection } from '@/components/home/AboutSection';
import { ActivitiesSection } from '@/components/home/ActivitiesSection';
import { CommitteeSection } from '@/components/home/CommitteeSection';
import { EventsSection } from '@/components/home/EventsSection';
import { GallerySection } from '@/components/home/GallerySection';
import { MembershipCtaSection } from '@/components/home/MembershipCtaSection';
import { MembershipModal } from '@/components/home/MembershipModal';

export function HomePage() {
  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  return (
    <PublicLayout>
      <PageTransition>
        <HeroSection onOpenRegister={() => setRegisterModalOpen(true)} />
        <StatsSection />
        <AboutSection />
        <ActivitiesSection />
        <CommitteeSection />
        <EventsSection />
        <GallerySection />
        <MembershipCtaSection onOpenRegister={() => setRegisterModalOpen(true)} />
      </PageTransition>

      <MembershipModal open={registerModalOpen} onClose={() => setRegisterModalOpen(false)} />
    </PublicLayout>
  );
}
