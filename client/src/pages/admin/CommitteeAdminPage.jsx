import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Award, Phone, Plus, Shield, Trash2 } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { PageTransition, StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { api, getApiErrorMessage } from '@/services/api';
import { cn } from '@/utils/cn';

export function CommitteeAdminPage() {
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [termFilter, setTermFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    role: 'Wing Convener',
    term: '2025–2027',
    phone: '',
    ward: 'Ward 2 - Central',
    wing: 'Arts & Culture',
    responsibilities: '',
  });

  const loadCommittee = async () => {
    setLoading(true);
    try {
      const res = await api.get('/committee');
      setRoster(res.data?.data?.committee || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCommittee();
  }, []);

  const filtered =
    termFilter === 'All' ? roster : roster.filter((c) => c.term === termFilter);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Please enter the committee member name.');
      return;
    }
    try {
      const res = await api.post('/committee', form);
      setRoster((prev) => [res.data.data.member, ...prev]);
      setModalOpen(false);
      setForm({
        name: '',
        role: 'Wing Convener',
        term: '2025–2027',
        phone: '',
        ward: 'Ward 2 - Central',
        wing: 'Arts & Culture',
        responsibilities: '',
      });
      toast.success('Committee office bearer added!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/committee/${id}`);
      setRoster((prev) => prev.filter((c) => c.id !== id));
      toast.success('Committee member removed.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">Committee Management</h2>
            <p className="text-sm text-[#6B7280]">
              Manage elected office bearers, wing conveners, and governance terms.
            </p>
          </div>
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Assign Committee Role
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', '2025–2027', '2023–2025'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTermFilter(t)}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                termFilter === t
                  ? 'bg-[#047857] text-white'
                  : 'bg-white text-[#4B5563] border border-[#E5ECE9]'
              )}
            >
              {t === 'All' ? 'All Terms' : `Term ${t}`}
            </button>
          ))}
        </div>

        {loading ? (
          <Card className="p-8 text-center text-sm text-[#6B7280]">Loading committee roster...</Card>
        ) : (
          <StaggerGrid className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((c) => {
              const isExecutive = ['President', 'General Secretary', 'Treasurer'].includes(c.role);
              return (
                <StaggerItem key={c.id}>
                  <Card hoverable className={cn('h-full p-6 flex flex-col justify-between', isExecutive && 'border-[#D4AF37]/40')}>
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'flex h-12 w-12 items-center justify-center rounded-xl font-bold text-sm',
                              isExecutive
                                ? 'bg-[#064E3B] text-[#F3E5AB] ring-1 ring-[#D4AF37]/50'
                                : 'bg-[#ECFDF5] text-[#047857]'
                            )}
                          >
                            {c.initials}
                          </div>
                          <div>
                            <h3 className="font-bold text-[#1F2937]">{c.name}</h3>
                            <p className="text-xs text-[#6B7280]">{c.wing}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isExecutive ? (
                            <Award className="h-5 w-5 text-[#D4AF37]" />
                          ) : (
                            <Shield className="h-4 w-4 text-[#047857]" />
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id)}
                            title="Remove position"
                            className="rounded-lg p-1 text-red-500 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <Badge variant={isExecutive ? 'gold' : 'emerald'}>{c.role}</Badge>
                        <Badge variant="neutral">{c.term}</Badge>
                        <Badge variant={c.status === 'Active' ? 'success' : 'neutral'}>
                          {c.status}
                        </Badge>
                      </div>

                      <p className="mt-3 text-sm text-[#4B5563] leading-relaxed">
                        {c.responsibilities}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#E5ECE9] flex items-center justify-between text-xs text-[#6B7280]">
                      <span>{c.ward}</span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-[#047857]" />
                        {c.phone}
                      </span>
                    </div>
                  </Card>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        )}
      </PageTransition>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Assign Committee Position"
        subtitle="Add an office bearer or wing convener"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="Member Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Rafeeq Ahmed K."
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Role / Designation"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
            <Select
              label="Term"
              value={form.term}
              onChange={(e) => setForm({ ...form, term: e.target.value })}
            >
              <option value="2025–2027">2025–2027</option>
              <option value="2023–2025">2023–2025</option>
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98470 XXXXX"
            />
            <Input
              label="Wing"
              value={form.wing}
              onChange={(e) => setForm({ ...form, wing: e.target.value })}
            />
          </div>
          <Textarea
            label="Key Responsibilities"
            value={form.responsibilities}
            onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
            rows={3}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Position
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
