import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { clubInfo } from '@/data/clubData';
import { api, getApiErrorMessage } from '@/services/api';

export function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    topic: 'Membership Inquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      toast.error('Please fill in your name and message.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/inquiries', form);
      toast.success(res.data?.message || 'Message sent! Our Secretary desk will respond shortly.');
      setForm({ name: '', phone: '', topic: 'Membership Inquiry', message: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Contact PASC"
          title="Reach our club office, committee & ward helpdesk."
          description="Have questions about membership renewals, cultural event participation, or community sponsorships? Write to us directly."
        />

        <section className="py-16 bg-[#F8FAF9]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-5">
                <Card className="p-6 space-y-5">
                  <h2 className="text-xl font-bold text-[#064E3B]">Club Office Details</h2>
                  <div className="space-y-4 text-sm text-[#4B5563]">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#1F2937]">Address</p>
                        <p>{clubInfo.location}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]">
                        <Phone className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#1F2937]">Phone &amp; WhatsApp</p>
                        <p>{clubInfo.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]">
                        <Mail className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#1F2937]">Official Email</p>
                        <p>{clubInfo.email}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#1F2937]">Office Hours</p>
                        <p>Monday – Sunday: 5:00 PM to 8:30 PM</p>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="p-6 bg-gradient-to-br from-[#064E3B] to-[#047857] text-white border-none">
                  <p className="font-mono text-xs uppercase tracking-widest text-[#F3E5AB]">
                    Registration
                  </p>
                  <p className="mt-1 text-lg font-bold">{clubInfo.registrationNumber}</p>
                  <p className="mt-2 text-xs text-emerald-100/80 leading-relaxed">
                    Cash fee payments &amp; offline application forms are accepted daily at the
                    Reading Hall helpdesk.
                  </p>
                </Card>
              </div>

              <div className="lg:col-span-7">
                <Card className="p-6 sm:p-8">
                  <h2 className="text-xl font-bold text-[#064E3B]">Send a Message</h2>
                  <p className="mt-1 text-sm text-[#6B7280]">
                    Committee secretaries review inquiries every evening.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Your Name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g., Salman Faris"
                        required
                      />
                      <Input
                        label="Phone Number"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 98470 XXXXX"
                      />
                    </div>

                    <Select
                      label="Inquiry Topic"
                      value={form.topic}
                      onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    >
                      <option value="Membership Inquiry">Membership Inquiry</option>
                      <option value="Annual Fee / UPI Receipt">Annual Fee / UPI Receipt</option>
                      <option value="Cultural Event Participation">
                        Cultural Event Participation
                      </option>
                      <option value="Blood Donor / Welfare Support">
                        Blood Donor / Welfare Support
                      </option>
                    </Select>

                    <Textarea
                      label="Message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Write your message or question here..."
                      required
                    />

                    <div className="pt-2">
                      <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                        <Send className="h-4 w-4" />
                        {submitting ? 'Sending...' : 'Send Inquiry'}
                      </Button>
                    </div>
                  </form>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
