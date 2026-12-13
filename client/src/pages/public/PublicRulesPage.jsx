import React, { useEffect, useState } from 'react';
import { BookMarked } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { api } from '@/services/api';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export function PublicRulesPage() {
  const [chapters, setChapters] = useState([]);
  const [activeId, setActiveId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/rules')
      .then((res) => {
        const list = res.data?.data?.chapters || [];
        setChapters(list);
        if (list[0]) setActiveId(list[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeChapter = chapters.find((c) => c.id === activeId) || chapters[0];

  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Niyamavalikal"
          title="Club Rules & Constitution"
          description="Official bilingual bylaws, membership eligibility, and ₹300 transparent governance standards of PASC Parakkalmukku."
        />

        <section className="py-16 bg-[#F8FAF9]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {loading ? (
              <Card className="p-8 text-center text-sm text-[#6B7280]">Loading club constitution...</Card>
            ) : chapters.length === 0 ? (
              <Card className="p-8 text-center text-sm text-[#6B7280]">No published rules available.</Card>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4 space-y-2.5">
                  {chapters.map((ch) => {
                    const selected = ch.id === activeChapter?.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setActiveId(ch.id)}
                        className={cn(
                          'w-full text-left rounded-2xl border p-4 transition-all cursor-pointer',
                          selected
                            ? 'bg-[#064E3B] text-white border-[#064E3B] shadow-md'
                            : 'bg-white text-[#1F2937] border-[#E5ECE9] hover:border-[#047857]/40'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={cn(
                              'font-mono text-xs font-bold uppercase tracking-wider',
                              selected ? 'text-[#F3E5AB]' : 'text-[#047857]'
                            )}
                          >
                            {ch.chapter}
                          </span>
                          <Badge variant={selected ? 'gold' : 'neutral'}>
                            {ch.articles.length} Articles
                          </Badge>
                        </div>
                        <p className="mt-2 text-sm font-bold leading-snug">{ch.title}</p>
                      </button>
                    );
                  })}
                </div>

                {activeChapter && (
                  <Card className="lg:col-span-8 p-6 sm:p-8 space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5ECE9] pb-4">
                      <div>
                        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#047857]">
                          <BookMarked className="h-4 w-4 text-[#D4AF37]" />
                          {activeChapter.chapter}
                        </div>
                        <h3 className="mt-1 text-xl font-extrabold text-[#064E3B]">
                          {activeChapter.title}
                        </h3>
                      </div>
                      <span className="text-xs text-[#6B7280]">
                        Last amended: {formatDate(activeChapter.updatedAt)}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {activeChapter.articles.map((art, i) => (
                        <div
                          key={`${art.code}-${i}`}
                          className="rounded-2xl border border-[#E5ECE9] bg-[#F8FAF9] p-5"
                        >
                          <div className="flex items-center gap-2.5">
                            <Badge variant="emerald">{art.code}</Badge>
                            <h4 className="font-bold text-[#1F2937]">{art.heading}</h4>
                          </div>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563]">{art.text}</p>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            )}
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
