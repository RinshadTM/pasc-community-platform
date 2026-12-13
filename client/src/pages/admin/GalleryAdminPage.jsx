import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Image as ImageIcon, Plus, Trash2, UploadCloud } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { api, getApiErrorMessage, resolveAssetUrl } from '@/services/api';

export function GalleryAdminPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Culture',
    year: String(new Date().getFullYear()),
    caption: '',
    image: '',
    imageFile: null,
  });

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/gallery?includeUnpublished=true');
      setItems(res.data?.data?.items || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load gallery.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || (!form.image.trim() && !form.imageFile)) {
      toast.error('Please enter a title and upload an image or provide an image URL.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('title', form.title.trim());
      payload.append('category', form.category);
      payload.append('year', form.year);
      payload.append('caption', form.caption.trim());
      if (form.imageFile) {
        payload.append('imageFile', form.imageFile);
      } else {
        payload.append('image', form.image.trim());
      }

      const res = await api.post('/gallery', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setItems((prev) => [res.data.data.item, ...prev]);
      setModalOpen(false);
      setForm({
        title: '',
        category: 'Culture',
        year: String(new Date().getFullYear()),
        caption: '',
        image: '',
        imageFile: null,
      });
      toast.success('Gallery photo published!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/gallery/${id}`);
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success('Gallery item deleted.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">Gallery Management</h2>
            <p className="text-sm text-[#6B7280]">
              Upload club photography and curate visual archives for the public website.
            </p>
          </div>
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Gallery Photo
          </Button>
        </div>

        {loading ? (
          <Card className="p-8 text-center text-sm text-[#6B7280]">Loading gallery items...</Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card key={item.id} hoverable className="overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="aspect-[4/3] w-full bg-[#ECFDF5] overflow-hidden">
                    <img
                      src={resolveAssetUrl(item.image)}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="emerald">{item.category}</Badge>
                      <span className="font-mono text-xs text-[#6B7280]">{item.year}</span>
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-[#064E3B]">{item.title}</h3>
                    <p className="mt-1 text-xs text-[#4B5563] line-clamp-2">{item.caption}</p>
                  </div>
                </div>
                <div className="px-5 pb-4 flex justify-end">
                  <Button variant="outline" size="sm" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-red-600" />
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </PageTransition>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Gallery Photo"
        subtitle="Upload an image or paste an external photo URL"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Photo Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Onam Sadhya 2026"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="Festivals">Festivals</option>
              <option value="Culture">Culture</option>
              <option value="Sports">Sports</option>
              <option value="Education">Education</option>
              <option value="Welfare">Welfare</option>
            </Select>
            <Input
              label="Year"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
            />
          </div>
          <Textarea
            label="Caption"
            rows={2}
            value={form.caption}
            onChange={(e) => setForm({ ...form, caption: e.target.value })}
            placeholder="Brief description of the moment..."
          />
          <Input
            label="Image URL (Optional if uploading file)"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="https://..."
          />
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#047857]/30 bg-[#ECFDF5]/40 p-4 text-center cursor-pointer hover:bg-[#ECFDF5]/70 transition-colors">
            <UploadCloud className="h-6 w-6 text-[#047857] mb-1" />
            <span className="text-xs font-semibold text-[#064E3B]">
              {form.imageFile ? form.imageFile.name : 'Or upload image file (JPG/PNG/WebP)'}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setForm({ ...form, imageFile: e.target.files?.[0] || null })}
            />
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              <ImageIcon className="h-4 w-4" />
              {submitting ? 'Uploading...' : 'Publish Photo'}
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
