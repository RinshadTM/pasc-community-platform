import React, { useEffect, useState } from 'react';
import { Bell, Pin } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { api } from '@/services/api';
import { formatDate } from '@/utils/formatters';

export function PublicAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/announcements')
      .then((res) => setAnnouncements(res.data?.data?.announcements || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Club Circulars"
          title="Official Announcements & Notices"
          description="Important updates from the PASC Executive Committee on memberships, events, and community programs."
        />

        <section className="py-16 bg-[#F8FAF9]">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-4">
            {loading ? (
              <Card className="p-8 text-center text-sm text-[#6B7280]">Loading announcements...</Card>
            ) : announcements.length === 0 ? (
              <Card className="p-8 text-center text-sm text-[#6B7280]">No announcements published yet.</Card>
            ) : (
              announcements.map((item) => (
                <Card key={item.id} hoverable className="p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={item.category === 'Urgent' ? 'danger' : 'emerald'}>
                        {item.category}
                      </Badge>
                      {item.pinned && (
                        <Badge variant="gold">
                          <Pin className="h-3 w-3" /> Pinned
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-[#6B7280]">
                      {formatDate(item.publishedAt || item.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]">
                      <Bell className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#064E3B]">{item.title}</h3>
                      <p className="mt-1.5 text-sm text-[#4B5563] leading-relaxed">{item.content}</p>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
