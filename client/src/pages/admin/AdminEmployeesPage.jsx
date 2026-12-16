import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Eye,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/shared/Avatar';
import Badge from '../../components/shared/Badge';
import SlideOverDrawer from '../../components/shared/SlideOverDrawer';

const DEPARTMENTS = [
  'All',
  'Engineering',
  'Design',
  'Product',
  'Sales & Growth',
  'Operations',
  'People & HR',
  'Finance',
];

export default function AdminEmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedEmp, setSelectedEmp] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    fullName: '',
    email: '',
    password: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    workMode: 'Hybrid',
    location: 'Bengaluru HQ',
    salaryBand: 'Band L3 · Core',
    skills: '',
  });
  const { addToast } = useToast();

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (deptFilter !== 'All') params.set('department', deptFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await apiRequest(`/admin/employees?${params.toString()}`);
      setEmployees(res.employees || []);
    } catch (err) {
      addToast(err.message || 'Failed to fetch employees', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, deptFilter, search, addToast]);

  useEffect(() => {
    const t = setTimeout(loadEmployees, 180);
    return () => clearTimeout(t);
  }, [loadEmployees]);

  const openInspector = (emp) => {
    setSelectedEmp(emp);
    setEditForm({
      fullName: emp.fullName,
      department: emp.department,
      designation: emp.designation,
      employmentType: emp.employmentType,
      workMode: emp.workMode,
      location: emp.location,
      managerName: emp.managerName,
      salaryBand: emp.salaryBand,
      approvalStatus: emp.approvalStatus,
    });
  };

  const handleApproval = async (id, approvalStatus) => {
    try {
      const res = await apiRequest(`/admin/employees/${id}/approval`, {
        method: 'PATCH',
        body: JSON.stringify({ approvalStatus }),
      });
      addToast(res.message);
      setSelectedEmp(null);
      loadEmployees();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest(`/admin/employees/${selectedEmp._id}`, {
        method: 'PUT',
        body: JSON.stringify(editForm),
      });
      addToast(res.message);
      setSelectedEmp(null);
      loadEmployees();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Remove ${emp.fullName} and all associated records?`)) return;
    try {
      const res = await apiRequest(`/admin/employees/${emp._id}`, { method: 'DELETE' });
      addToast(res.message);
      setSelectedEmp(null);
      loadEmployees();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCreateEmployee = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/admin/employees', {
        method: 'POST',
        body: JSON.stringify(addForm),
      });
      addToast(res.message);
      setShowAddModal(false);
      setAddForm({
        fullName: '',
        email: '',
        password: '',
        department: 'Engineering',
        designation: 'Software Engineer',
        workMode: 'Hybrid',
        location: 'Bengaluru HQ',
        salaryBand: 'Band L3 · Core',
        skills: '',
      });
      loadEmployees();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'pending', 'approved', 'rejected'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition ${
                statusFilter === st
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
              }`}
            >
              {st === 'all' ? 'All Employees' : st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, email, or EMP code…"
              className="rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-950 outline-none focus:border-blue-600"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 outline-none"
          >
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Departments' : d}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-800"
          >
            <UserPlus className="h-4 w-4" />
            Onboard Employee
          </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-xs font-bold uppercase tracking-wider text-slate-100">
              <tr>
                <th className="px-5 py-3.5">Employee</th>
                <th className="px-5 py-3.5">Code &amp; Domain</th>
                <th className="px-5 py-3.5">Department &amp; Mode</th>
                <th className="px-5 py-3.5">Work &amp; Pulse</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((emp) => (
                <tr key={emp._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={emp.fullName} color={emp.avatarColor} size="sm" />
                      <div>
                        <div className="font-semibold text-slate-900">{emp.fullName}</div>
                        <div className="text-xs text-slate-500">{emp.designation}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-mono-code text-xs font-bold text-slate-800">
                      {emp.employeeCode || 'UNASSIGNED'}
                    </div>
                    <div className="text-xs text-slate-500">{emp.email}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <div className="font-semibold text-slate-800">{emp.department}</div>
                    <div className="text-slate-500">
                      {emp.workMode} · {emp.location || 'HQ'}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <div className="font-semibold text-indigo-600">
                      Pulse: {emp.currentPulseScore} pts
                    </div>
                    <div className="text-slate-500">
                      {emp.workSummary?.verifiedRecords || 0} verified logs · Profile{' '}
                      {emp.profileCompletion}%
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge status={emp.approvalStatus} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {emp.approvalStatus === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleApproval(emp._id, 'approved')}
                          title="Approve employee"
                          className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openInspector(emp)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" /> Inspect
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && employees.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                    No employees found matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employee Inspector & Edit Slide-Over Drawer */}
      <SlideOverDrawer
        open={Boolean(selectedEmp && editForm)}
        onClose={() => setSelectedEmp(null)}
        title={selectedEmp?.fullName || 'Employee Record'}
        subtitle={
          selectedEmp
            ? `${selectedEmp.email} · ${selectedEmp.employeeCode || 'Pending ID'}`
            : ''
        }
        widthClass="max-w-2xl"
      >
        {selectedEmp && editForm && (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-3.5">
                <Avatar name={selectedEmp.fullName} color={selectedEmp.avatarColor} size="lg" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-extrabold text-slate-950">
                      {selectedEmp.fullName}
                    </span>
                    <Badge status={selectedEmp.approvalStatus} />
                  </div>
                  <p className="text-xs font-medium text-slate-600">
                    {selectedEmp.department} · Pulse Score {selectedEmp.currentPulseScore}
                  </p>
                </div>
              </div>
              {selectedEmp.approvalStatus === 'pending' && (
                <button
                  type="button"
                  onClick={() => handleApproval(selectedEmp._id, 'approved')}
                  className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Approve &amp; Issue ID
                </button>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs space-y-2">
              <div className="font-bold uppercase tracking-wider text-slate-500">
                Employee Submitted Details (Readiness: {selectedEmp.profileCompletion}%)
              </div>
              <p className="text-slate-700">{selectedEmp.bio || 'No bio added yet.'}</p>
              <div className="grid gap-2 sm:grid-cols-2 text-slate-700">
                <div>Phone: <span className="font-semibold">{selectedEmp.phone || '—'}</span></div>
                <div>Address: <span className="font-semibold">{selectedEmp.address || '—'}</span></div>
                <div>
                  Education:{' '}
                  <span className="font-semibold">
                    {selectedEmp.education?.degree
                      ? `${selectedEmp.education.degree} (${selectedEmp.education.institution})`
                      : '—'}
                  </span>
                </div>
                <div>
                  Emergency:{' '}
                  <span className="font-semibold">
                    {selectedEmp.emergencyContact?.name
                      ? `${selectedEmp.emergencyContact.name} · ${selectedEmp.emergencyContact.phone}`
                      : '—'}
                  </span>
                </div>
              </div>
              {selectedEmp.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedEmp.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-800"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">Full Name</label>
                  <input
                    type="text"
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">Department</label>
                  <select
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {DEPARTMENTS.filter((d) => d !== 'All').map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">Designation</label>
                  <input
                    type="text"
                    value={editForm.designation}
                    onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">Salary Band</label>
                  <input
                    type="text"
                    value={editForm.salaryBand}
                    onChange={(e) => setEditForm({ ...editForm, salaryBand: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">Work Mode</label>
                  <select
                    value={editForm.workMode}
                    onChange={(e) => setEditForm({ ...editForm, workMode: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">Approval Status</label>
                  <select
                    value={editForm.approvalStatus}
                    onChange={(e) => setEditForm({ ...editForm, approvalStatus: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => handleDelete(selectedEmp)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove Employee
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        )}
      </SlideOverDrawer>

      {/* Slide-Over Drawer: Directly Onboard Approved Employee */}
      <SlideOverDrawer
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Onboard New Approved Employee"
        subtitle="Creates an immediately approved employee account with auto-assigned EMP ID."
      >
        <form onSubmit={handleCreateEmployee} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Full Name *</label>
              <input
                type="text"
                required
                value={addForm.fullName}
                onChange={(e) => setAddForm({ ...addForm, fullName: e.target.value })}
                placeholder="Full Name"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Email *</label>
              <input
                type="email"
                required
                value={addForm.email}
                onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                placeholder="dev@eng.pulsework.io"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Department</label>
              <select
                value={addForm.department}
                onChange={(e) => setAddForm({ ...addForm, department: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              >
                {DEPARTMENTS.filter((d) => d !== 'All').map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Designation</label>
              <input
                type="text"
                value={addForm.designation}
                onChange={(e) => setAddForm({ ...addForm, designation: e.target.value })}
                placeholder="Designation"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Salary Band</label>
              <input
                type="text"
                value={addForm.salaryBand}
                onChange={(e) => setAddForm({ ...addForm, salaryBand: e.target.value })}
                placeholder="Salary Band"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600">Temporary Password</label>
              <input
                type="text"
                value={addForm.password}
                onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                placeholder="Temporary Password"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">Skills</label>
            <input
              type="text"
              value={addForm.skills}
              onChange={(e) => setAddForm({ ...addForm, skills: e.target.value })}
              placeholder="Skills (comma separated)"
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" /> Create Employee
            </button>
          </div>
        </form>
      </SlideOverDrawer>
    </div>
  );
}
