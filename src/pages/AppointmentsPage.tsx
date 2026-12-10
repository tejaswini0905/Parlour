import { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Columns3,
  Download,
  Info,
  LayoutList,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  Appointment,
  AppointmentSource,
  AppointmentStatus,
  Client,
  SalonService,
  StaffMember,
} from '../types';
import { AppointmentStatusBadge } from '../components/StatusBadge';

interface AppointmentsPageProps {
  appointments: Appointment[];
  clients: Client[];
  services: SalonService[];
  staff: StaffMember[];
  categories: string[];
  onCreateAppointment: (apt: Omit<Appointment, 'id' | 'code' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>) => void;
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onDeleteAppointment: (id: string) => void;
}

const STATUS_TABS: ('All' | AppointmentStatus)[] = [
  'All',
  'Requested',
  'Confirmed',
  'Completed',
  'Cancelled',
  'No-show',
];

export function AppointmentsPage({
  appointments,
  clients,
  services,
  staff,
  categories,
  onCreateAppointment,
  onUpdateStatus,
  onDeleteAppointment,
}: AppointmentsPageProps) {
  const [viewMode, setViewMode] = useState<'list' | 'day'>('list');
  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [codeFilter, setCodeFilter] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [dateWindow, setDateWindow] = useState<'Upcoming' | 'Today' | 'All'>('Upcoming');
  const [categoryFilter, setCategoryFilter] = useState<string>('All categories');
  const [showFullAuditCols, setShowFullAuditCols] = useState(false);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // New Appointment Form State
  const [formClientName, setFormClientName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAge, setFormAge] = useState('');
  const [formDateISO, setFormDateISO] = useState('2026-12-11');
  const [formTime24, setFormTime24] = useState('11:00');
  const [formCategory, setFormCategory] = useState(categories[0] || 'Hair');
  const [formStylist, setFormStylist] = useState(staff[0]?.name || 'Ananya Rao');
  const [formSelectedServices, setFormSelectedServices] = useState<string[]>(['Hair Spa']);
  const [formSource, setFormSource] = useState<AppointmentSource>('Walk-in');
  const [formStatus, setFormStatus] = useState<AppointmentStatus>('Confirmed');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: appointments.length,
      Requested: 0,
      Confirmed: 0,
      Completed: 0,
      Cancelled: 0,
      'No-show': 0,
      Expired: 0,
    };
    appointments.forEach((a) => {
      counts[a.status] = (counts[a.status] ?? 0) + 1;
    });
    return counts;
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (categoryFilter !== 'All categories' && a.category !== categoryFilter) return false;
      if (dateWindow === 'Today' && a.dateISO !== '2026-12-10') return false;
      if (dateWindow === 'Upcoming' && a.dateISO < '2026-12-10') return false;

      if (codeFilter.trim() && !a.code.toLowerCase().includes(codeFilter.trim().toLowerCase())) {
        return false;
      }
      if (
        clientFilter.trim() &&
        !a.clientName.toLowerCase().includes(clientFilter.trim().toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const match =
          a.clientName.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q) ||
          a.code.toLowerCase().includes(q) ||
          a.stylist.toLowerCase().includes(q) ||
          a.services.some((s) => s.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [appointments, statusFilter, categoryFilter, dateWindow, codeFilter, clientFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedRows = filteredAppointments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleExportCSV = () => {
    const headers = [
      'Sl. No.',
      'When',
      'Code',
      'Client',
      'Phone',
      'Age',
      'Category',
      'Stylist',
      'Services',
      'Status',
      'Source',
      'Notes',
      'Created at',
      'Created by',
      'Updated at',
      'Updated by',
    ];
    const csvRows = [headers.join(',')];
    filteredAppointments.forEach((a, idx) => {
      const cols = [
        String(idx + 1),
        `"${a.whenLabel}"`,
        a.code,
        `"${a.clientName}"`,
        `"${a.phone}"`,
        a.age ? String(a.age) : '',
        a.category,
        `"${a.stylist}"`,
        `"${a.services.join(', ')}"`,
        a.status,
        a.source,
        `"${a.notes.replace(/"/g, '""')}"`,
        `"${a.createdAt}"`,
        a.createdBy,
        `"${a.updatedAt}"`,
        a.updatedBy,
      ];
      csvRows.push(cols.join(','));
    });
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'glaamm-room-appointments.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formClientName.trim()) {
      setFormError('Client name is required.');
      return;
    }
    if (!formPhone.trim() || formPhone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (formSelectedServices.length === 0) {
      setFormError('Select at least one service.');
      return;
    }

    const chosenServices = services.filter((s) => formSelectedServices.includes(s.name));
    const estimatedTotal = chosenServices.reduce((sum, s) => sum + s.price, 0);
    const durationMin = chosenServices.reduce((sum, s) => sum + s.durationMin, 0);

    const [hh, mm] = formTime24.split(':').map(Number);
    const period = hh >= 12 ? 'pm' : 'am';
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    const dt = new Date(`${formDateISO}T00:00:00`);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const whenLabel = `${days[dt.getDay()]}, ${dt.getDate()} ${months[dt.getMonth()]}, ${h12}:${String(mm).padStart(2, '0')} ${period}`;

    const existingClient = clients.find(
      (c) => c.mobile.replace(/\s+/g, '') === formPhone.replace(/\s+/g, '')
    );

    onCreateAppointment({
      whenLabel,
      dateISO: formDateISO,
      time24: formTime24,
      clientName: formClientName.trim(),
      clientId: existingClient?.id,
      isFirstVisit: !existingClient,
      phone: formPhone.trim(),
      age: formAge ? Number(formAge) : null,
      category: formCategory,
      stylist: formStylist,
      services: formSelectedServices,
      status: formStatus,
      source: formSource,
      notes: formNotes.trim(),
      estimatedTotal,
      durationMin,
    });

    setCreateModalOpen(false);
    setFormClientName('');
    setFormPhone('');
    setFormAge('');
    setFormNotes('');
    setFormError('');
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
              Appointments
            </h1>
            <span
              title="Bookings arrive from your salon website or front desk. Open any row to confirm, bill, or update status."
              className="text-[#8E8780] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
            Every booking in one list — filter by status, date and category, then open one to act on it.
          </p>
        </div>

        {/* Toolbar Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EFEAE3] dark:bg-[#221F1D] border border-[#E2DBD1] dark:border-[#322E2B]">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                  : 'text-[#6B6661] dark:text-[#A19B95]'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'day'
                  ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                  : 'text-[#6B6661] dark:text-[#A19B95]'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Day</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] text-[#191716] dark:text-[#F4F1EE] hover:bg-[#F5F1EC] dark:hover:bg-[#23201E] transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New appointment</span>
          </button>
        </div>
      </div>

      {/* Status Segmented Tabs + Expired shortcut */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#EFEAE3] dark:bg-[#221F1D] border border-[#E2DBD1] dark:border-[#322E2B]">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setStatusFilter(tab);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#6B1D2F] text-white dark:bg-[#D9B679] dark:text-[#191716]'
                    : 'text-[#5E5852] hover:text-[#191716] dark:text-[#B8B1AA] dark:hover:text-[#F4F1EE]'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[11px] font-mono-tabular ${
                    active
                      ? 'bg-white/20 text-white dark:bg-black/15 dark:text-[#191716]'
                      : 'bg-[#E2DBD1] text-[#443F3B] dark:bg-[#2E2A27] dark:text-[#D5CEC7]'
                  }`}
                >
                  {statusCounts[tab] ?? 0}
                </span>
              </button>
            );
          })}

          {(statusCounts.Expired ?? 0) > 0 && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('Expired');
                setPage(1);
              }}
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                statusFilter === 'Expired'
                  ? 'bg-[#B45309] text-white'
                  : 'text-[#9A5B13] hover:bg-[#F6E8D5] dark:text-[#FDBA74] dark:hover:bg-[#2D2114]'
              }`}
            >
              <span>Expired</span>
              <span className="px-1.5 py-0.2 rounded text-[11px] font-mono-tabular bg-black/10 dark:bg-white/10">
                {statusCounts.Expired}
              </span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFullAuditCols((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-[#5E5852] dark:text-[#B8B1AA] hover:text-[#191716] dark:hover:text-[#F4F1EE]"
        >
          <Columns3 className="h-3.5 w-3.5" />
          <span>{showFullAuditCols ? 'Compact columns' : 'All 16 audit columns'}</span>
        </button>
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[#8E8780] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search client, phone, code or stylist"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] text-[#191716] dark:text-[#F4F1EE] placeholder:text-[#8E8780] focus:outline-none focus:border-[#6B1D2F]"
          />
        </div>

        <select
          aria-label="Date range filter"
          value={dateWindow}
          onChange={(e) => {
            setDateWindow(e.target.value as 'Upcoming' | 'Today' | 'All');
            setPage(1);
          }}
          className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] text-[#191716] dark:text-[#F4F1EE]"
        >
          <option value="Upcoming">Upcoming</option>
          <option value="Today">Today (10 Dec)</option>
          <option value="All">All dates</option>
        </select>

        <select
          aria-label="Category filter"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] text-[#191716] dark:text-[#F4F1EE]"
        >
          <option value="All categories">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Main Content: List Table OR Day Schedule */}
      {viewMode === 'list' ? (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-semibold text-[#5E5852] dark:text-[#A19B95]">
                  <th className="py-3 px-3.5 w-14">Action</th>
                  <th className="py-3 px-3.5 w-16">Sl. No.</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">When</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Code</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Client</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Phone</th>
                  {showFullAuditCols && <th className="py-3 px-3.5">Age</th>}
                  <th className="py-3 px-3.5">Category</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Stylist</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Services</th>
                  <th className="py-3 px-3.5">Status</th>
                  <th className="py-3 px-3.5">Source</th>
                  {showFullAuditCols && (
                    <>
                      <th className="py-3 px-3.5">Notes</th>
                      <th className="py-3 px-3.5 whitespace-nowrap">Created at</th>
                      <th className="py-3 px-3.5 whitespace-nowrap">Created by</th>
                      <th className="py-3 px-3.5 whitespace-nowrap">Updated at</th>
                      <th className="py-3 px-3.5 whitespace-nowrap">Updated by</th>
                    </>
                  )}
                </tr>
                {/* Column Inline Filter Row */}
                <tr className="bg-[#FDFCFA] dark:bg-[#181615] border-b border-[#EFEAE3] dark:border-[#262321]">
                  <th className="py-1.5 px-3.5" />
                  <th className="py-1.5 px-3.5" />
                  <th className="py-1.5 px-3.5" />
                  <th className="py-1.5 px-3.5">
                    <input
                      type="text"
                      value={codeFilter}
                      onChange={(e) => setCodeFilter(e.target.value)}
                      placeholder="Code..."
                      aria-label="Filter by booking code"
                      className="w-24 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE]"
                    />
                  </th>
                  <th className="py-1.5 px-3.5">
                    <input
                      type="text"
                      value={clientFilter}
                      onChange={(e) => setClientFilter(e.target.value)}
                      placeholder="Client..."
                      aria-label="Filter by client name"
                      className="w-32 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE]"
                    />
                  </th>
                  <th colSpan={showFullAuditCols ? 12 : 7} />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={showFullAuditCols ? 17 : 11}
                      className="py-12 px-6 text-center text-sm text-[#6B6661] dark:text-[#A19B95]"
                    >
                      No appointments match these filters. Try switching back to &ldquo;All&rdquo; or create a new appointment.
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((apt, idx) => (
                    <tr
                      key={apt.id}
                      onClick={() => setSelectedApt(apt)}
                      className="cursor-pointer hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A] transition-colors"
                    >
                      <td
                        className="py-3 px-3.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedApt(apt);
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedApt(apt)}
                          className="p-1.5 rounded-md text-[#6B6661] hover:bg-[#EFEAE3] hover:text-[#191716] dark:text-[#A19B95] dark:hover:bg-[#2A2624]"
                          aria-label={`Inspect ${apt.code}`}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                      <td className="py-3 px-3.5 font-mono-tabular text-xs text-[#746D66] dark:text-[#8E8780]">
                        {(currentPage - 1) * pageSize + idx + 1}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap font-medium text-[#191716] dark:text-[#F4F1EE] tabular-nums">
                        {apt.whenLabel}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap font-mono-tabular text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679]">
                        {apt.code}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <div className="font-medium text-[#191716] dark:text-[#F4F1EE]">
                          {apt.clientName}
                        </div>
                        <div className="text-[11px] text-[#746D66] dark:text-[#8E8780]">
                          {apt.source}
                          {apt.isFirstVisit ? ' · First visit' : ''}
                        </div>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap font-mono-tabular text-xs text-[#443F3B] dark:text-[#D5CEC7]">
                        {apt.phone}
                      </td>
                      {showFullAuditCols && (
                        <td className="py-3 px-3.5 font-mono-tabular text-xs text-[#746D66]">
                          {apt.age ?? '—'}
                        </td>
                      )}
                      <td className="py-3 px-3.5 whitespace-nowrap text-xs text-[#443F3B] dark:text-[#D5CEC7]">
                        {apt.category}
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap text-xs text-[#191716] dark:text-[#F4F1EE]">
                        {apt.stylist}
                      </td>
                      <td className="py-3 px-3.5 text-xs text-[#443F3B] dark:text-[#D5CEC7] max-w-[240px]">
                        <span className="line-clamp-1">{apt.services.join(', ')}</span>
                      </td>
                      <td className="py-3 px-3.5">
                        <AppointmentStatusBadge status={apt.status} />
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap text-xs text-[#6B6661] dark:text-[#A19B95]">
                        {apt.source}
                      </td>
                      {showFullAuditCols && (
                        <>
                          <td className="py-3 px-3.5 text-xs text-[#6B6661] max-w-[160px] truncate">
                            {apt.notes || '—'}
                          </td>
                          <td className="py-3 px-3.5 whitespace-nowrap font-mono-tabular text-xs text-[#746D66]">
                            {apt.createdAt}
                          </td>
                          <td className="py-3 px-3.5 whitespace-nowrap text-xs text-[#746D66]">
                            {apt.createdBy}
                          </td>
                          <td className="py-3 px-3.5 whitespace-nowrap font-mono-tabular text-xs text-[#746D66]">
                            {apt.updatedAt}
                          </td>
                          <td className="py-3 px-3.5 whitespace-nowrap text-xs text-[#746D66]">
                            {apt.updatedBy}
                          </td>
                        </>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Accurate Pagination Footer */}
          <div className="px-4 py-3 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6661] dark:text-[#A19B95]">
            <div className="tabular-nums">
              {filteredAppointments.length === 0
                ? 'Showing 0 of 0'
                : `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(
                    currentPage * pageSize,
                    filteredAppointments.length
                  )} of ${filteredAppointments.length}`}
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
                  className="px-2 py-1 rounded border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE]"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </label>

              <div className="flex items-center gap-1.5 tabular-nums">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1 rounded border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] disabled:opacity-45"
                >
                  Prev
                </button>
                <span>
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1 rounded border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] disabled:opacity-45"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Day Schedule View */
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                Fri, 11 Dec 2026 — Stylist Schedule
              </h2>
              <p className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                Shift hours 10:00 – 20:00 · Click any booking card to confirm or update.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {staff.map((st) => {
              const stylistBookings = filteredAppointments.filter((a) => a.stylist === st.name);
              return (
                <div
                  key={st.id}
                  className="rounded-lg border border-[#E6E0D8] dark:border-[#2B2725] bg-[#FAF8F6] dark:bg-[#1D1B1A] p-3.5 space-y-3"
                >
                  <div className="pb-2 border-b border-[#E6E0D8] dark:border-[#2B2725]">
                    <div className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                      {st.name}
                    </div>
                    <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                      {st.roleTitle}
                    </div>
                  </div>
                  {stylistBookings.length === 0 ? (
                    <p className="text-xs text-[#8E8780] py-4 text-center">
                      No scheduled bookings in current filter.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {stylistBookings.map((apt) => (
                        <button
                          key={apt.id}
                          type="button"
                          onClick={() => setSelectedApt(apt)}
                          className="w-full text-left p-3 rounded-lg bg-white dark:bg-[#171514] border border-[#E2DBD1] dark:border-[#322E2B] hover:border-[#6B1D2F] transition-colors space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-tabular text-xs font-semibold text-[#6B1D2F] dark:text-[#D9B679]">
                              {apt.time24} · {apt.code}
                            </span>
                            <AppointmentStatusBadge status={apt.status} />
                          </div>
                          <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                            {apt.clientName}
                          </div>
                          <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                            {apt.services.join(', ')}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Appointment Detail & Workflow Drawer */}
      {selectedApt && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="w-full max-w-md bg-white dark:bg-[#171514] h-full border-l border-[#E6E0D8] dark:border-[#262321] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#EFEAE3] dark:border-[#262321] flex items-center justify-between">
              <div>
                <div className="text-xs font-mono-tabular font-semibold text-[#6B1D2F] dark:text-[#D9B679]">
                  {selectedApt.code}
                </div>
                <h2 className="text-lg font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                  {selectedApt.clientName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApt(null)}
                className="p-2 rounded-lg text-[#6B6661] hover:bg-[#F2EEE9] dark:hover:bg-[#23201E]"
                aria-label="Close drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
              <div className="flex items-center justify-between">
                <AppointmentStatusBadge status={selectedApt.status} />
                <span className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                  {selectedApt.source}
                  {selectedApt.isFirstVisit ? ' · First visit' : ''}
                </span>
              </div>

              <div className="rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-[#EDE8E1] dark:border-[#2B2725] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6B6661] dark:text-[#A19B95]">When</span>
                  <span className="font-medium text-[#191716] dark:text-[#F4F1EE] tabular-nums">
                    {selectedApt.whenLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6661] dark:text-[#A19B95]">Phone</span>
                  <span className="font-mono-tabular text-[#191716] dark:text-[#F4F1EE]">
                    {selectedApt.phone}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6661] dark:text-[#A19B95]">Category</span>
                  <span className="text-[#191716] dark:text-[#F4F1EE]">{selectedApt.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6661] dark:text-[#A19B95]">Stylist</span>
                  <span className="font-medium text-[#191716] dark:text-[#F4F1EE]">
                    {selectedApt.stylist}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6661] dark:text-[#A19B95]">Estimated total</span>
                  <span className="font-mono-tabular font-semibold text-[#191716] dark:text-[#F4F1EE]">
                    ₹{selectedApt.estimatedTotal.toLocaleString('en-IN')} ({selectedApt.durationMin} min)
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#5E5852] dark:text-[#A19B95] mb-2">
                  Services booked
                </h3>
                <ul className="space-y-1.5">
                  {selectedApt.services.map((srv) => (
                    <li
                      key={srv}
                      className="px-3 py-2 rounded-lg border border-[#EFEAE3] dark:border-[#2B2725] text-xs font-medium text-[#191716] dark:text-[#F4F1EE]"
                    >
                      {srv}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#5E5852] dark:text-[#A19B95] mb-1">
                  Booking notes
                </h3>
                <p className="text-xs text-[#443F3B] dark:text-[#D5CEC7] p-3 rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-[#EDE8E1] dark:border-[#2B2725]">
                  {selectedApt.notes || 'No notes recorded.'}
                </p>
              </div>

              <div className="pt-2 border-t border-[#EFEAE3] dark:border-[#262321] text-[11px] text-[#746D66] dark:text-[#8E8780] space-y-1">
                <div>
                  Created: {selectedApt.createdAt} · by {selectedApt.createdBy}
                </div>
                <div>
                  Updated: {selectedApt.updatedAt} · by {selectedApt.updatedBy}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedApt.id, 'Confirmed');
                    setSelectedApt({ ...selectedApt, status: 'Confirmed' });
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#1D4ED8] hover:bg-[#1E40AF] text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Confirm booking</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedApt.id, 'Completed');
                    setSelectedApt({ ...selectedApt, status: 'Completed' });
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#157347] hover:bg-[#115E3A] text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Complete &amp; bill</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedApt.id, 'No-show');
                    setSelectedApt({ ...selectedApt, status: 'No-show' });
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-[#B91C1C] dark:text-[#FCA5A5]"
                >
                  No-show
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateStatus(selectedApt.id, 'Cancelled');
                    setSelectedApt({ ...selectedApt, status: 'Cancelled' });
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-[#443F3B] dark:text-[#D5CEC7]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAppointment(selectedApt.id);
                    setSelectedApt(null);
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#FACACA] dark:border-[#522427] bg-[#FEF2F2] dark:bg-[#2D1517] text-[#B91C1C] dark:text-[#FCA5A5]"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Appointment Modal */}
      {createModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-apt-title"
        >
          <form
            onSubmit={handleSubmitNew}
            className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#EFEAE3] dark:border-[#262321] flex items-center justify-between">
              <h2
                id="new-apt-title"
                className="text-lg font-display font-semibold text-[#191716] dark:text-[#F4F1EE]"
              >
                New appointment
              </h2>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6B6661] hover:bg-[#F2EEE9] dark:hover:bg-[#23201E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-sm">
              {formError && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2D1517] border border-[#FACACA] dark:border-[#522427] text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Client name *
                  </label>
                  <input
                    type="text"
                    required
                    list="existing-clients-list"
                    value={formClientName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormClientName(val);
                      const match = clients.find(
                        (c) => c.name.toLowerCase() === val.toLowerCase()
                      );
                      if (match) setFormPhone(match.mobile);
                    }}
                    placeholder="Select or type client name"
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                  <datalist id="existing-clients-list">
                    {clients.map((c) => (
                      <option key={c.id} value={c.name} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Mobile number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="90000 00000"
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formDateISO}
                    onChange={(e) => setFormDateISO(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    value={formTime24}
                    onChange={(e) => setFormTime24(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Age (opt.)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={110}
                    value={formAge}
                    onChange={(e) => setFormAge(e.target.value)}
                    placeholder="—"
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Source
                  </label>
                  <select
                    value={formSource}
                    onChange={(e) => setFormSource(e.target.value as AppointmentSource)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    <option value="Walk-in">Walk-in</option>
                    <option value="Phone">Phone</option>
                    <option value="Website">Website</option>
                    <option value="Instagram">Instagram</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Stylist
                  </label>
                  <select
                    value={formStylist}
                    onChange={(e) => setFormStylist(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    {staff.map((st) => (
                      <option key={st.id} value={st.name}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Initial Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as AppointmentStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Requested">Requested</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1.5">
                  Services *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2.5 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]">
                  {services.map((srv) => {
                    const checked = formSelectedServices.includes(srv.name);
                    return (
                      <label
                        key={srv.id}
                        className="flex items-center justify-between gap-2 px-2 py-1.5 rounded hover:bg-white dark:hover:bg-[#23201E] cursor-pointer text-xs"
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormSelectedServices((prev) => [...prev, srv.name]);
                              } else {
                                setFormSelectedServices((prev) =>
                                  prev.filter((item) => item !== srv.name)
                                );
                              }
                            }}
                          />
                          <span>{srv.name}</span>
                        </span>
                        <span className="font-mono-tabular text-[#6B6661] dark:text-[#A19B95]">
                          ₹{srv.price.toLocaleString('en-IN')}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Preferences, patch test notes, or bridal trial details"
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-[#443F3B] dark:text-[#D5CEC7]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white"
              >
                Save appointment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
