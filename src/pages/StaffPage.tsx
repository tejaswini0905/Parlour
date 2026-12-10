import { useState } from 'react';
import {
  Info,
  Link2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { RouteId, StaffMember, UserAccount } from '../types';
import { StaffAvatar } from '../components/BrandMark';

interface StaffPageProps {
  staff: StaffMember[];
  users: UserAccount[];
  jobTitles: string[];
  onAddStaff: (st: Omit<StaffMember, 'id'>) => void;
  onUpdateStaff: (id: string, patch: Partial<StaffMember>) => void;
  onDeleteStaff: (id: string) => void;
  onNavigate: (route: RouteId) => void;
  onOpenUser?: (userId: string) => void;
}

export function StaffPage({
  staff,
  users,
  jobTitles,
  onAddStaff,
  onUpdateStaff,
  onDeleteStaff,
  onNavigate,
  onOpenUser,
}: StaffPageProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [reassignTarget, setReassignTarget] = useState<StaffMember | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);

  // Add / Edit Form
  const [formName, setFormName] = useState('');
  const [formRoleTitle, setFormRoleTitle] = useState('');
  const [formLinkedUserId, setFormLinkedUserId] = useState(users[0]?.id || '');
  const [formHours, setFormHours] = useState('Mon–Sat 10:00–20:00');
  const [formOffDay, setFormOffDay] = useState('off Sun');
  const [formLeave, setFormLeave] = useState('—');
  const [formSalary, setFormSalary] = useState('30000');
  const [formSvcPct, setFormSvcPct] = useState('10');
  const [formProdPct, setFormProdPct] = useState('5');

  const openAddModal = () => {
    setEditingStaff(null);
    setFormName('');
    setFormRoleTitle('Hair & Beauty Specialist');
    setFormLinkedUserId(users[0]?.id || '');
    setFormHours('Mon–Sat 10:00–20:00');
    setFormOffDay('off Sun');
    setFormLeave('—');
    setFormSalary('28000');
    setFormSvcPct('10');
    setFormProdPct('5');
    setModalOpen(true);
  };

  const openEditModal = (st: StaffMember) => {
    setEditingStaff(st);
    setFormName(st.name);
    setFormRoleTitle(st.roleTitle);
    setFormLinkedUserId(st.linkedUserId);
    setFormHours(st.hours);
    setFormOffDay(st.offDay);
    setFormLeave(st.leave);
    setFormSalary(String(st.baseSalary));
    setFormSvcPct(String(st.serviceIncentivePct));
    setFormProdPct(String(st.productIncentivePct));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const matchedUser = users.find((u) => u.id === formLinkedUserId);

    const payload = {
      name: formName.trim(),
      roleTitle: formRoleTitle.trim() || 'Salon Specialist',
      avatarUrl: editingStaff?.avatarUrl || '',
      linkedUserId: matchedUser?.id || formLinkedUserId,
      linkedUserName: matchedUser?.name || formName.trim(),
      hours: formHours.trim() || 'Mon–Sat 10:00–20:00',
      offDay: formOffDay.trim() || 'off Sun',
      leave: formLeave.trim() || '—',
      baseSalary: Math.max(0, Number(formSalary) || 0),
      serviceIncentivePct: Math.max(0, Number(formSvcPct) || 0),
      productIncentivePct: Math.max(0, Number(formProdPct) || 0),
    };

    if (editingStaff) {
      onUpdateStaff(editingStaff.id, payload);
    } else {
      onAddStaff(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
              Staff
            </h1>
            <span
              title="Staff profiles connect bookings, retail sales, and payroll incentives to user accounts."
              className="text-[#8E8780] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
            Each staff login is linked to a profile, so bookings, products used and incentives line up.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white transition-colors self-start whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add staff</span>
        </button>
      </div>

      {/* Staff Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {staff.map((member) => (
          <article
            key={member.id}
            className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 space-y-4"
          >
            {/* Card Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <StaffAvatar name={member.name} src={member.avatarUrl} size="lg" />
                <div className="min-w-0">
                  <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE] truncate">
                    {member.name}
                  </h2>
                  <p className="text-xs text-[#6B6661] dark:text-[#A19B95] truncate">
                    {member.roleTitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditModal(member)}
                  className="p-2 rounded-lg text-[#5E5852] hover:bg-[#F2EEE9] hover:text-[#191716] dark:text-[#A19B95] dark:hover:bg-[#23201E] dark:hover:text-[#F4F1EE] transition-colors"
                  aria-label={`Edit ${member.name}`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(member)}
                  className="p-2 rounded-lg text-[#5E5852] hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:text-[#A19B95] dark:hover:bg-[#2D1517] dark:hover:text-[#FCA5A5] transition-colors"
                  aria-label={`Delete ${member.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Key-Value Table */}
            <dl className="divide-y divide-[#EFEAE3] dark:divide-[#262321] text-xs">
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#6B6661] dark:text-[#A19B95]">Login</dt>
                <dd className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenUser && member.linkedUserId) {
                        onOpenUser(member.linkedUserId);
                      } else {
                        onNavigate('users');
                      }
                    }}
                    className="inline-flex items-center gap-1 font-medium text-[#191716] dark:text-[#F4F1EE] hover:text-[#6B1D2F] dark:hover:text-[#D9B679]"
                    title={`Open user details (${member.linkedUserId})`}
                  >
                    <Link2 className="h-3.5 w-3.5 text-[#8E8780]" />
                    <span>{member.linkedUserName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReassignTarget(member)}
                    className="font-medium text-[#6B1D2F] dark:text-[#D9B679] hover:underline"
                  >
                    Change
                  </button>
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#6B6661] dark:text-[#A19B95]">Hours</dt>
                <dd className="font-medium text-[#191716] dark:text-[#F4F1EE] tabular-nums">
                  {member.hours} · {member.offDay}
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#6B6661] dark:text-[#A19B95]">Leave</dt>
                <dd className="text-[#191716] dark:text-[#F4F1EE]">{member.leave}</dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#6B6661] dark:text-[#A19B95]">Base salary</dt>
                <dd className="font-mono-tabular font-medium text-[#191716] dark:text-[#F4F1EE]">
                  ₹{member.baseSalary.toLocaleString('en-IN')} / month
                </dd>
              </div>

              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-[#6B6661] dark:text-[#A19B95]">Incentive</dt>
                <dd className="font-mono-tabular text-[#191716] dark:text-[#F4F1EE]">
                  {member.serviceIncentivePct}% services · {member.productIncentivePct}% products
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>

      {/* Add / Edit Staff Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#EFEAE3] dark:border-[#262321] flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                {editingStaff ? `Edit ${editingStaff.name}` : 'Add staff member'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6B6661] hover:bg-[#F2EEE9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Full name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Job title / specialization
                  </label>
                  <input
                    type="text"
                    list="salon-job-titles"
                    value={formRoleTitle}
                    onChange={(e) => setFormRoleTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                  <datalist id="salon-job-titles">
                    {jobTitles.map((title) => (
                      <option key={title} value={title} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                  Linked user login
                </label>
                <select
                  value={formLinkedUserId}
                  onChange={(e) => setFormLinkedUserId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Working hours
                  </label>
                  <input
                    type="text"
                    value={formHours}
                    onChange={(e) => setFormHours(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Weekly off
                  </label>
                  <input
                    type="text"
                    value={formOffDay}
                    onChange={(e) => setFormOffDay(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Base salary (₹/mo)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formSalary}
                    onChange={(e) => setFormSalary(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Services %
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={formSvcPct}
                    onChange={(e) => setFormSvcPct(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Products %
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={formProdPct}
                    onChange={(e) => setFormProdPct(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                  Upcoming leave
                </label>
                <input
                  type="text"
                  value={formLeave}
                  onChange={(e) => setFormLeave(e.target.value)}
                  placeholder="— or e.g. 15 Dec"
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white"
              >
                {editingStaff ? 'Save changes' : 'Add staff'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reassign Login Modal */}
      {reassignTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] p-6 space-y-4">
            <h2 className="text-base font-display font-semibold">
              Change linked login · {reassignTarget.name}
            </h2>
            <p className="text-xs text-[#6B6661] dark:text-[#A19B95]">
              Select which user account maps to this staff profile.
            </p>
            <div className="space-y-1.5">
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    onUpdateStaff(reassignTarget.id, {
                      linkedUserId: u.id,
                      linkedUserName: u.name,
                    });
                    setReassignTarget(null);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors ${
                    reassignTarget.linkedUserId === u.id
                      ? 'border-[#6B1D2F] bg-[#F3ECEE] dark:bg-[#2E1A20] font-medium'
                      : 'border-[#E6E0D8] dark:border-[#2B2725] hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A]'
                  }`}
                >
                  <div>{u.name}</div>
                  <div className="text-[11px] text-[#746D66]">{u.email} · {u.role}</div>
                </button>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setReassignTarget(null)}
                className="px-3 py-1.5 text-xs rounded-lg border border-[#DDD5CB]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] p-6 space-y-4">
            <h2 className="text-base font-display font-semibold">
              Remove {deleteTarget.name}?
            </h2>
            <p className="text-xs text-[#6B6661] dark:text-[#A19B95]">
              Their linked user account will remain active in Users, but this staff profile will be removed from booking schedules.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 text-xs rounded-lg border border-[#DDD5CB]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteStaff(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#B91C1C] text-white"
              >
                Remove staff
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
