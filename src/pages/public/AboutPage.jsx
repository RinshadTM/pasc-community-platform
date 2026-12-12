import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, HeartHandshake, Landmark, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageTransition, Reveal, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { AboutSection } from '@/components/home/AboutSection';
import { clubInfo } from '@/data/clubData';

const milestones = [
  {
    year: '2014',
    title: 'Foundation of PASC Parakkalmukku',
    detail: 'Started by 24 youth volunteers and local artists with a rented reading corner.',
  },
  {
    year: '2017',
    title: 'Inauguration of Community Reading Hall',
    detail: 'Expanded to 1,200+ Malayalam & English volumes and evening student coaching.',
  },
  {
    year: '2021',
    title: 'Blood Donor Registry & Pandemic Relief',
    detail: 'Coordinated medical kits, food support, and 300+ verified volunteer hours.',
  },
  {
    year: '2026',
    title: 'Digital Club Governance Platform',
    detail: 'Launched QR Member ID Cards, transparent ₹300 UPI tracking, and digital archives.',
  },
];

const facilities = [
  {
    icon: BookOpen,
    title: 'PASC Reading Room',
    detail: '1,800+ curated books, daily newspapers, and quiet study space open every evening.',
  },
  {
    icon: Landmark,
    title: 'Open Air Cultural Stage',
    detail: 'Hosts Kalotsavam, folk evenings, and general body meetings for 400+ attendees.',
  },
  {
    icon: HeartHandshake,
    title: 'Welfare & Helpdesk',
    detail: 'Dedicated ward coordinators for medical aid, student kits, and civic emergencies.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent Ledger',
    detail: 'Every membership subscription and event expense is recorded and audited openly.',
  },
];

export function AboutPage() {
  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="About PASC"
          title="Over a decade of culture, fellowship, and transparent service."
          description={`${clubInfo.fullName} (${clubInfo.malayalamSubtitle}) is a registered community organization rooted in Parakkalmukku, Kozhikode.`}
        />

        <AboutSection />

        {/* Facilities */}
        <section className="py-16 bg-white border-y border-[#E5ECE9]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <Badge variant="emerald">Club Facilities</Badge>
              <h2 className="mt-3 text-3xl font-extrabold text-[#064E3B]">
                Built for arts, learning, and community action.
              </h2>
            </Reveal>

            <StaggerGrid className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {facilities.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem key={item.title}>
                    <Card hoverable className="h-full p-6">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-[#064E3B]">{item.title}</h3>
                      <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">{item.detail}</p>
                    </Card>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>
        </section>

        {/* Heritage Timeline */}
        <section className="py-20 bg-[#F8FAF9]">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <Reveal className="text-center max-w-xl mx-auto">
              <Badge variant="gold">Our Journey</Badge>
              <h2 className="mt-3 text-3xl font-extrabold text-[#064E3B]">
                Key Milestones (2014 – 2026)
              </h2>
            </Reveal>

            <StaggerGrid className="mt-12 space-y-5">
              {milestones.map((m) => (
                <StaggerItem key={m.year}>
                  <Card className="p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="inline-flex h-12 w-24 shrink-0 items-center justify-center rounded-xl bg-[#064E3B] font-mono text-base font-bold text-[#F3E5AB]">
                      {m.year}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#1F2937]">{m.title}</h3>
                      <p className="mt-1 text-sm text-[#4B5563]">{m.detail}</p>
                    </div>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGrid>

            <Reveal className="mt-12 text-center">
              <Link to="/register">
                <Button variant="primary" size="lg">
                  <Calendar className="h-4 w-4" />
                  Become a Member (₹{clubInfo.annualFee}/year)
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </Reveal>
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
