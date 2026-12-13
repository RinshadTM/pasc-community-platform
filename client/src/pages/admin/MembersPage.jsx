import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Edit3, Eye, Plus, Power, QrCode, Search, Trash2, X } from 'lucide-react';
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
import { api, getApiErrorMessage } from '@/services/api';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const statusFilters = ['All', 'Approved', 'Pending', 'Rejected'];

const statusBadgeVariant = {
  Approved: 'success',
  Pending: 'warning',
  Rejected: 'danger',
};

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

export function MembersPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedMember, setSelectedMember] = useState(null);
  const [digitalIdData, setDigitalIdData] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState(null);

  const [newMember, setNewMember] = useState({
    name: '',
    phone: '',
    email: '',
    ward: 'Ward 2 - Central',
    wing: 'Arts & Cultural Wing',
    feeStatus: 'Paid',
    paymentMethod: 'Cash',
  });

  const loadMembers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/members');
      setMembers(res.data?.data?.members || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to fetch members.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const openMemberDetail = async (member) => {
    setSelectedMember(member);
    setDigitalIdData(null);
    if (member.status === 'Approved' && member.isActive) {
      try {
        const res = await api.get(`/members/${member.mongoId}/digital-id`);
        setDigitalIdData(res.data?.data?.digitalId || null);
      } catch {
        setDigitalIdData(null);
      }
    }
  };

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

  const updateStatus = async (member, status) => {
    try {
      const res = await api.patch(`/members/${member.mongoId}/status`, { status });
      const updated = res.data?.data?.member;
      setMembers((prev) => prev.map((m) => (m.mongoId === member.mongoId ? updated : m)));
      if (selectedMember?.mongoId === member.mongoId) {
        await openMemberDetail(updated);
      }
      toast.success(`Member marked as ${status}.`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleToggleActive = async (member) => {
    try {
      const res = await api.patch(`/members/${member.mongoId}/active`, {
        isActive: !member.isActive,
      });
      const updated = res.data?.data?.member;
      setMembers((prev) => prev.map((m) => (m.mongoId === member.mongoId ? updated : m)));
      if (selectedMember?.mongoId === member.mongoId) {
        await openMemberDetail(updated);
      }
      toast.success(res.data?.message || 'Member status updated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDeleteMember = async (member) => {
    if (!window.confirm(`Delete member ${member.name} (${member.id})?`)) return;
    try {
      await api.delete(`/members/${member.mongoId}`);
      setMembers((prev) => prev.filter((m) => m.mongoId !== member.mongoId));
      if (selectedMember?.mongoId === member.mongoId) {
        setSelectedMember(null);
      }
      toast.success('Member deleted.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMember.name.trim() || !newMember.phone.trim()) {
      toast.error('Name and phone number are required.');
      return;
    }
    try {
      const res = await api.post('/members', newMember);
      const created = res.data?.data?.member;
      setMembers((prev) => [created, ...prev]);
      setAddModalOpen(false);
      setNewMember({
        name: '',
        phone: '',
        email: '',
        ward: 'Ward 2 - Central',
        wing: 'Arts & Cultural Wing',
        feeStatus: 'Paid',
        paymentMethod: 'Cash',
      });
      toast.success(`${created.name} added to member directory!`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editForm) return;
    try {
      const res = await api.put(`/members/${editForm.mongoId}`, {
        name: editForm.name,
        phone: editForm.phone,
        email: editForm.email,
        ward: editForm.ward,
        wing: editForm.wing,
        clubRole: editForm.clubRole,
      });
      const updated = res.data?.data?.member;
      setMembers((prev) => prev.map((m) => (m.mongoId === editForm.mongoId ? updated : m)));
      if (selectedMember?.mongoId === editForm.mongoId) {
        setSelectedMember(updated);
      }
      setEditModalOpen(false);
      toast.success('Member details updated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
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
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-sm text-[#6B7280] py-8">
                  Loading members...
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-sm text-[#6B7280] py-8">
                  No members match your filters.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((m) => (
                <TableRow key={m.mongoId}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-xs font-bold text-[#047857] ring-1 ring-[#047857]/15">
                        {getInitials(m.name)}
                      </div>
                      <div>
                        <p className="font-semibold text-[#1F2937]">
                          {m.name} {!m.isActive && <span className="text-xs text-red-600">(Inactive)</span>}
                        </p>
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
                        onClick={() => openMemberDetail(m)}
                        title="View Member Details"
                        className="rounded-lg border border-[#E5ECE9] p-1.5 text-[#374151] hover:bg-[#ECFDF5] hover:text-[#047857] cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditForm({ ...m });
                          setEditModalOpen(true);
                        }}
                        title="Edit Member"
                        className="rounded-lg border border-[#E5ECE9] p-1.5 text-[#374151] hover:bg-[#ECFDF5] hover:text-[#047857] cursor-pointer"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      {m.status !== 'Approved' && (
                        <button
                          type="button"
                          onClick={() => updateStatus(m, 'Approved')}
                          title="Approve Member"
                          className="rounded-lg bg-[#047857] p-1.5 text-white hover:bg-[#064E3B] cursor-pointer"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      )}
                      {m.status !== 'Rejected' && (
                        <button
                          type="button"
                          onClick={() => updateStatus(m, 'Rejected')}
                          title="Reject Member"
                          className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100 cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteMember(m)}
                        title="Delete Member"
                        className="rounded-lg border border-[#E5ECE9] p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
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
                {digitalIdData?.verificationUrl ? (
                  <QRCodeSVG
                    value={digitalIdData.verificationUrl}
                    size={56}
                    fgColor="#064E3B"
                    bgColor="#FFFFFF"
                  />
                ) : (
                  <QrCode className="h-10 w-10" />
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-xs text-[#6B7280]">Phone</p>
                <p className="font-semibold text-[#1F2937]">{selectedMember.phone}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-xs text-[#6B7280]">Email</p>
                <p className="font-semibold text-[#1F2937] truncate">{selectedMember.email || '—'}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-xs text-[#6B7280]">Club Wing</p>
                <p className="font-semibold text-[#1F2937]">{selectedMember.wing}</p>
              </div>
              <div className="rounded-xl bg-[#F8FAF9] p-3 border border-[#E5ECE9]">
                <p className="text-xs text-[#6B7280]">Status</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <Badge variant={statusBadgeVariant[selectedMember.status]} dot>
                    {selectedMember.status}
                  </Badge>
                  {!selectedMember.isActive && <Badge variant="danger">Inactive</Badge>}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <Button variant="outline" size="sm" onClick={() => handleToggleActive(selectedMember)}>
                <Power className="h-3.5 w-3.5" />
                {selectedMember.isActive ? 'Deactivate' : 'Activate'}
              </Button>
              {selectedMember.status !== 'Approved' && (
                <Button variant="primary" size="sm" onClick={() => updateStatus(selectedMember, 'Approved')}>
                  Approve Member
                </Button>
              )}
              {selectedMember.status !== 'Rejected' && (
                <Button variant="danger" size="sm" onClick={() => updateStatus(selectedMember, 'Rejected')}>
                  Reject
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Member Modal */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Member Details"
        subtitle={editForm?.id}
      >
        {editForm && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <Input
              label="Full Name"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone Number"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                required
              />
              <Input
                label="Email"
                type="email"
                value={editForm.email || ''}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Ward"
                value={editForm.ward}
                onChange={(e) => setEditForm({ ...editForm, ward: e.target.value })}
              >
                <option value="Ward 1 - Market">Ward 1 - Market</option>
                <option value="Ward 2 - Central">Ward 2 - Central</option>
                <option value="Ward 3 - South">Ward 3 - South</option>
                <option value="Ward 4 - East">Ward 4 - East</option>
                <option value="Ward 5 - West">Ward 5 - West</option>
                <option value="Ward 6 - North">Ward 6 - North</option>
              </Select>
              <Select
                label="Club Wing"
                value={editForm.wing}
                onChange={(e) => setEditForm({ ...editForm, wing: e.target.value })}
              >
                <option value="Arts & Cultural Wing">Arts &amp; Cultural Wing</option>
                <option value="Youth Sports Wing">Youth Sports Wing</option>
                <option value="Library & Literacy">Library &amp; Literacy</option>
                <option value="Social Welfare & Care">Social Welfare &amp; Care</option>
              </Select>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="ghost" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Changes
              </Button>
            </div>
          </form>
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
