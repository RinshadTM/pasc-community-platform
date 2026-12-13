import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bell, Pin, Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { api, getApiErrorMessage } from '@/services/api';
import { formatDate } from '@/utils/formatters';

export function AnnouncementsAdminPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'General',
    content: '',
    pinned: false,
    isPublished: true,
  });

  const loadAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/announcements?includeUnpublished=true');
      setItems(res.data?.data?.announcements || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required.');
      return;
    }
    try {
      const res = await api.post('/announcements', form);
      setItems((prev) => [res.data.data.announcement, ...prev]);
      setModalOpen(false);
      setForm({ title: '', category: 'General', content: '', pinned: false, isPublished: true });
      toast.success('Announcement published!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const togglePublish = async (item) => {
    try {
      const res = await api.put(`/announcements/${item.id}`, { isPublished: !item.isPublished });
      setItems((prev) => prev.map((a) => (a.id === item.id ? res.data.data.announcement : a)));
      toast.success('Announcement visibility updated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/announcements/${id}`);
      setItems((prev) => prev.filter((a) => a.id !== id));
      toast.success('Announcement deleted.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">Announcements &amp; Notices</h2>
            <p className="text-sm text-[#6B7280]">
              Publish official club circulars, event updates, and urgent community notices.
            </p>
          </div>
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            New Announcement
          </Button>
        </div>

        {loading ? (
          <Card className="p-8 text-center text-sm text-[#6B7280]">Loading announcements...</Card>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.id} hoverable className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={item.category === 'Urgent' ? 'danger' : 'emerald'}>
                        {item.category}
                      </Badge>
                      <Badge variant={item.isPublished ? 'success' : 'neutral'} dot>
                        {item.isPublished ? 'Published' : 'Hidden'}
                      </Badge>
                      {item.pinned && (
                        <Badge variant="gold">
                          <Pin className="h-3 w-3" /> Pinned
                        </Badge>
                      )}
                      <span className="text-xs text-[#6B7280]">
                        {formatDate(item.publishedAt || item.createdAt)}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#064E3B] flex items-center gap-2">
                      <Bell className="h-4 w-4 text-[#047857]" />
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#4B5563] leading-relaxed">{item.content}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => togglePublish(item)}>
                      {item.isPublished ? 'Hide' : 'Publish'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(item.id)}>
                      <Trash2 className="h-3.5 w-3.5 text-red-600" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </PageTransition>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Publish Club Announcement"
        subtitle="Share a notice with members and public visitors"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Announcement Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Annual General Body Meeting Notice"
            required
          />
          <Select
            label="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="General">General</option>
            <option value="Event">Event</option>
            <option value="Governance">Governance</option>
            <option value="Welfare">Welfare</option>
            <option value="Urgent">Urgent</option>
          </Select>
          <Textarea
            label="Message Content"
            rows={4}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="Write the full circular or announcement..."
            required
          />
          <label className="flex items-center gap-2 text-xs font-medium text-[#374151] cursor-pointer">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
              className="h-4 w-4 accent-[#047857]"
            />
            Pin this announcement to the top
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Publish Notice
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
