import React, { useState } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  Link2,
  MapPin,
  Plus,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest } from '../../services/api';
import Avatar from '../../components/shared/Avatar';
import RadialRing from '../../components/shared/RadialRing';

const AVATAR_CHOICES = ['indigo', 'emerald', 'amber', 'rose', 'sky', 'violet'];

export default function EmployeeProfilePage() {
  const { user, setUser } = useAuth();
  const { addToast } = useToast();

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    designation: user?.designation || '',
    location: user?.location || '',
    workMode: user?.workMode || 'Hybrid',
    bio: user?.bio || '',
    address: user?.address || '',
    bankAccountLast4: user?.bankAccountLast4 || '',
    avatarColor: user?.avatarColor || 'indigo',
    skills: user?.skills || [],
    education: {
      degree: user?.education?.degree || '',
      institution: user?.education?.institution || '',
      graduationYear: user?.education?.graduationYear || '',
    },
    emergencyContact: {
      name: user?.emergencyContact?.name || '',
      relation: user?.emergencyContact?.relation || '',
      phone: user?.emergencyContact?.phone || '',
    },
    socialLinks: {
      linkedin: user?.socialLinks?.linkedin || '',
      github: user?.socialLinks?.github || '',
      portfolio: user?.socialLinks?.portfolio || '',
    },
    certifications: user?.certifications || [],
  });

  const [newSkill, setNewSkill] = useState('');
  const [newCert, setNewCert] = useState({ title: '', issuer: '', year: '' });
  const [saving, setSaving] = useState(false);

  const addSkill = () => {
    const clean = newSkill.trim();
    if (!clean || form.skills.includes(clean)) return;
    setForm((prev) => ({ ...prev, skills: [...prev.skills, clean] }));
    setNewSkill('');
  };

  const removeSkill = (skill) => {
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const addCert = () => {
    if (!newCert.title.trim()) return;
    setForm((prev) => ({ ...prev, certifications: [...prev.certifications, { ...newCert }] }));
    setNewCert({ title: '', issuer: '', year: '' });
  };

  const removeCert = (idx) => {
    setForm((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest('/employee/profile', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setUser(res.user);
      addToast('Your profile and personal details have been updated!');
    } catch (err) {
      addToast(err.message || 'Could not save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Profile Banner & Completeness */}
      <div className="rounded-3xl border border-slate-300 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={form.fullName} color={form.avatarColor} size="xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-slate-900">{form.fullName}</h2>
                <span className="font-mono-code rounded-md border border-teal-400 bg-teal-100 px-2 py-0.5 text-xs font-extrabold text-teal-950">
                  {user?.employeeCode}
                </span>
              </div>
              <p className="text-sm text-slate-500">
                {user?.email} · {user?.department}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Theme Accent:</span>
                {AVATAR_CHOICES.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, avatarColor: color }))}
                    className={`h-5 w-5 rounded-full border-2 transition ${
                      color === 'indigo'
                        ? 'bg-indigo-600'
                        : color === 'emerald'
                        ? 'bg-emerald-500'
                        : color === 'amber'
                        ? 'bg-amber-500'
                        : color === 'rose'
                        ? 'bg-rose-500'
                        : color === 'sky'
                        ? 'bg-sky-500'
                        : 'bg-violet-600'
                    } ${form.avatarColor === color ? 'border-slate-900 scale-110' : 'border-white'}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <RadialRing
              value={user?.profileCompletion ?? 70}
              size={76}
              strokeWidth={7}
              color="#0f766e"
              label={`${user?.profileCompletion ?? 70}%`}
              sublabel="Ready"
            />

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#071E22] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-teal-900 disabled:opacity-60"
            >
              <Save className="h-4 w-4 text-teal-300" />
              {saving ? 'Saving…' : 'Save Details'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Core Info, Skills, Education, Certs */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-950">
              <User className="h-4.5 w-4.5 text-teal-700" />
              Personal &amp; Role Information
            </h3>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">Designation / Role</label>
                <input
                  type="text"
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">Phone Number</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98xxx xxxxx"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">Work Mode</label>
                <select
                  value={form.workMode}
                  onChange={(e) => setForm({ ...form, workMode: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">City / Office Hub</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Bengaluru HQ"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">Residential Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street, City, Postal Code"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Professional Bio &amp; Summary
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Share your core focus areas, achievements, and current projects..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Skills & Certifications */}
          <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-950">
              <Award className="h-4.5 w-4.5 text-teal-700" />
              Skills &amp; Credentials
            </h3>

            <div className="mt-4">
              <label className="block text-xs font-semibold uppercase text-slate-500">Skills Matrix</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {form.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="text-indigo-500 hover:text-rose-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="Add a skill (e.g. TypeScript, Product Strategy)"
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Certifications
              </label>
              <div className="mt-2 space-y-2">
                {form.certifications.map((cert, idx) => (
                  <div
                    key={`${cert.title}-${idx}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">{cert.title}</span>
                      <span className="ml-2 text-xs text-slate-500">
                        {cert.issuer} {cert.year && `· ${cert.year}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCert(idx)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={newCert.title}
                  onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                  placeholder="Certification Name"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none sm:col-span-5"
                />
                <input
                  type="text"
                  value={newCert.issuer}
                  onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                  placeholder="Issuer (e.g. AWS)"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none sm:col-span-4"
                />
                <input
                  type="text"
                  value={newCert.year}
                  onChange={(e) => setNewCert({ ...newCert, year: e.target.value })}
                  placeholder="Year"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none sm:col-span-2"
                />
                <button
                  type="button"
                  onClick={addCert}
                  className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:col-span-1"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Education */}
          <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-950">
              <GraduationCap className="h-4.5 w-4.5 text-blue-700" />
              Education Background
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">Degree</label>
                <input
                  type="text"
                  value={form.education.degree}
                  onChange={(e) =>
                    setForm({ ...form, education: { ...form.education, degree: e.target.value } })
                  }
                  placeholder="B.Tech CS"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">Institution</label>
                <input
                  type="text"
                  value={form.education.institution}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      education: { ...form.education, institution: e.target.value },
                    })
                  }
                  placeholder="University / College"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">Graduation Year</label>
                <input
                  type="text"
                  value={form.education.graduationYear}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      education: { ...form.education, graduationYear: e.target.value },
                    })
                  }
                  placeholder="2021"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Admin-Managed Employment Record, Emergency Contact, Links */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-800 bg-[#062326] p-6 text-white shadow-md">
            <h3 className="flex items-center gap-2 font-display text-sm font-extrabold uppercase tracking-wider text-teal-300">
              <Building2 className="h-4 w-4" />
              Company HR Record (Admin Verified)
            </h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-slate-400">Employee ID</dt>
                <dd className="font-mono-code font-semibold">{user?.employeeCode}</dd>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-slate-400">Department</dt>
                <dd className="font-semibold">{user?.department}</dd>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-slate-400">Reporting Lead</dt>
                <dd className="font-semibold">{user?.managerName}</dd>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-slate-400">Employment</dt>
                <dd className="font-semibold">{user?.employmentType}</dd>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <dt className="text-slate-400">Salary Band</dt>
                <dd className="font-semibold text-emerald-300">{user?.salaryBand}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Joined</dt>
                <dd className="font-semibold">
                  {user?.joiningDate ? new Date(user.joiningDate).toLocaleDateString() : '—'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-950">
              <HeartHandshake className="h-4.5 w-4.5 text-rose-600" />
              Emergency Contact
            </h3>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={form.emergencyContact.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    emergencyContact: { ...form.emergencyContact, name: e.target.value },
                  })
                }
                placeholder="Contact Full Name"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={form.emergencyContact.relation}
                onChange={(e) =>
                  setForm({
                    ...form,
                    emergencyContact: { ...form.emergencyContact, relation: e.target.value },
                  })
                }
                placeholder="Relationship (e.g. Spouse / Parent)"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={form.emergencyContact.phone}
                onChange={(e) =>
                  setForm({
                    ...form,
                    emergencyContact: { ...form.emergencyContact, phone: e.target.value },
                  })
                }
                placeholder="Emergency Phone"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-slate-950">
              <Link2 className="h-4.5 w-4.5 text-blue-700" />
              Links &amp; Payroll Last-4
            </h3>
            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={form.socialLinks.linkedin}
                onChange={(e) =>
                  setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })
                }
                placeholder="LinkedIn URL"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={form.socialLinks.github}
                onChange={(e) =>
                  setForm({ ...form, socialLinks: { ...form.socialLinks, github: e.target.value } })
                }
                placeholder="GitHub URL"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={form.socialLinks.portfolio}
                onChange={(e) =>
                  setForm({ ...form, socialLinks: { ...form.socialLinks, portfolio: e.target.value } })
                }
                placeholder="Portfolio / Website URL"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
              />
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500">
                  Payroll Account (Last 4 digits)
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={form.bankAccountLast4}
                  onChange={(e) => setForm({ ...form, bankAccountLast4: e.target.value })}
                  placeholder="4821"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono-code text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Profile Sync Enabled
            </div>
            <p className="mt-1 text-emerald-800/85">
              Changes saved here immediately sync with the Admin Directory and Annual Recognition profile card.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
