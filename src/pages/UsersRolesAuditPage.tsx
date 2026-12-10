import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Columns3,
  Download,
  Info,
  Lock,
  MoreHorizontal,
  Plus,
  Shield,
  UserPlus,
  UserSquare2,
  X,
} from 'lucide-react';
import { AuditLogEntry, RoleDefinition, RouteId, StaffMember, UserAccount } from '../types';

function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/* ------------------------- SCREEN 10: USERS ------------------------- */
export function UsersPage({
  users,
  roles,
  defaultPageSize = 25,
  onInviteUser,
  onUpdateUser,
  onViewUserDetails,
}: {
  users: UserAccount[];
  roles: RoleDefinition[];
  defaultPageSize?: 10 | 25 | 50;
  onInviteUser: (draft: { name: string; email: string; role: string }) => void;
  onUpdateUser: (id: string, patch: Partial<UserAccount>) => void;
  onViewUserDetails: (userId: string) => void;
}) {
  const [nameFilter, setNameFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [showAuditCols, setShowAuditCols] = useState(false);
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);
  const [page, setPage] = useState(1);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [invName, setInvName] = useState('');
  const [invEmail, setInvEmail] = useState('');
  const [invRole, setInvRole] = useState(roles[1]?.name || 'Staff');

  const [editingUser, setEditingUser] = useState<UserAccount | null>(null);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (nameFilter.trim() && !u.name.toLowerCase().includes(nameFilter.trim().toLowerCase())) {
        return false;
      }
      if (emailFilter.trim() && !u.email.toLowerCase().includes(emailFilter.trim().toLowerCase())) {
        return false;
      }
      if (roleFilter.trim() && !u.role.toLowerCase().includes(roleFilter.trim().toLowerCase())) {
        return false;
      }
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      return true;
    });
  }, [users, nameFilter, emailFilter, roleFilter, statusFilter]);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim() || !invEmail.trim()) return;
    onInviteUser({ name: invName.trim(), email: invEmail.trim(), role: invRole });
    setInviteOpen(false);
    setInvName('');
    setInvEmail('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
              Users
            </h1>
            <span
              title="Every workspace login maps to a role bundle defined in Roles."
              className="text-[#8E8780] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
            The people in your workspace and the roles that grant their access.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAuditCols((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-[#5E5852] dark:text-[#B8B1AA]"
          >
            <Columns3 className="h-3.5 w-3.5" />
            <span>{showAuditCols ? 'Hide audit columns' : 'Show audit columns'}</span>
          </button>

          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white whitespace-nowrap"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Invite User</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-semibold text-[#5E5852] dark:text-[#A19B95]">
                <th className="py-3 px-3.5 w-14">Action</th>
                <th className="py-3 px-3.5">Name</th>
                <th className="py-3 px-3.5">Email</th>
                <th className="py-3 px-3.5">Role</th>
                <th className="py-3 px-3.5">Status</th>
                {showAuditCols && (
                  <>
                    <th className="py-3 px-3.5 whitespace-nowrap">Created at</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Updated at</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Created by</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Updated by</th>
                  </>
                )}
              </tr>
              <tr className="bg-[#FDFCFA] dark:bg-[#181615] border-b border-[#EFEAE3] dark:border-[#262321]">
                <th className="py-1.5 px-3.5" />
                <th className="py-1.5 px-3.5">
                  <input
                    type="text"
                    value={nameFilter}
                    onChange={(e) => setNameFilter(e.target.value)}
                    placeholder="Name..."
                    aria-label="Filter by name"
                    className="w-36 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  />
                </th>
                <th className="py-1.5 px-3.5">
                  <input
                    type="text"
                    value={emailFilter}
                    onChange={(e) => setEmailFilter(e.target.value)}
                    placeholder="Email..."
                    aria-label="Filter by email"
                    className="w-44 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  />
                </th>
                <th className="py-1.5 px-3.5">
                  <input
                    type="text"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    placeholder="Role..."
                    aria-label="Filter by role"
                    className="w-28 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  />
                </th>
                <th className="py-1.5 px-3.5">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Active' | 'Inactive')}
                    aria-label="Filter by status"
                    className="px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  >
                    <option value="All">All</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </th>
                {showAuditCols && <th colSpan={4} />}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              {filtered
                .slice(
                  (Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize))) - 1) * pageSize,
                  Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize))) * pageSize
                )
                .map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => onViewUserDetails(u.id)}
                    className="cursor-pointer hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A] transition-colors"
                  >
                    <td
                      className="py-2.5 px-3.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setEditingUser(u)}
                        className="p-1.5 rounded-md text-[#6B6661] hover:bg-[#EFEAE3] dark:hover:bg-[#2A2624]"
                        aria-label={`Manage ${u.name}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                    <td className="py-2.5 px-3.5 font-medium text-[#191716] dark:text-[#F4F1EE]">
                      <button
                        type="button"
                        onClick={() => onViewUserDetails(u.id)}
                        className="text-left hover:text-[#6B1D2F] dark:hover:text-[#D9B679] hover:underline"
                      >
                        {u.name}
                      </button>
                    </td>
                    <td className="py-2.5 px-3.5 text-xs text-[#5E5852] dark:text-[#A19B95]">
                      {u.email}
                    </td>
                    <td className="py-2.5 px-3.5 text-xs font-medium">{u.role}</td>
                    <td className="py-2.5 px-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-md border ${
                          u.status === 'Active'
                            ? 'bg-[#EDF9F2] text-[#157347] border-[#BEE7CE] dark:bg-[#132A1E] dark:text-[#6EE7B7] dark:border-[#1E4732]'
                            : 'bg-[#F5F3F0] text-[#57534E] border-[#DFDAD2] dark:bg-[#24211F] dark:text-[#A8A29E]'
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{u.status}</span>
                      </span>
                    </td>
                    {showAuditCols && (
                      <>
                        <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#746D66]">
                          {u.createdAt}
                        </td>
                        <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#746D66]">
                          {u.updatedAt}
                        </td>
                        <td className="py-2.5 px-3.5 text-xs text-[#746D66]">{u.createdBy}</td>
                        <td className="py-2.5 px-3.5 text-xs text-[#746D66]">{u.updatedBy}</td>
                      </>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6661] dark:text-[#A19B95]">
          <div className="tabular-nums">
            Showing {filtered.length === 0 ? 0 : 1}–{Math.min(pageSize, filtered.length)} of {filtered.length}
          </div>
          <label className="flex items-center gap-1.5">
            <span>Rows</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="px-2 py-1 rounded border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </label>
        </div>
      </div>

      {/* Invite User Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleInviteSubmit}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold">Invite User</h2>
              <button type="button" onClick={() => setInviteOpen(false)}>
                <X className="h-4 w-4 text-[#6B6661]" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-[#5E5852] mb-1">Full name *</label>
                <input
                  type="text"
                  required
                  value={invName}
                  onChange={(e) => setInvName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5852] mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={invEmail}
                  onChange={(e) => setInvEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5852] mb-1">Role</label>
                <select
                  value={invRole}
                  onChange={(e) => setInvRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="px-4 py-2 text-xs rounded-lg border border-[#DDD5CB]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#6B1D2F] text-white"
              >
                Send invite
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Manage User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold">{editingUser.name}</h2>
              <button type="button" onClick={() => setEditingUser(null)}>
                <X className="h-4 w-4 text-[#6B6661]" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-[#5E5852] mb-1">Assigned role</label>
                <select
                  value={editingUser.role}
                  onChange={(e) => {
                    onUpdateUser(editingUser.id, { role: e.target.value });
                    setEditingUser({ ...editingUser, role: e.target.value });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#5E5852] mb-1">Account status</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Active', 'Inactive'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        onUpdateUser(editingUser.id, { status: st });
                        setEditingUser({ ...editingUser, status: st });
                      }}
                      className={`py-2 rounded-lg border font-medium ${
                        editingUser.status === st
                          ? 'bg-[#6B1D2F] text-white border-[#6B1D2F]'
                          : 'border-[#DDD5CB] dark:border-[#342F2D]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onViewUserDetails(editingUser.id);
                  setEditingUser(null);
                }}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A]"
              >
                Open Details
              </button>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#6B1D2F] text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------- SCREENS 17–22: USER DETAILS (/users/:id) ------------------------- */
