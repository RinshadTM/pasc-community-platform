import React, { useEffect, useState } from 'react';
import { Award, Shield } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { committeeMembers as fallbackCommittee } from '@/data/clubData';
import { api } from '@/services/api';
import { cn } from '@/utils/cn';

export function CommitteeSection() {
  const [members, setMembers] = useState(fallbackCommittee);

  useEffect(() => {
    api
      .get('/committee')
      .then((res) => {
        const list = res.data?.data?.committee;
        if (Array.isArray(list) && list.length > 0) {
          setMembers(list.filter((c) => c.status !== 'Emeritus').slice(0, 6));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section id="committee" className="py-20 sm:py-24 bg-[#F8FAF9]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Executive Leadership"
          title="Elected committee guiding PASC with accountability."
          description="Our office bearers oversee member approvals, annual ₹300 fee transparency, cultural programming, and community welfare."
        />

        <StaggerGrid className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <StaggerItem key={member.id}>
              <Card
                hoverable
                className={cn(
                  'h-full p-6 flex flex-col justify-between',
                  member.featured && 'border-[#D4AF37]/40'
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={cn(
                          'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-base font-bold shadow-sm',
                          member.featured
                            ? 'bg-gradient-to-br from-[#064E3B] to-[#047857] text-[#F3E5AB] ring-2 ring-[#D4AF37]/50'
                            : 'bg-[#ECFDF5] text-[#047857] ring-1 ring-[#047857]/20'
                        )}
                      >
                        {member.initials}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#1F2937]">{member.name}</h3>
                        <p className="text-xs font-medium text-[#6B7280]">{member.since}</p>
                      </div>
                    </div>

                    {member.featured ? (
                      <Award className="h-5 w-5 shrink-0 text-[#D4AF37]" aria-label="Key Office Bearer" />
                    ) : (
                      <Shield className="h-4 w-4 shrink-0 text-[#047857]/60" aria-hidden="true" />
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge variant={member.featured ? 'gold' : 'emerald'}>{member.role}</Badge>
                    <Badge variant="neutral">{member.term}</Badge>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#4B5563]">{member.bio}</p>
                </div>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
