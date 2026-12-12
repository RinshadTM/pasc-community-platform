import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { BookMarked, Download, Eye, Plus } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { clubRulesData } from '@/data/adminData';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export function RulesPage() {
  const [chapters, setChapters] = useState(clubRulesData);
  const [activeChapterId, setActiveChapterId] = useState(clubRulesData[0].id);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newRule, setNewRule] = useState({
    chapterId: clubRulesData[0].id,
    code: 'Art. 4.1',
    heading: '',
    text: '',
  });

  const activeChapter = chapters.find((c) => c.id === activeChapterId) || chapters[0];

  const handleAddArticle = (e) => {
    e.preventDefault();
    if (!newRule.heading.trim() || !newRule.text.trim()) {
      toast.error('Please enter both article heading and text.');
      return;
    }
    setChapters((prev) =>
      prev.map((ch) =>
        ch.id === newRule.chapterId
          ? {
              ...ch,
              updatedAt: new Date().toISOString().slice(0, 10),
              articles: [
                ...ch.articles,
                {
                  code: newRule.code.trim() || 'Art. New',
                  heading: newRule.heading.trim(),
                  text: newRule.text.trim(),
                },
              ],
            }
          : ch
      )
    );
    setActiveChapterId(newRule.chapterId);
    setAddModalOpen(false);
    setNewRule({ chapterId: activeChapterId, code: 'Art. 4.1', heading: '', text: '' });
    toast.success('New bylaw article added to Niyamavali!');
  };

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">
              Club Rules &amp; Regulations (Niyamavalikal)
            </h2>
            <p className="text-sm text-[#6B7280]">
              Official constitution bylaws, membership eligibility, and ₹300 governance policies.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="outline" onClick={() => setPreviewOpen(true)}>
              <Eye className="h-4 w-4" />
              Full Preview
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.success('Downloading PASC_Niyamavali_2026.pdf...')}
            >
              <Download className="h-4 w-4" />
              PDF
            </Button>
            <Button variant="primary" onClick={() => setAddModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Article
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Chapter Selector */}
          <div className="lg:col-span-4 space-y-2.5">
            {chapters.map((ch) => {
              const selected = ch.id === activeChapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChapterId(ch.id)}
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

          {/* Active Chapter Reader */}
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
        </div>
      </PageTransition>

      {/* Constitution Preview Modal */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="PASC Niyamavali — Full Print Preview"
        subtitle="Parakkalmukku Arts & Cultural Club Constitution"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6">
          {chapters.map((ch) => (
            <div key={ch.id} className="space-y-2 border-b border-[#E5ECE9] pb-4 last:border-none">
              <p className="font-mono text-xs font-bold text-[#047857]">{ch.chapter}</p>
              <h4 className="text-base font-bold text-[#064E3B]">{ch.title}</h4>
              {ch.articles.map((art, idx) => (
                <p key={idx} className="text-xs leading-relaxed text-[#4B5563]">
                  <strong className="text-[#1F2937]">
                    {art.code} — {art.heading}:
                  </strong>{' '}
                  {art.text}
                </p>
              ))}
            </div>
          ))}
        </div>
      </Modal>

      {/* Add Article Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Constitution Article"
        subtitle="Append a rule to Niyamavalikal"
      >
        <form onSubmit={handleAddArticle} className="space-y-4">
          <Select
            label="Target Chapter"
            value={newRule.chapterId}
            onChange={(e) => setNewRule({ ...newRule, chapterId: e.target.value })}
          >
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.chapter} — {ch.title}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Article Code"
              value={newRule.code}
              onChange={(e) => setNewRule({ ...newRule, code: e.target.value })}
              placeholder="Art. 3.3"
            />
            <div className="col-span-2">
              <Input
                label="Rule Heading"
                value={newRule.heading}
                onChange={(e) => setNewRule({ ...newRule, heading: e.target.value })}
                placeholder="e.g., Quorum for Special Meetings"
                required
              />
            </div>
          </div>
          <Textarea
            label="Rule Description"
            rows={4}
            value={newRule.text}
            onChange={(e) => setNewRule({ ...newRule, text: e.target.value })}
            placeholder="Write the complete rule text..."
            required
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Rule
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
