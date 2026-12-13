import React, { useEffect, useState } from 'react';
import { Award, Phone, MapPin, Shield } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageTransition, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { committeeRoster as fallbackRoster } from '@/data/adminData';
import { api } from '@/services/api';
import { cn } from '@/utils/cn';

const terms = ['All', '2025–2027', '2023–2025'];

export function CommitteePage() {
  const [roster, setRoster] = useState(fallbackRoster);
  const [selectedTerm, setSelectedTerm] = useState('All');

  useEffect(() => {
    api
      .get('/committee')
      .then((res) => {
        const list = res.data?.data?.committee;
        if (Array.isArray(list) && list.length > 0) setRoster(list);
      })
      .catch(() => {});
  }, []);

  const filtered =
    selectedTerm === 'All'
      ? roster
      : roster.filter((c) => c.term === selectedTerm);

  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Executive Committee"
          title="Leadership elected by and accountable to every member."
          description="Meet the office bearers, treasurers, and wing conveners guiding PASC Parakkalmukku’s cultural, sports, and civic initiatives."
        />

        <section className="py-16 sm:py-20 bg-[#F8FAF9]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
              <div>
                <h2 className="text-2xl font-extrabold text-[#064E3B]">Committee Directory</h2>
                <p className="text-sm text-[#6B7280]">
                  Showing {filtered.length} committee office bearers
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {terms.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSelectedTerm(term)}
                    className={cn(
                      'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                      selectedTerm === term
                        ? 'bg-[#047857] text-white shadow-sm'
                        : 'bg-white text-[#4B5563] border border-[#E5ECE9] hover:border-[#047857]/40'
                    )}
                  >
                    {term === 'All' ? 'All Terms' : `Term ${term}`}
                  </button>
                ))}
              </div>
            </div>

            <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((member) => {
                const isKeyBearer = ['President', 'General Secretary', 'Treasurer'].includes(
                  member.role
                );
                return (
                  <StaggerItem key={member.id}>
                    <Card
                      hoverable
                      className={cn(
                        'h-full p-6 flex flex-col justify-between',
                        isKeyBearer && 'border-[#D4AF37]/45'
                      )}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <div
                              className={cn(
                                'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-base font-bold',
                                isKeyBearer
                                  ? 'bg-gradient-to-br from-[#064E3B] to-[#047857] text-[#F3E5AB] ring-2 ring-[#D4AF37]/50'
                                  : 'bg-[#ECFDF5] text-[#047857]'
                              )}
                            >
                              {member.initials}
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-[#1F2937]">{member.name}</h3>
                              <p className="text-xs text-[#6B7280]">{member.wing}</p>
                            </div>
                          </div>
                          {isKeyBearer ? (
                            <Award className="h-5 w-5 text-[#D4AF37]" />
                          ) : (
                            <Shield className="h-4 w-4 text-[#047857]/60" />
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <Badge variant={isKeyBearer ? 'gold' : 'emerald'}>{member.role}</Badge>
                          <Badge variant="neutral">{member.term}</Badge>
                        </div>

                        <p className="mt-4 text-sm text-[#4B5563] leading-relaxed">
                          {member.responsibilities}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#E5ECE9] space-y-1.5 text-xs text-[#6B7280]">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-[#047857]" />
                          <span>{member.ward}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 text-[#047857]" />
                          <span>{member.phone}</span>
                        </div>
                      </div>
                    </Card>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
