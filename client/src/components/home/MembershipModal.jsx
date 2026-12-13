import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { clubInfo } from '@/data/clubData';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/services/api';

const initialForm = {
  fullName: '',
  phone: '',
  email: '',
  password: '',
  ward: 'Ward 1 - Market',
  paymentMethod: 'UPI',
  interest: 'Arts & Cultural Wing',
  notes: '',
};

export function MembershipModal({ open, onClose }) {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.password) {
      toast.error('Please enter your full name, phone number, and password.');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await register({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        password: form.password,
        ward: form.ward,
        wing: form.interest,
        paymentMethod: form.paymentMethod,
        notes: form.notes.trim(),
      });
      toast.success(
        `Application ${result.applicationRef} received! Pending committee approval.`
      );
      setForm(initialForm);
      onClose?.();
      navigate('/member');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="PASC Membership Application"
      subtitle={`Annual Subscription: ₹${clubInfo.annualFee} • Parakkalmukku Arts & Cultural Club`}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Full Name"
          name="fullName"
          value={form.fullName}
          onChange={handleChange}
          placeholder="e.g., Muhammed Rishad K."
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Phone / WhatsApp"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98470 XXXXX"
            required
          />
          <Select label="Ward / Locality" name="ward" value={form.ward} onChange={handleChange}>
            <option value="Ward 1 - Market">Ward 1 - Market</option>
            <option value="Ward 2 - Central">Ward 2 - Central</option>
            <option value="Ward 3 - South">Ward 3 - South</option>
            <option value="Ward 4 - East">Ward 4 - East</option>
            <option value="Ward 5 - West">Ward 5 - West</option>
            <option value="Ward 6 - North">Ward 6 - North</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Email (Optional)"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="name@example.com"
          />
          <Input
            label="Portal Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Min. 6 characters"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Preferred Wing"
            name="interest"
            value={form.interest}
            onChange={handleChange}
          >
            <option value="Arts & Cultural Wing">Arts &amp; Cultural Wing</option>
            <option value="Youth Sports Wing">Youth Sports Wing</option>
            <option value="Library & Literacy">Library &amp; Literacy</option>
            <option value="Social Welfare & Care">Social Welfare &amp; Care</option>
          </Select>
          <Select
            label="Fee Payment Preference"
            name="paymentMethod"
            value={form.paymentMethod}
            onChange={handleChange}
          >
            <option value="UPI">UPI (₹300 / Year)</option>
            <option value="Cash">Cash at Club Office (₹300)</option>
          </Select>
        </div>

        <Textarea
          label="Skills or Community Notes (Optional)"
          name="notes"
          value={form.notes}
          onChange={handleChange}
          placeholder="Tell us if you'd like to volunteer for Kalotsavam, sports, or blood donor drives..."
          rows={3}
        />

        <div className="flex items-start gap-2.5 rounded-xl bg-[#ECFDF5] p-3 text-xs text-[#064E3B]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#047857] mt-0.5" />
          <span>
            Applications enter Pending status until verified by the PASC Executive Committee. Once
            approved, your Digital QR ID card activates in the Member Portal.
          </span>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Application'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