export function UserDetailPage({
  user,
  roles,
  staffMembers,
  auditLogs,
  dateFormat,
  onBack,
  onUpdateUser,
  onNavigate,
}: {
  user: UserAccount;
  roles: RoleDefinition[];
  staffMembers: StaffMember[];
  auditLogs: AuditLogEntry[];
  dateFormat: 'relative' | 'exact';
  onBack: () => void;
  onUpdateUser: (id: string, patch: Partial<UserAccount>) => void;
  onNavigate: (route: RouteId) => void;
}) {
  const linkedStaff = useMemo(
    () =>
      staffMembers.find(
        (s) => s.linkedUserId === user.id || s.name === user.linkedStaffName
      ),
    [staffMembers, user.id, user.linkedStaffName]
  );

  const userLogs = useMemo(
    () =>
      auditLogs.filter(
        (log) =>
          log.actorUserId === user.id ||
          log.actor === user.name ||
          log.actor === user.email
      ),
    [auditLogs, user.id, user.name, user.email]
  );

  const initials = getUserInitials(user.name);
  const joinedValue =
    dateFormat === 'relative'
      ? user.joinedRelative || user.createdAt
      : user.createdAt;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header + Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] hover:bg-[#F2EEE9] dark:hover:bg-[#23201E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Users</span>
          </button>
          <h1 className="text-2xl sm:text-[26px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
            {user.name}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Change assigned role"
            value={user.role}
            onChange={(e) => onUpdateUser(user.id, { role: e.target.value })}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.name}>
                Role: {r.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              onUpdateUser(user.id, {
                status: user.status === 'Active' ? 'Inactive' : 'Active',
              })
            }
            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A]"
          >
            {user.status === 'Active' ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      </div>

      {/* Primary Identity & Role Card matching Screens 17–22 */}
      <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-6 space-y-6">
        <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-[#EFEAE3] dark:border-[#262321]">
          <div className="h-14 w-14 rounded-full bg-[#EAE7E4] dark:bg-[#2A2524] flex items-center justify-center font-display text-lg font-semibold text-[#191716] dark:text-[#F4F1EE]">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
              {user.name}
            </h2>
            <p className="text-sm text-[#6B6661] dark:text-[#A19B95]">{user.email}</p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <dt className="text-xs font-medium text-[#746D66] dark:text-[#8E8780]">Role</dt>
            <dd className="mt-1.5 font-medium text-[#191716] dark:text-[#F4F1EE]">{user.role}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#746D66] dark:text-[#8E8780]">Status</dt>
            <dd className="mt-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase rounded-md border ${
                  user.status === 'Active'
                    ? 'bg-[#EEF5FF] text-[#1D4ED8] border-[#CFE0FF] dark:bg-[#172554]/50 dark:text-[#93C5FD] dark:border-[#1E3A8A]'
                    : 'bg-[#F5F3F0] text-[#57534E] border-[#DFDAD2] dark:bg-[#24211F] dark:text-[#A8A29E]'
                }`}
              >
                {user.status.toUpperCase()}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#746D66] dark:text-[#8E8780]">Joined</dt>
            <dd className="mt-1.5 text-[#191716] dark:text-[#F4F1EE] flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#8E8780]" />
              <span>{joinedValue}</span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Contextual Linked Staff + Audit Activity Grid (UI/UX Enhancement) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Connected Staff Profile */}
        <section className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
              <UserSquare2 className="h-4 w-4 text-[#6B1D2F] dark:text-[#D9B679]" />
              <span>Linked Staff Profile</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('staff')}
              className="text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679] hover:underline"
            >
              Manage in Staff
            </button>
          </div>

          {linkedStaff ? (
            <div className="rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-[#EDE8E1] dark:border-[#2B2725] p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6B6661] dark:text-[#A19B95]">Specialization</span>
                <span className="font-medium text-[#191716] dark:text-[#F4F1EE]">
                  {linkedStaff.roleTitle}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6661] dark:text-[#A19B95]">Shift hours</span>
                <span className="tabular-nums">
                  {linkedStaff.hours} · {linkedStaff.offDay}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6661] dark:text-[#A19B95]">Incentive split</span>
                <span className="font-mono-tabular">
                  {linkedStaff.serviceIncentivePct}% services · {linkedStaff.productIncentivePct}% products
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-dashed border-[#DDD5CB] dark:border-[#342F2D] p-4 text-xs text-[#6B6661] dark:text-[#A19B95]">
              Administrative or reception login — not assigned as a bookable salon stylist profile.
            </div>
          )}
        </section>

        {/* Recent Audit Events for this User */}
        <section className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
              <Activity className="h-4 w-4 text-[#6B1D2F] dark:text-[#D9B679]" />
              <span>Recent Audit Activity</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('audit')}
              className="text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679] hover:underline"
            >
              Full Audit Log
            </button>
          </div>

          {userLogs.length === 0 ? (
            <div className="rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-dashed border-[#DDD5CB] dark:border-[#342F2D] p-4 text-xs text-[#6B6661] dark:text-[#A19B95]">
              No state-changing audit events recorded for {user.name} yet.
            </div>
          ) : (
            <ul className="divide-y divide-[#EFEAE3] dark:divide-[#262321] text-xs">
              {userLogs.slice(0, 4).map((log) => (
                <li key={log.id} className="py-2 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-[#191716] dark:text-[#F4F1EE]">
                      {log.action}
                    </div>
                    <div className="text-[#6B6661] dark:text-[#A19B95] truncate">
                      {log.summary || `${log.targetType}: ${log.target}`}
                    </div>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-[#746D66] shrink-0">
                    {log.time}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------- SCREEN 11: ROLES ------------------------- */
const ALL_PERMISSION_OPTIONS = [
  'dashboard.view',
  'appointments.read',
  'appointments.write',
  'clients.read',
  'clients.write',
  'reminders.send',
  'services.read',
  'services.manage',
  'staff.read_schedule',
  'staff.view_compensation',
  'billing.create',
  'billing.refund',
  'inventory.read',
  'inventory.record_used',
  'inventory.adjust',
  'audit_log.view',
];

export function RolesPage({
  roles,
  users,
  onCreateRole,
  onUpdateRole,
}: {
  roles: RoleDefinition[];
  users: UserAccount[];
  onCreateRole: (role: Omit<RoleDefinition, 'id'>) => void;
  onUpdateRole: (id: string, patch: Partial<RoleDefinition>) => void;
}) {
  const [selectedRole, setSelectedRole] = useState<RoleDefinition | null>(null);
  const [newRoleOpen, setNewRoleOpen] = useState(false);
  const [rName, setRName] = useState('');
  const [rDesc, setRDesc] = useState('');
  const [rPerms, setRPerms] = useState<string[]>(['appointments.read', 'clients.read']);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rName.trim()) return;
    onCreateRole({
      name: rName.trim(),
      description: rDesc.trim() || 'Custom permission bundle.',
      membersCount: 0,
      permissionsCount: rPerms.length,
      colorHex: '#6B1D2F',
      permissions: rPerms,
    });
    setNewRoleOpen(false);
    setRName('');
    setRDesc('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
            Roles
          </h1>
          <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
            Roles are editable bundles of permissions. Permissions themselves are defined in code.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewRoleOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white self-start whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Role</span>
        </button>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-semibold text-[#5E5852] dark:text-[#A19B95]">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-right">Members</th>
                <th className="py-3 px-4 text-right">Permissions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              {roles.map((role) => {
                const liveMembers = users.filter((u) => u.role === role.name).length;
                return (
                  <tr
                    key={role.id}
                    onClick={() => setSelectedRole(role)}
                    className="cursor-pointer hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A] transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <Shield className="h-4 w-4 shrink-0" style={{ color: role.colorHex }} />
                        <span className="font-medium text-[#191716] dark:text-[#F4F1EE]">
                          {role.name}
                        </span>
                        {role.isSystem && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border border-[#DDD5CB] dark:border-[#342F2D] text-[#5E5852] dark:text-[#A19B95]">
                            <Lock className="h-3 w-3" />
                            <span>System</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5E5852] dark:text-[#A19B95]">
                      {role.description}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-medium">
                      {liveMembers}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-medium text-[#6B1D2F] dark:text-[#D9B679]">
                      {role.permissionsCount}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Permissions Inspector */}
      {selectedRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-display font-semibold">
                  {selectedRole.name} ({selectedRole.permissionsCount} permissions)
                </h2>
                <p className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                  {selectedRole.description}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedRole(null)}>
                <X className="h-4 w-4 text-[#6B6661]" />
              </button>
            </div>

            {selectedRole.isSystem ? (
              <div className="p-3.5 rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-[#EDE8E1] dark:border-[#2B2725] text-xs space-y-1.5">
                <div className="font-semibold flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" />
                  <span>System role is immutable</span>
                </div>
                <p className="text-[#6B6661]">
                  Administrator includes all 46 permissions including Salon Setup, Users, and Roles.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-1">
                {ALL_PERMISSION_OPTIONS.map((perm) => {
                  const checked = selectedRole.permissions.includes(perm);
                  return (
                    <label
                      key={perm}
                      className="flex items-center gap-2 p-2 rounded-lg border border-[#E6E0D8] dark:border-[#2B2725] text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const updated = e.target.checked
                            ? [...selectedRole.permissions, perm]
                            : selectedRole.permissions.filter((p) => p !== perm);
                          onUpdateRole(selectedRole.id, {
                            permissions: updated,
                            permissionsCount: updated.length,
                          });
                          setSelectedRole({
                            ...selectedRole,
                            permissions: updated,
                            permissionsCount: updated.length,
                          });
                        }}
                      />
                      <span className="font-mono-tabular">{perm}</span>
                    </label>
                  );
                })}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRole(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#6B1D2F] text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Role Modal */}
      {newRoleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold">New Role</h2>
              <button type="button" onClick={() => setNewRoleOpen(false)}>
                <X className="h-4 w-4 text-[#6B6661]" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <input
                type="text"
                required
                placeholder="Role name (e.g. Senior Reception)"
                value={rName}
                onChange={(e) => setRName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
              />
              <input
                type="text"
                placeholder="Short description"
                value={rDesc}
                onChange={(e) => setRDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
              />
              <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto p-1 text-xs">
                {ALL_PERMISSION_OPTIONS.map((perm) => (
                  <label key={perm} className="flex items-center gap-2 p-1.5 rounded border border-[#E6E0D8] dark:border-[#2B2725]">
                    <input
                      type="checkbox"
                      checked={rPerms.includes(perm)}
                      onChange={(e) =>
                        setRPerms((prev) =>
                          e.target.checked ? [...prev, perm] : prev.filter((p) => p !== perm)
                        )
                      }
                    />
                    <span className="font-mono-tabular">{perm}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewRoleOpen(false)}
                className="px-4 py-2 text-xs rounded-lg border border-[#DDD5CB]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#6B1D2F] text-white"
              >
                Create role
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

/* ------------------------- SCREEN 12: AUDIT LOG ------------------------- */
export function AuditLogPage({
  logs,
  users = [],
  defaultPageSize = 25,
  onViewUserDetails,
}: {
  logs: AuditLogEntry[];
  users?: UserAccount[];
  defaultPageSize?: 10 | 25 | 50;
  onViewUserDetails?: (userId: string) => void;
}) {
  const [dateFilter, setDateFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [actorFilter, setActorFilter] = useState('All');
  const [targetTypeFilter, setTargetTypeFilter] = useState('All');
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);
  const [page, setPage] = useState(1);

  const uniqueActions = useMemo(() => Array.from(new Set(logs.map((l) => l.action))), [logs]);
  const uniqueActors = useMemo(() => Array.from(new Set(logs.map((l) => l.actor))), [logs]);
  const uniqueTargetTypes = useMemo(() => Array.from(new Set(logs.map((l) => l.targetType))), [logs]);

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      if (actionFilter !== 'All' && l.action !== actionFilter) return false;
      if (categoryFilter !== 'All' && l.category !== categoryFilter) return false;
      if (actorFilter !== 'All' && l.actor !== actorFilter) return false;
      if (targetTypeFilter !== 'All' && l.targetType !== targetTypeFilter) return false;
      if (dateFilter && !l.time.toLowerCase().includes(dateFilter.toLowerCase())) return false;
      return true;
    });
  }, [logs, actionFilter, categoryFilter, actorFilter, targetTypeFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleExport = () => {
    const header = 'Time,Action,Category,Actor,Target type,Target,Result,Summary';
    const rows = filtered.map((l) =>
      [
        `"${l.time}"`,
        `"${l.action}"`,
        l.category,
        `"${l.actor}"`,
        `"${l.targetType}"`,
        `"${l.target}"`,
        l.result,
        `"${l.summary.replace(/"/g, '""')}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'glaamm-room-audit-log.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
            Audit Log
          </h1>
          <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
            Every state-changing action across the system, captured immutably.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] text-[#191716] dark:text-[#F4F1EE] self-start"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-semibold text-[#5E5852] dark:text-[#A19B95]">
                <th className="py-3 px-3.5 whitespace-nowrap">Time</th>
                <th className="py-3 px-3.5">Action</th>
                <th className="py-3 px-3.5">Category</th>
                <th className="py-3 px-3.5">Actor</th>
                <th className="py-3 px-3.5 whitespace-nowrap">Target type</th>
                <th className="py-3 px-3.5">Target</th>
                <th className="py-3 px-3.5">Result</th>
                <th className="py-3 px-3.5">Summary</th>
              </tr>
              <tr className="bg-[#FDFCFA] dark:bg-[#181615] border-b border-[#EFEAE3] dark:border-[#262321]">
                <th className="py-1.5 px-3.5">
                  <input
                    type="text"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    placeholder="Dec 10..."
                    aria-label="Filter by date text"
                    className="w-28 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  />
                </th>
                <th className="py-1.5 px-3.5">
                  <select
                    value={actionFilter}
                    onChange={(e) => setActionFilter(e.target.value)}
                    aria-label="Filter by action"
                    className="px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  >
                    <option value="All">All</option>
                    {uniqueActions.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </th>
                <th className="py-1.5 px-3.5">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    aria-label="Filter by category"
                    className="px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  >
                    <option value="All">All</option>
                    <option value="login">login</option>
                    <option value="create">create</option>
                    <option value="update">update</option>
                    <option value="logout">logout</option>
                    <option value="other">other</option>
                  </select>
                </th>
                <th className="py-1.5 px-3.5">
                  <select
                    value={actorFilter}
                    onChange={(e) => setActorFilter(e.target.value)}
                    aria-label="Filter by actor"
                    className="px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514] max-w-[140px]"
                  >
                    <option value="All">All</option>
                    {uniqueActors.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </th>
                <th className="py-1.5 px-3.5">
                  <select
                    value={targetTypeFilter}
                    onChange={(e) => setTargetTypeFilter(e.target.value)}
                    aria-label="Filter by target type"
                    className="px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  >
                    <option value="All">All</option>
                    {uniqueTargetTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </th>
                <th colSpan={3} />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              {paginated.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A]">
                  <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#5E5852] dark:text-[#A19B95] whitespace-nowrap">
                    {entry.time}
                  </td>
                  <td className="py-2.5 px-3.5 font-medium text-[#191716] dark:text-[#F4F1EE] whitespace-nowrap">
                    {entry.action}
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span className="px-2 py-0.5 text-[11px] font-medium rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] text-[#443F3B] dark:text-[#D5CEC7]">
                      {entry.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-[#443F3B] dark:text-[#D5CEC7] max-w-[180px] truncate">
                    {(() => {
                      const matched = users.find(
                        (u) =>
                          u.id === entry.actorUserId ||
                          u.name === entry.actor ||
                          u.email === entry.actor
                      );
                      if (matched && onViewUserDetails) {
                        return (
                          <button
                            type="button"
                            onClick={() => onViewUserDetails(matched.id)}
                            className="text-[#6B1D2F] dark:text-[#D9B679] hover:underline font-medium"
                          >
                            {entry.actor}
                          </button>
                        );
                      }
                      return entry.actor;
                    })()}
                  </td>
                  <td className="py-2.5 px-3.5 text-xs whitespace-nowrap">{entry.targetType}</td>
                  <td className="py-2.5 px-3.5 text-xs text-[#5E5852] dark:text-[#A19B95] max-w-[200px] truncate">
                    {entry.target}
                  </td>
                  <td className="py-2.5 px-3.5">
                    <span
                      className={`text-xs font-medium ${
                        entry.result === 'success'
                          ? 'text-[#157347] dark:text-[#6EE7B7]'
                          : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                      }`}
                    >
                      {entry.result}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-[#6B6661] dark:text-[#A19B95] max-w-[260px] truncate">
                    {entry.summary || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6661] dark:text-[#A19B95]">
          <div className="tabular-nums">
            Showing {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5">
              <span>Rows</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="px-2 py-1 rounded border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </label>
            <span className="tabular-nums">
              Page {currentPage} of {totalPages}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
