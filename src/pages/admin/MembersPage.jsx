import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Eye, Plus, QrCode, Search, X } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { adminMembers } from '@/data/adminData';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const statusFilters = ['All', 'Approved', 'Pending', 'Rejected'];

const statusBadgeVariant = {
  Approved: 'success',
  Pending: 'warning',
  Rejected: 'danger',
};

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

export function MembersPage() {
  const [members, setMembers] = useState(adminMembers);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedMember, setSelectedMember] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newMember, setNewMember] = useState({
    name: '',
    phone: '',
    email: '',
    ward: 'Ward 2 - Central',
    wing: 'Arts & Cultural Wing',
    feeStatus: 'Paid',
  });

  const filtered = members.filter((m) => {
    const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      m.name.toLowerCase().includes(q) ||
      m.id.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      m.ward.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const updateStatus = (id, status) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    if (selectedMember?.id === id) {
      setSelectedMember((prev) => ({ ...prev, status }));
    }
    toast.success(`Member marked as ${status}.`);
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMember.name.trim() || !newMember.phone.trim()) {
      toast.error('Name and phone number are required.');
      return;
    }
    const created = {
      id: `PASC-2026-${String(members.length + 11).padStart(3, '0')}`,
      name: newMember.name.trim(),
      phone: newMember.phone.trim(),
      email: newMember.email.trim() || 'member@pasc.org',
      ward: newMember.ward,
      wing: newMember.wing,
      joinedAt: new Date().toISOString().slice(0, 10),
      status: 'Approved',
      feeStatus: newMember.feeStatus,
      role: 'Member',
    };
    setMembers((prev) => [created, ...prev]);
    setAddModalOpen(false);
    setNewMember({
      name: '',
      phone: '',
      email: '',
      ward: 'Ward 2 - Central',
      wing: 'Arts & Cultural Wing',
      feeStatus: 'Paid',
    });
    toast.success(`${created.name} added to member directory!`);
  };

  return (
    <AdminLayout>
      <PageTransition className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#064E3B]">Member Directory</h2>
            <p className="text-sm text-[#6B7280]">
              Review applications, approve memberships, and inspect digital QR passes.
            </p>
          </div>
          <Button variant="primary" onClick={() => setAddModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Member
          </Button>
        </div>

        {/* Search & Filter Bar */}
        <Card className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {statusFilters.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  statusFilter === st
                    ? 'bg-[#047857] text-white'
                    : 'bg-[#F8FAF9] text-[#4B5563] border border-[#E5ECE9] hover:border-[#047857]/40'
                )}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#9CA3AF]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ID, phone..."
              className="pl-10"
            />
          </div>
        </Card>

        {/* Members Table */}
        <Table>
          <TableHeader>
            <tr>
              <TableHead>Member</TableHead>
              <TableHead>Ward &amp; Wing</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>₹300 Fee</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {filtered.map((m) => (
              <TableRow key={m.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-xs font-bold text-[#047857] ring-1 ring-[#047857]/15">
                      {getInitials(m.name)}
                    </div>
                    <div>
                      <p className="font-semibold text-[#1F2937]">{m.name}</p>
                      <p className="font-mono text-[11px] text-[#6B7280]">
                        {m.id} • {m.phone}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <p className="text-sm font-medium text-[#1F2937]">{m.ward}</p>
                  <p className="text-xs text-[#6B7280]">{m.wing}</p>
                </TableCell>
                <TableCell className="text-xs text-[#6B7280]">{formatDate(m.joinedAt)}</TableCell>
                <TableCell>
                  <Badge variant={m.feeStatus === 'Paid' ? 'emerald' : 'warning'}>
                    {m.feeStatus}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={statusBadgeVariant[m.status]} dot>
                    {m.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedMember(m)}
                      title="View Member Details"
                      className="rounded-lg border border-[#E5ECE9] p-1.5 text-[#374151] hover:bg-[#ECFDF5] hover:text-[#047857] cursor-pointer"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    {m.status !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(m.id, 'Approved')}
                        title="Approve Member"
                        className="rounded-lg bg-[#047857] p-1.5 text-white hover:bg-[#064E3B] cursor-pointer"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                    {m.status !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => updateStatus(m.id, 'Rejected')}
                        title="Reject Member"
                        className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </PageTransition>

      {/* View Member Detail & QR Card Modal */}
      <Modal
        open={Boolean(selectedMember)}
        onClose={() => setSelectedMember(null)}
        title="Member Profile & Digital Pass"
        subtitle={selectedMember?.id}
      >
        {selectedMember && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-[#022C22] to-[#047857] p-5 text-white">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D4AF37] text-sm font-extrabold text-[#022C22]">
                  {getInitials(selectedMember.name)}
                </div>
                <div>
                  <p className="font-bold text-base">{selectedMember.name}</p>
                  <p className="font-mono text-xs text-[#F3E5AB]">{selectedMember.id}</p>
                  <p className="text-xs text-emerald-100/80">{selectedMember.ward}</p>
                </div>
              </div>
              <div className="rounded-xl bg-white p-1.5 text-[#064E3B]">
                <QrCode className="h-10 w-10" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-xs text-[#6B7280]">Phone</p>
                <p className="font-semibold text-[#1F2937]">{selectedMember.phone}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-xs text-[#6B7280]">Email</p>
                <p className="font-semibold text-[#1F2937] truncate">{selectedMember.email}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-xs text-[#6B7280]">Club Wing</p>
                <p className="font-semibold text-[#1F2937]">{selectedMember.wing}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-xs text-[#6B7280]">Status</p>
                <Badge variant={statusBadgeVariant[selectedMember.status]} dot className="mt-1">
                  {selectedMember.status}
                </Badge>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              {selectedMember.status !== 'Approved' && (
                <Button variant="primary" size="sm" onClick={() => updateStatus(selectedMember.id, 'Approved')}>
                  Approve Member
                </Button>
              )}
              {selectedMember.status !== 'Rejected' && (
                <Button variant="danger" size="sm" onClick={() => updateStatus(selectedMember.id, 'Rejected')}>
                  Reject
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Add Member Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Club Member"
        subtitle="Directly onboard an approved PASC member"
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <Input
            label="Full Name"
            value={newMember.name}
            onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
            placeholder="e.g., Harish Kumar N."
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone Number"
              value={newMember.phone}
              onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
              placeholder="+91 98470 XXXXX"
              required
            />
            <Input
              label="Email"
              type="email"
              value={newMember.email}
              onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
              placeholder="member@example.com"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Ward"
              value={newMember.ward}
              onChange={(e) => setNewMember({ ...newMember, ward: e.target.value })}
            >
              <option value="Ward 1 - Market">Ward 1 - Market</option>
              <option value="Ward 2 - Central">Ward 2 - Central</option>
              <option value="Ward 3 - South">Ward 3 - South</option>
              <option value="Ward 4 - East">Ward 4 - East</option>
              <option value="Ward 5 - West">Ward 5 - West</option>
              <option value="Ward 6 - North">Ward 6 - North</option>
            </Select>
            <Select
              label="2026 Fee Status"
              value={newMember.feeStatus}
              onChange={(e) => setNewMember({ ...newMember, feeStatus: e.target.value })}
            >
              <option value="Paid">Paid (₹300)</option>
              <option value="Pending">Pending</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Member
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}
