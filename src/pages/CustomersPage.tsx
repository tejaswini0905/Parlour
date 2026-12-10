import { useMemo, useState } from 'react';
import {
  Info,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Client, ClientGender, WhatsAppConsent } from '../types';
import { WhatsAppConsentText } from '../components/StatusBadge';

interface CustomersPageProps {
  clients: Client[];
  genderOptions: string[];
  onAddClient: (client: Omit<Client, 'id' | 'addedDate'>) => void;
  onUpdateClient: (id: string, patch: Partial<Client>) => void;
  onDeleteClient: (id: string) => void;
  onImportClients: (rows: Omit<Client, 'id' | 'addedDate'>[]) => number;
}

export function CustomersPage({
  clients,
  genderOptions,
  onAddClient,
  onUpdateClient,
  onDeleteClient,
  onImportClients,
}: CustomersPageProps) {
  const [nameFilter, setNameFilter] = useState('');
  const [mobileFilter, setMobileFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState<'All' | ClientGender | 'Unspecified'>('All');
  const [consentFilter, setConsentFilter] = useState<'All' | WhatsAppConsent>('All');
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  // Add / Edit Form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formGender, setFormGender] = useState<ClientGender>('');
  const [formBirthday, setFormBirthday] = useState('');
  const [formWhatsApp, setFormWhatsApp] = useState<WhatsAppConsent>('Not agreed');
  const [formError, setFormError] = useState('');

  // CSV Import State
  const [csvText, setCsvText] = useState(
    'Name,Mobile,Gender,Birthday,WhatsApp\nDiya Kapoor,98201 11223,Female,14 Dec,Agreed'
  );
  const [importFeedback, setImportFeedback] = useState('');

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      if (nameFilter.trim() && !c.name.toLowerCase().includes(nameFilter.trim().toLowerCase())) {
        return false;
      }
      if (
        mobileFilter.trim() &&
        !c.mobile.replace(/\s+/g, '').includes(mobileFilter.trim().replace(/\s+/g, ''))
      ) {
        return false;
      }
      if (genderFilter === 'Unspecified' && c.gender !== '') return false;
      if (genderFilter !== 'All' && genderFilter !== 'Unspecified' && c.gender !== genderFilter) {
        return false;
      }
      if (consentFilter !== 'All' && c.whatsapp !== consentFilter) return false;
      return true;
    });
  }, [clients, nameFilter, mobileFilter, genderFilter, consentFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredClients.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedRows = filteredClients.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const openNewClientModal = () => {
    setEditingId(null);
    setFormName('');
    setFormMobile('');
    setFormGender('');
    setFormBirthday('');
    setFormWhatsApp('Not agreed');
    setFormError('');
    setAddModalOpen(true);
  };

  const openEditClientModal = (c: Client) => {
    setEditingId(c.id);
    setFormName(c.name);
    setFormMobile(c.mobile);
    setFormGender(c.gender);
    setFormBirthday(c.birthday);
    setFormWhatsApp(c.whatsapp);
    setFormError('');
    setAddModalOpen(true);
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedDigits = formMobile.replace(/\D/g, '');
    if (!formName.trim()) {
      setFormError('Client name is required.');
      return;
    }
    if (cleanedDigits.length < 10) {
      setFormError('Enter a valid 10-digit mobile number.');
      return;
    }
    const duplicate = clients.find(
      (c) =>
        c.id !== editingId && c.mobile.replace(/\D/g, '') === cleanedDigits
    );
    if (duplicate) {
      setFormError(`Mobile number already belongs to "${duplicate.name}". Mobile keeps each client unique.`);
      return;
    }

    const formattedMobile =
      cleanedDigits.length === 10
        ? `${cleanedDigits.slice(0, 5)} ${cleanedDigits.slice(5)}`
        : formMobile.trim();

    if (editingId) {
      onUpdateClient(editingId, {
        name: formName.trim(),
        mobile: formattedMobile,
        gender: formGender,
        birthday: formBirthday.trim(),
        whatsapp: formWhatsApp,
      });
      if (selectedClient?.id === editingId) {
        setSelectedClient({
          ...selectedClient,
          name: formName.trim(),
          mobile: formattedMobile,
          gender: formGender,
          birthday: formBirthday.trim(),
          whatsapp: formWhatsApp,
        });
      }
    } else {
      onAddClient({
        name: formName.trim(),
        mobile: formattedMobile,
        gender: formGender,
        birthday: formBirthday.trim(),
        whatsapp: formWhatsApp,
      });
    }

    setAddModalOpen(false);
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: Omit<Client, 'id' | 'addedDate'>[] = [];
    lines.forEach((line, index) => {
      const cols = line.split(',').map((s) => s.trim());
      if (index === 0 && cols[0]?.toLowerCase() === 'name') return;
      if (!cols[0] || !cols[1]) return;
      const g = cols[2] === 'Female' || cols[2] === 'Male' || cols[2] === 'Other' ? cols[2] : '';
      const wa =
        cols[4] === 'Agreed' || cols[4] === 'No messages' ? cols[4] : 'Not agreed';
      parsed.push({
        name: cols[0],
        mobile: cols[1],
        gender: g,
        birthday: cols[3] || '',
        whatsapp: wa,
      });
    });

    const addedCount = onImportClients(parsed);
    setImportFeedback(`Imported ${addedCount} unique client(s). Duplicate mobile numbers were skipped.`);
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
              Customers
            </h1>
            <span
              title="Every client record is deduplicated by mobile number. WhatsApp consent controls Reminder outreach."
              className="text-[#8E8780] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
            Client profiles, birthdays and WhatsApp consent. The mobile number keeps each client unique.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setImportFeedback('');
              setImportModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] text-[#191716] dark:text-[#F4F1EE] hover:bg-[#F5F1EC] dark:hover:bg-[#23201E] transition-colors whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import CSV</span>
          </button>

          <button
            type="button"
            onClick={openNewClientModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add client</span>
          </button>
        </div>
      </div>

      {/* Quick Filter Strip */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="h-4 w-4 text-[#8E8780] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={nameFilter}
            onChange={(e) => {
              setNameFilter(e.target.value);
              setPage(1);
            }}
            placeholder="Search client name..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] text-[#191716] dark:text-[#F4F1EE]"
          />
        </div>

        <select
          aria-label="Filter by WhatsApp consent"
          value={consentFilter}
          onChange={(e) => {
            setConsentFilter(e.target.value as 'All' | WhatsAppConsent);
            setPage(1);
          }}
          className="px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] text-[#191716] dark:text-[#F4F1EE]"
        >
          <option value="All">All WhatsApp statuses</option>
          <option value="Agreed">Agreed</option>
          <option value="Not agreed">Not agreed</option>
          <option value="No messages">No messages</option>
        </select>

        <span className="text-xs text-[#6B6661] dark:text-[#A19B95] tabular-nums ml-auto">
          {filteredClients.length} of {clients.length} clients
        </span>
      </div>

      {/* Clients Table */}
      <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-semibold text-[#5E5852] dark:text-[#A19B95]">
                <th className="py-3 px-3.5 w-14">Action</th>
                <th className="py-3 px-3.5 w-16">Sl. No.</th>
                <th className="py-3 px-3.5">Name</th>
                <th className="py-3 px-3.5">Mobile</th>
                <th className="py-3 px-3.5">Gender</th>
                <th className="py-3 px-3.5">Birthday</th>
                <th className="py-3 px-3.5">WhatsApp</th>
                <th className="py-3 px-3.5">Added</th>
              </tr>
              {/* Inline Column Filters matching original UI */}
              <tr className="bg-[#FDFCFA] dark:bg-[#181615] border-b border-[#EFEAE3] dark:border-[#262321]">
                <th className="py-1.5 px-3.5" />
                <th className="py-1.5 px-3.5" />
                <th className="py-1.5 px-3.5">
                  <input
                    type="text"
                    value={nameFilter}
                    onChange={(e) => {
                      setNameFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter name column"
                    placeholder="Name..."
                    className="w-36 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  />
                </th>
                <th className="py-1.5 px-3.5">
                  <input
                    type="text"
                    value={mobileFilter}
                    onChange={(e) => {
                      setMobileFilter(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Filter mobile column"
                    placeholder="Mobile..."
                    className="w-32 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  />
                </th>
                <th className="py-1.5 px-3.5">
                  <select
                    aria-label="Filter gender column"
                    value={genderFilter}
                    onChange={(e) => {
                      setGenderFilter(e.target.value as 'All' | ClientGender | 'Unspecified');
                      setPage(1);
                    }}
                    className="px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  >
                    <option value="All">All</option>
                    {genderOptions.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                    <option value="Unspecified">Unspecified</option>
                  </select>
                </th>
                <th colSpan={3} />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              {paginatedRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 px-6 text-center text-sm text-[#6B6661]">
                    No customers match your filters.
                  </td>
                </tr>
              ) : (
                paginatedRows.map((client, idx) => (
                  <tr
                    key={client.id}
                    onClick={() => setSelectedClient(client)}
                    className="cursor-pointer hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A] transition-colors"
                  >
                    <td
                      className="py-2.5 px-3.5"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedClient(client);
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedClient(client)}
                        className="p-1.5 rounded-md text-[#6B6661] hover:bg-[#EFEAE3] dark:hover:bg-[#2A2624]"
                        aria-label={`Manage ${client.name}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                    <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#746D66] dark:text-[#8E8780]">
                      {(currentPage - 1) * pageSize + idx + 1}
                    </td>
                    <td className="py-2.5 px-3.5 font-medium text-[#191716] dark:text-[#F4F1EE]">
                      {client.name}
                    </td>
                    <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#443F3B] dark:text-[#D5CEC7] whitespace-nowrap">
                      {client.mobile}
                    </td>
                    <td className="py-2.5 px-3.5 text-xs text-[#5E5852] dark:text-[#A19B95]">
                      {client.gender || '—'}
                    </td>
                    <td className="py-2.5 px-3.5 text-xs text-[#5E5852] dark:text-[#A19B95] whitespace-nowrap">
                      {client.birthday || '—'}
                    </td>
                    <td className="py-2.5 px-3.5">
                      <WhatsAppConsentText consent={client.whatsapp} />
                    </td>
                    <td className="py-2.5 px-3.5 text-xs font-mono-tabular text-[#6B6661] dark:text-[#A19B95] whitespace-nowrap">
                      {client.addedDate}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6661] dark:text-[#A19B95]">
          <div className="tabular-nums">
            {filteredClients.length === 0
              ? 'Showing 0 of 0'
              : `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(
                  currentPage * pageSize,
                  filteredClients.length
                )} of ${filteredClients.length}`}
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

      {/* Client Detail Drawer */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="w-full max-w-md bg-white dark:bg-[#171514] h-full border-l border-[#E6E0D8] dark:border-[#262321] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#EFEAE3] dark:border-[#262321] flex items-center justify-between">
              <div>
                <div className="text-xs font-mono-tabular text-[#6B6661] dark:text-[#A19B95]">
                  {selectedClient.mobile}
                </div>
                <h2 className="text-lg font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                  {selectedClient.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClient(null)}
                className="p-2 rounded-lg text-[#6B6661] hover:bg-[#F2EEE9] dark:hover:bg-[#23201E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 p-6 space-y-5 text-sm overflow-y-auto">
              <div className="rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-[#EDE8E1] dark:border-[#2B2725] p-4 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#6B6661] dark:text-[#A19B95]">Gender</span>
                  <span>{selectedClient.gender || 'Unspecified'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6661] dark:text-[#A19B95]">Birthday</span>
                  <span>{selectedClient.birthday || 'Not recorded'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6661] dark:text-[#A19B95]">Added on</span>
                  <span className="font-mono-tabular">{selectedClient.addedDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6661] dark:text-[#A19B95]">Last visit</span>
                  <span>{selectedClient.lastVisit || 'No visits yet'}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5E5852] dark:text-[#A19B95] mb-2">
                  WhatsApp consent preference
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Agreed', 'Not agreed', 'No messages'] as WhatsAppConsent[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        onUpdateClient(selectedClient.id, { whatsapp: opt });
                        setSelectedClient({ ...selectedClient, whatsapp: opt });
                      }}
                      className={`px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        selectedClient.whatsapp === opt
                          ? 'bg-[#6B1D2F] text-white border-[#6B1D2F] dark:bg-[#D9B679] dark:text-[#191716] dark:border-[#D9B679]'
                          : 'bg-white dark:bg-[#1D1B1A] border-[#DDD5CB] dark:border-[#342F2D] text-[#443F3B] dark:text-[#D5CEC7]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onDeleteClient(selectedClient.id);
                  setSelectedClient(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] dark:bg-[#2D1517] border border-[#FACACA] dark:border-[#522427]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
              <button
                type="button"
                onClick={() => openEditClientModal(selectedClient)}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white"
              >
                Edit profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Client Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveClient}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#EFEAE3] dark:border-[#262321] flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                {editingId ? 'Edit client' : 'Add client'}
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6B6661] hover:bg-[#F2EEE9] dark:hover:bg-[#23201E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              {formError && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2D1517] border border-[#FACACA] text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                  {formError}
                </div>
              )}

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
                  Mobile number (unique identifier) *
                </label>
                <input
                  type="tel"
                  required
                  value={formMobile}
                  onChange={(e) => setFormMobile(e.target.value)}
                  placeholder="90000 00000"
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Gender
                  </label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as ClientGender)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    <option value="">Unspecified</option>
                    {genderOptions.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Birthday (e.g. 18 Nov)
                  </label>
                  <input
                    type="text"
                    value={formBirthday}
                    onChange={(e) => setFormBirthday(e.target.value)}
                    placeholder="DD MMM"
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                  WhatsApp consent
                </label>
                <select
                  value={formWhatsApp}
                  onChange={(e) => setFormWhatsApp(e.target.value as WhatsAppConsent)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                >
                  <option value="Not agreed">Not agreed</option>
                  <option value="Agreed">Agreed</option>
                  <option value="No messages">No messages</option>
                </select>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white"
              >
                {editingId ? 'Save changes' : 'Add client'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Import CSV Modal */}
      {importModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleImportSubmit}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#EFEAE3] dark:border-[#262321] flex items-center justify-between">
              <h2 className="text-lg font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                Import clients from CSV
              </h2>
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6B6661] hover:bg-[#F2EEE9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-xs">
              <p className="text-[#6B6661] dark:text-[#A19B95]">
                Paste CSV lines with columns: <code className="font-mono-tabular">Name,Mobile,Gender,Birthday,WhatsApp</code>. Duplicate mobile numbers are automatically skipped.
              </p>
              <textarea
                rows={5}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
              />
              {importFeedback && (
                <div className="p-2.5 rounded-lg bg-[#EDF9F2] dark:bg-[#132A1E] text-[#157347] dark:text-[#6EE7B7]">
                  {importFeedback}
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white"
              >
                Run CSV import
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
