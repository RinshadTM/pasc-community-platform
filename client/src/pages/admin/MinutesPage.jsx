import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Plus,
  Search,
  Trash2,
  UploadCloud,
  Users,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { api, API_BASE_URL, getApiErrorMessage } from '@/services/api';
import { formatDate } from '@/utils/formatters';

export function MinutesPage() {
  const [minutes, setMinutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [previewItem, setPreviewItem] = useState(null);
  const [uploadModal, setUploadModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [newMinutes, setNewMinutes] = useState({
    title: '',
    date: new Date().toISOString().slice(0, 10),
    chairperson: 'Abdul Rasheed K.P.',
    attendeesCount: 12,
    summary: '',
    resolutionsText: '',
    fileName: 'PASC_Meeting_Minutes.pdf',
    file: null,
  });

  const loadMinutes = async () => {
    setLoading(true);
    try {
      const res = await api.get('/minutes');
      setMinutes(res.data?.data?.minutes || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMinutes();
  }, []);

  const filtered = minutes.filter((m) => {
    const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      m.title.toLowerCase().includes(q) ||
      m.summary.toLowerCase().includes(q) ||
      m.chairperson.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleDownload = (item) => {
    window.open(`${API_BASE_URL}/minutes/${item.mongoId}/download`, '_blank', 'noopener,noreferrer');
    toast.success(`Downloading ${item.fileName}...`);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!newMinutes.title.trim() || !newMinutes.summary.trim()) {
      toast.error('Title and summary are required.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', newMinutes.title.trim());
      formData.append('date', newMinutes.date);
      formData.append('chairperson', newMinutes.chairperson);
      formData.append('attendeesCount', String(newMinutes.attendeesCount));
      formData.append('summary', newMinutes.summary.trim());
      formData.append('resolutionsText', newMinutes.resolutionsText);
      formData.append('fileName', newMinutes.fileName);
      if (newMinutes.file) {
        formData.append('file', newMinutes.file);
      }

      const res = await api.post('/minutes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setMinutes((prev) => [res.data.data.minutes, ...prev]);
      setUploadModal(false);
      setNewMinutes({
        title: '',
        date: new Date().toISOString().slice(0, 10),
        chairperson: 'Abdul Rasheed K.P.',
        attendeesCount: 12,
        summary: '',
        resolutionsText: '',
        fileName: 'PASC_Meeting_Minutes.pdf',
        file: null,
      });
      toast.success('Meeting minutes uploaded and published!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    try {
      await api.delete(`/minutes/${item.mongoId}`);
      setMinutes((prev) => prev.filter((m) => m.mongoId !== item.mongoId));
      toast.success('Meeting minutes deleted.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">Meeting Minutes</h2>
            <p className="text-sm text-[#6B7280]">
              Official committee records, quorum logs, resolutions, and downloadable PDFs.
            </p>
          </div>
          <Button variant="primary" onClick={() => setUploadModal(true)}>
            <Plus className="h-4 w-4" />
            Upload Minutes
          </Button>
        </div>

        <Card className="p-4 flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#9CA3AF]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search meeting title, chairperson, resolution..."
              className="pl-10"
            />
          </div>
          <div className="w-full md:w-48">
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Approved">Approved</option>
              <option value="Draft">Draft</option>
            </Select>
          </div>
        </Card>

        {loading ? (
          <Card className="p-8 text-center text-sm text-[#6B7280]">Loading meeting minutes...</Card>
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => (
              <Card key={item.mongoId} hoverable className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="emerald">{item.id}</Badge>
                      <Badge variant={item.status === 'Approved' ? 'success' : 'warning'} dot>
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
                      Download PDF
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(item)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </PageTransition>

      {/* Preview Minutes Modal */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title}
        subtitle={previewItem ? `${previewItem.id} • ${formatDate(previewItem.date)}` : ''}
        maxWidth="max-w-2xl"
      >
        {previewItem && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-[#6B7280]">Chairperson</p>
                <p className="mt-0.5 font-semibold text-[#1F2937]">{previewItem.chairperson}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-[#6B7280]">Quorum</p>
                <p className="mt-0.5 font-semibold text-[#1F2937]">{previewItem.quorum}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-[#6B7280]">Attachment</p>
                <p className="mt-0.5 font-mono text-[#047857] truncate">{previewItem.fileName}</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                Meeting Summary
              </h4>
              <p className="mt-1.5 text-sm text-[#4B5563] leading-relaxed">
                {previewItem.summary}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                Passed Resolutions
              </h4>
              <ul className="mt-2 space-y-2">
                {previewItem.resolutions.map((res, idx) => (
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

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="ghost" onClick={() => setPreviewItem(null)}>
                Close
              </Button>
              <Button variant="primary" onClick={() => handleDownload(previewItem)}>
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Upload Minutes Modal */}
      <Modal
        open={uploadModal}
        onClose={() => setUploadModal(false)}
        title="Upload Meeting Minutes"
        subtitle="Attach summary, resolutions, and signed PDF record"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <Input
            label="Meeting Title"
            value={newMinutes.title}
            onChange={(e) => setNewMinutes({ ...newMinutes, title: e.target.value })}
            placeholder="e.g., January Executive Review"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Meeting Date"
              type="date"
              value={newMinutes.date}
              onChange={(e) => setNewMinutes({ ...newMinutes, date: e.target.value })}
            />
            <Input
              label="Attendees Count"
              type="number"
              min="1"
              max="300"
              value={newMinutes.attendeesCount}
              onChange={(e) => setNewMinutes({ ...newMinutes, attendeesCount: e.target.value })}
            />
          </div>
          <Textarea
            label="Executive Summary"
            rows={2}
            value={newMinutes.summary}
            onChange={(e) => setNewMinutes({ ...newMinutes, summary: e.target.value })}
            placeholder="Brief overview of agenda items covered..."
            required
          />
          <Textarea
            label="Key Resolutions (One per line)"
            rows={3}
            value={newMinutes.resolutionsText}
            onChange={(e) => setNewMinutes({ ...newMinutes, resolutionsText: e.target.value })}
            placeholder="Approved annual budget&#10;Scheduled sports tournament"
          />

          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#047857]/30 bg-[#ECFDF5]/40 p-5 text-center cursor-pointer hover:bg-[#ECFDF5]/70 transition-colors">
            <UploadCloud className="h-7 w-7 text-[#047857] mb-1.5" />
            <span className="text-xs font-semibold text-[#064E3B]">
              Select Signed PDF ({newMinutes.fileName})
            </span>
            <span className="text-[11px] text-[#6B7280] mt-0.5">PDF up to 10 MB</span>
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setNewMinutes((prev) => ({ ...prev, fileName: file.name, file }));
              }}
            />
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setUploadModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Publishing...' : 'Publish Minutes'}
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
