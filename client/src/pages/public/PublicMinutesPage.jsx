import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Eye, FileText, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { api, API_BASE_URL } from '@/services/api';
import { formatDate } from '@/utils/formatters';

export function PublicMinutesPage() {
  const [minutes, setMinutes] = useState([]);
  const [previewItem, setPreviewItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/minutes')
      .then((res) => setMinutes(res.data?.data?.minutes || []))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = (item) => {
    window.open(`${API_BASE_URL}/minutes/${item.mongoId}/download`, '_blank', 'noopener,noreferrer');
  };

  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Governance Archive"
          title="Approved Meeting Minutes"
          description="Publicly archived Executive Committee resolutions, quorum records, and annual general body decisions."
        />

        <section className="py-16 bg-[#F8FAF9]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4">
            {loading ? (
              <Card className="p-8 text-center text-sm text-[#6B7280]">Loading meeting minutes...</Card>
            ) : minutes.length === 0 ? (
              <Card className="p-8 text-center text-sm text-[#6B7280]">No approved minutes published yet.</Card>
            ) : (
              minutes.map((item) => (
                <Card key={item.id} hoverable className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="emerald">{item.id}</Badge>
                        <Badge variant="success" dot>
                          {item.status}
                        </Badge>
                        <span className="text-xs text-[#6B7280]">{formatDate(item.date)}</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#064E3B]">{item.title}</h3>
                      <p className="text-sm text-[#4B5563] leading-relaxed">{item.summary}</p>
                      <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#6B7280]">
                        <span>Chair: {item.chairperson}</span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#047857]" />
                          {item.quorum}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono">
                          <FileText className="h-3.5 w-3.5 text-[#047857]" />
                          {item.fileName} ({item.fileSize})
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <Button variant="outline" size="sm" onClick={() => setPreviewItem(item)}>
                        <Eye className="h-4 w-4" />
                        Preview
                      </Button>
                      <Button variant="primary" size="sm" onClick={() => handleDownload(item)}>
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </section>
      </PageTransition>

      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title}
        subtitle={previewItem ? `${previewItem.id} • ${formatDate(previewItem.date)}` : ''}
        maxWidth="max-w-2xl"
      >
        {previewItem && (
          <div className="space-y-5">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                Meeting Summary
              </h4>
              <p className="mt-1.5 text-sm text-[#4B5563] leading-relaxed">{previewItem.summary}</p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                Passed Resolutions
              </h4>
              <ul className="mt-2 space-y-2">
                {(previewItem.resolutions || []).map((res, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl bg-[#ECFDF5]/60 p-3 text-sm text-[#1F2937]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#047857] mt-0.5" />
                    <span>{res}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </PublicLayout>
  );
}
