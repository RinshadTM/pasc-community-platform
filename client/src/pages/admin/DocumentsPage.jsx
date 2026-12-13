import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Plus,
  Search,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { PageTransition, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { api, API_BASE_URL, getApiErrorMessage } from '@/services/api';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const docCategories = ['All', 'Financial', 'Governance', 'Events', 'Forms', 'Sports'];

export function DocumentsPage() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [newDoc, setNewDoc] = useState({
    title: '',
    category: 'Governance',
    format: 'PDF',
    access: 'All Members',
    summary: '',
    fileName: 'Club_Circular_2026.pdf',
    file: null,
  });

  const loadDocs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/documents');
      setDocs(res.data?.data?.documents || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const filtered = docs.filter((d) => {
    const matchesCat = category === 'All' || d.category === category;
    const q = search.toLowerCase();
    const matchesSearch =
      d.title.toLowerCase().includes(q) || d.summary.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const handleDownload = (doc) => {
    setDocs((prev) =>
      prev.map((d) => (d.mongoId === doc.mongoId ? { ...d, downloads: d.downloads + 1 } : d))
    );
    window.open(`${API_BASE_URL}/documents/${doc.mongoId}/download`, '_blank', 'noopener,noreferrer');
    toast.success(`Downloading "${doc.title}"`);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!newDoc.title.trim()) {
      toast.error('Please enter a document title.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', newDoc.title.trim());
      formData.append('category', newDoc.category);
      formData.append('format', newDoc.format);
      formData.append('access', newDoc.access);
      formData.append('summary', newDoc.summary.trim());
      formData.append('fileName', newDoc.fileName);
      if (newDoc.file) {
        formData.append('file', newDoc.file);
      }

      const res = await api.post('/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDocs((prev) => [res.data.data.document, ...prev]);
      setUploadOpen(false);
      setNewDoc({
        title: '',
        category: 'Governance',
        format: 'PDF',
        access: 'All Members',
        summary: '',
        fileName: 'Club_Circular_2026.pdf',
        file: null,
      });
      toast.success('Document uploaded to sharing vault!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (doc) => {
    try {
      await api.delete(`/documents/${doc.mongoId}`);
      setDocs((prev) => prev.filter((d) => d.mongoId !== doc.mongoId));
      toast.success('Document deleted.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">
              Document &amp; PDF Sharing Vault
            </h2>
            <p className="text-sm text-[#6B7280]">
              Share audited reports, event guidelines, and printable forms across members.
            </p>
          </div>
          <Button variant="primary" onClick={() => setUploadOpen(true)}>
            <Plus className="h-4 w-4" />
            Upload Document
          </Button>
        </div>

        {/* Filter & Search */}
        <Card className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {docCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  category === cat
                    ? 'bg-[#047857] text-white'
                    : 'bg-[#F8FAF9] text-[#4B5563] border border-[#E5ECE9]'
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#9CA3AF]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              className="pl-10"
            />
          </div>
        </Card>

        {loading ? (
          <Card className="p-8 text-center text-sm text-[#6B7280]">Loading documents...</Card>
        ) : (
          <StaggerGrid className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((doc) => {
              const Icon = doc.format === 'XLSX' ? FileSpreadsheet : FileText;
              return (
                <StaggerItem key={doc.mongoId}>
                  <Card hoverable className="h-full p-6 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex gap-1.5">
                          <Badge variant="gold">{doc.format}</Badge>
                          <Badge variant="neutral">{doc.size}</Badge>
                        </div>
                      </div>

                      <h3 className="mt-4 text-base font-bold text-[#064E3B] leading-snug">
                        {doc.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">{doc.summary}</p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-[#E5ECE9]">
                      <div className="flex items-center justify-between text-[11px] text-[#6B7280]">
                        <span>By {doc.uploadedBy}</span>
                        <span>{formatDate(doc.uploadedAt)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-[#047857]">
                          {doc.downloads} downloads
                        </span>
                        <div className="flex gap-1.5">
                          <Button variant="outline" size="sm" onClick={() => setPreviewDoc(doc)}>
                            <Eye className="h-3.5 w-3.5" />
                            Preview
                          </Button>
                          <Button variant="primary" size="sm" onClick={() => handleDownload(doc)}>
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDelete(doc)}>
                            <Trash2 className="h-3.5 w-3.5 text-red-600" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </PageTransition>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title}
        subtitle={previewDoc ? `${previewDoc.category} • ${previewDoc.format} • ${previewDoc.size}` : ''}
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#E5ECE9] bg-[#F8FAF9] p-8 text-center">
              <FolderOpen className="h-10 w-10 mx-auto text-[#047857] mb-2" />
              <p className="text-sm font-bold text-[#064E3B]">
                Document Preview ({previewDoc.format})
              </p>
              <p className="mt-2 text-xs text-[#4B5563] max-w-sm mx-auto leading-relaxed">
                {previewDoc.summary}
              </p>
              <p className="mt-3 font-mono text-[11px] text-[#6B7280]">
                Access: {previewDoc.access} • Uploaded by {previewDoc.uploadedBy}
              </p>
            </div>
            <div className="flex justify-end gap-2.5">
              <Button variant="ghost" onClick={() => setPreviewDoc(null)}>
                Close
              </Button>
              <Button variant="primary" onClick={() => handleDownload(previewDoc)}>
                <Download className="h-4 w-4" />
                Download File
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Upload Document Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Shared Document"
        subtitle="Add a PDF, DOCX, or circular to the club repository"
      >
        <form onSubmit={handleUpload} className="space-y-4">
          <Input
            label="Document Title"
            value={newDoc.title}
            onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
            placeholder="e.g., Onam Budget Voucher Summary"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              value={newDoc.category}
              onChange={(e) => setNewDoc({ ...newDoc, category: e.target.value })}
            >
              <option value="Financial">Financial</option>
              <option value="Governance">Governance</option>
              <option value="Events">Events</option>
              <option value="Forms">Forms</option>
              <option value="Sports">Sports</option>
            </Select>
            <Select
              label="Visibility"
              value={newDoc.access}
              onChange={(e) => setNewDoc({ ...newDoc, access: e.target.value })}
            >
              <option value="All Members">All Members</option>
              <option value="Public">Public</option>
              <option value="Committee Only">Committee Only</option>
            </Select>
          </div>
          <Textarea
            label="Description"
            rows={2}
            value={newDoc.summary}
            onChange={(e) => setNewDoc({ ...newDoc, summary: e.target.value })}
            placeholder="Short summary for members..."
          />
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#047857]/30 bg-[#ECFDF5]/40 p-5 text-center cursor-pointer hover:bg-[#ECFDF5]/70 transition-colors">
            <UploadCloud className="h-7 w-7 text-[#047857] mb-1.5" />
            <span className="text-xs font-semibold text-[#064E3B]">
              Attach File ({newDoc.fileName})
            </span>
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const ext = file.name.split('.').pop()?.toUpperCase() || 'PDF';
                  setNewDoc((prev) => ({ ...prev, fileName: file.name, format: ext, file }));
                }
              }}
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Uploading...' : 'Publish Document'}
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
