import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Save, ShieldCheck } from 'lucide-react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { clubInfo } from '@/data/clubData';
import { api, getApiErrorMessage } from '@/services/api';

export function SettingsPage() {
  const [settings, setSettings] = useState({
    clubName: clubInfo.fullName,
    malayalamName: clubInfo.malayalamSubtitle,
    annualFee: String(clubInfo.annualFee),
    upiId: 'pascparakkalmukku@okaxis',
    email: clubInfo.email,
    phone: clubInfo.phone,
    requireCommitteeApproval: true,
    enableDigitalQrCards: true,
    defaultLanguage: 'English + Malayalam',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => {
        const s = res.data?.data?.settings;
        if (s) {
          setSettings({
            clubName: s.clubName || clubInfo.fullName,
            malayalamName: s.malayalamName || clubInfo.malayalamSubtitle,
            annualFee: String(s.annualFee ?? clubInfo.annualFee),
            upiId: s.upiId || 'pascparakkalmukku@okaxis',
            email: s.email || clubInfo.email,
            phone: s.phone || clubInfo.phone,
            requireCommitteeApproval: s.requireCommitteeApproval ?? true,
            enableDigitalQrCards: s.enableDigitalQrCards ?? true,
            defaultLanguage: s.defaultLanguage || 'English + Malayalam',
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', {
        ...settings,
        annualFee: Number(settings.annualFee) || 300,
      });
      toast.success('Club platform settings saved successfully!');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <PageTransition className="space-y-6 max-w-4xl">
        <div>
          <h2 className="text-2xl font-extrabold text-[#064E3B]">Platform Settings</h2>
          <p className="text-sm text-[#6B7280]">
            Configure PASC club profile, ₹300 annual fee defaults, and governance preferences.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <Card className="p-6 space-y-4">
            <h3 className="text-base font-bold text-[#064E3B]">Club Identity &amp; Fee Policy</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Club Name"
                value={settings.clubName}
                onChange={(e) => setSettings({ ...settings, clubName: e.target.value })}
              />
              <Input
                label="Malayalam Subtitle"
                value={settings.malayalamName}
                onChange={(e) => setSettings({ ...settings, malayalamName: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Annual Fee (INR)"
                type="number"
                value={settings.annualFee}
                onChange={(e) => setSettings({ ...settings, annualFee: e.target.value })}
              />
              <Input
                label="Official UPI ID"
                value={settings.upiId}
                onChange={(e) => setSettings({ ...settings, upiId: e.target.value })}
              />
              <Select
                label="Interface Language"
                value={settings.defaultLanguage}
                onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
              >
                <option value="English + Malayalam">English + Malayalam</option>
                <option value="English Only">English Only</option>
              </Select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Office Email"
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              />
              <Input
                label="Helpdesk Phone"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              />
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <h3 className="text-base font-bold text-[#064E3B]">Workflow &amp; Accessibility</h3>
            <label className="flex items-center justify-between gap-4 rounded-xl border border-[#E5ECE9] bg-[#F8FAF9] p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#1F2937]">
                  Require Executive Committee Approval
                </p>
                <p className="text-xs text-[#6B7280]">
                  New registrations enter Pending status until reviewed in Member Management.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.requireCommitteeApproval}
                onChange={(e) =>
                  setSettings({ ...settings, requireCommitteeApproval: e.target.checked })
                }
                className="h-4 w-4 accent-[#047857]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 rounded-xl border border-[#E5ECE9] bg-[#F8FAF9] p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-[#1F2937]">
                  Issue Digital QR Member Cards
                </p>
                <p className="text-xs text-[#6B7280]">
                  Automatically generate QR pass previews for approved members.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableDigitalQrCards}
                onChange={(e) =>
                  setSettings({ ...settings, enableDigitalQrCards: e.target.checked })
                }
                className="h-4 w-4 accent-[#047857]"
              />
            </label>

            <div className="flex items-center gap-2 text-xs text-[#047857] bg-[#ECFDF5] rounded-xl p-3">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>
                Motion accessibility (`prefers-reduced-motion`) is automatically honored across all
                animations.
              </span>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="lg" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </form>
      </PageTransition>
    </AdminLayout>
  );
}
