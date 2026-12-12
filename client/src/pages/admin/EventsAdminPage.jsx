import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, MapPin, Plus, Users } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { adminEventsList } from '@/data/adminData';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export function EventsAdminPage() {
  const [events, setEvents] = useState(adminEventsList);
  const [filter, setFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Cultural Festival',
    date: '2027-02-18',
    time: '5:00 PM – 8:00 PM',
    venue: 'PASC Auditorium',
    capacity: 150,
    budget: 10000,
    organizer: 'Executive Committee',
  });

  const filtered = filter === 'All' ? events : events.filter((e) => e.status === filter);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Please enter an event title.');
      return;
    }
    setEvents((prev) => [
      {
        id: `ev-${Date.now()}`,
        ...form,
        capacity: Number(form.capacity),
        budget: Number(form.budget),
        registrations: 0,
        status: 'Upcoming',
      },
      ...prev,
    ]);
    setModalOpen(false);
    toast.success(`Event "${form.title}" created!`);
  };

  const toggleStatus = (id) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === id
          ? { ...ev, status: ev.status === 'Upcoming' ? 'Completed' : 'Upcoming' }
          : ev
      )
    );
    toast.success('Event status updated.');
  };

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">Events Management</h2>
            <p className="text-sm text-[#6B7280]">
              Schedule programs, monitor capacity, and manage event budgets.
            </p>
          </div>
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Event
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Upcoming', 'Completed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={cn(
                'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                filter === st
                  ? 'bg-[#047857] text-white'
                  : 'bg-white text-[#4B5563] border border-[#E5ECE9]'
              )}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((ev) => {
            const pct = Math.min(100, Math.round((ev.registrations / ev.capacity) * 100));
            return (
              <Card key={ev.id} hoverable className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="emerald">{ev.category}</Badge>
                      <Badge variant={ev.status === 'Upcoming' ? 'gold' : 'neutral'}>
                        {ev.status}
                      </Badge>
                    </div>
                    <h3 className="mt-2.5 text-lg font-bold text-[#064E3B]">{ev.title}</h3>
                  </div>
                  <span className="font-mono text-sm font-bold text-[#047857]">
                    {formatCurrency(ev.budget)}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-[#6B7280]">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-[#047857]" />
                    <span>
                      {formatDate(ev.date)} • {ev.time}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#047857]" />
                    <span>{ev.venue}</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-medium text-[#4B5563] mb-1.5">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-[#047857]" />
                      Registrations
                    </span>
                    <span className="font-mono">
                      {ev.registrations} / {ev.capacity} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#ECFDF5] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#047857]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E5ECE9]">
                  <span className="text-xs text-[#6B7280]">Lead: {ev.organizer}</span>
                  <Button variant="outline" size="sm" onClick={() => toggleStatus(ev.id)}>
                    Mark as {ev.status === 'Upcoming' ? 'Completed' : 'Upcoming'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </PageTransition>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule New Club Event"
        subtitle="Publish a program to the PASC calendar"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Event Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Monsoon Literary Evening"
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="Cultural Festival">Cultural Festival</option>
              <option value="Sports">Sports</option>
              <option value="Workshop">Workshop</option>
              <option value="Governance">Governance</option>
            </Select>
            <Input
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Venue"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
            />
            <Input
              label="Budget (₹)"
              type="number"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Event
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
