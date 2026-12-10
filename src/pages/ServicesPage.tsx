import { useMemo, useState } from 'react';
import {
  Columns3,
  Info,
  MoreHorizontal,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { SalonService, StaffMember } from '../types';
import { NewServiceMarker, WebsiteVisibilityState } from '../components/StatusBadge';

interface ServicesPageProps {
  services: SalonService[];
  categories: string[];
  staff: StaffMember[];
  onAddService: (srv: Omit<SalonService, 'id' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>) => void;
  onUpdateService: (id: string, patch: Partial<SalonService>) => void;
  onDeleteService: (id: string) => void;
  onAddCategory: (category: string) => void;
  onDeleteCategory: (category: string) => void;
}

export function ServicesPage({
  services,
  categories,
  staff,
  onAddService,
  onUpdateService,
  onDeleteService,
  onAddCategory,
  onDeleteCategory,
}: ServicesPageProps) {
  const [serviceFilter, setServiceFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priceFilter, setPriceFilter] = useState('');
  const [durationFilter, setDurationFilter] = useState('');
  const [showAuditCols, setShowAuditCols] = useState(false);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<SalonService | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState(categories[0] || 'Hair');
  const [formPrice, setFormPrice] = useState('1000');
  const [formDuration, setFormDuration] = useState('45');
  const [formDoneBy, setFormDoneBy] = useState<string[]>(['Ananya']);
  const [formIncentive, setFormIncentive] = useState('Staff %');
  const [formOnWebsite, setFormOnWebsite] = useState(true);
  const [formIsNew, setFormIsNew] = useState(false);

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      if (
        serviceFilter.trim() &&
        !s.name.toLowerCase().includes(serviceFilter.trim().toLowerCase())
      ) {
        return false;
      }
      if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
      if (priceFilter.trim() && !String(s.price).includes(priceFilter.trim())) return false;
      if (durationFilter.trim() && !String(s.durationMin).includes(durationFilter.trim())) {
        return false;
      }
      return true;
    });
  }, [services, serviceFilter, categoryFilter, priceFilter, durationFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredServices.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedRows = filteredServices.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const openAddModal = () => {
    setEditingService(null);
    setFormName('');
    setFormCategory(categories[0] || 'Hair');
    setFormPrice('1200');
    setFormDuration('60');
    setFormDoneBy([staff[0]?.name.split(' ')[0] || 'Ananya']);
    setFormIncentive('Staff %');
    setFormOnWebsite(true);
    setFormIsNew(true);
    setModalOpen(true);
  };

  const openEditModal = (srv: SalonService) => {
    setEditingService(srv);
    setFormName(srv.name);
    setFormCategory(srv.category);
    setFormPrice(String(srv.price));
    setFormDuration(String(srv.durationMin));
    setFormDoneBy(srv.doneBy);
    setFormIncentive(srv.incentive);
    setFormOnWebsite(srv.onWebsite);
    setFormIsNew(Boolean(srv.isNew));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const payload = {
      name: formName.trim(),
      category: formCategory,
      price: Math.max(0, Number(formPrice) || 0),
      durationMin: Math.max(5, Number(formDuration) || 30),
      doneBy: formDoneBy.length > 0 ? formDoneBy : ['Ananya'],
      incentive: formIncentive.trim() || 'Staff %',
      onWebsite: formOnWebsite,
      isNew: formIsNew,
    };

    if (editingService) {
      onUpdateService(editingService.id, payload);
    } else {
      onAddService(payload);
    }
    setModalOpen(false);
  };

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryInput.trim()) return;
    onAddCategory(newCategoryInput.trim());
    setNewCategoryInput('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
              Services
            </h1>
            <span
              title="Services marked Visible publish immediately to the public booking website."
              className="text-[#8E8780] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
            Add or change services any time; visible ones show on the website automatically.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAuditCols((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] text-[#5E5852] dark:text-[#B8B1AA]"
          >
            <Columns3 className="h-3.5 w-3.5" />
            <span>{showAuditCols ? 'Hide audit columns' : 'Show audit columns'}</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add service</span>
          </button>
        </div>
      </div>

      {/* Services Table */}
      <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-semibold text-[#5E5852] dark:text-[#A19B95]">
                <th className="py-3 px-3.5 w-16">Action</th>
                <th className="py-3 px-3.5">Service</th>
                <th className="py-3 px-3.5">Category</th>
                <th className="py-3 px-3.5 text-right">Price</th>
                <th className="py-3 px-3.5 text-right">Duration</th>
                <th className="py-3 px-3.5">Done by</th>
                <th className="py-3 px-3.5">Incentive</th>
                <th className="py-3 px-3.5">On website</th>
                {showAuditCols && (
                  <>
                    <th className="py-3 px-3.5 whitespace-nowrap">Created at</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Created by</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Updated at</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Updated by</th>
                  </>
                )}
              </tr>
              <tr className="bg-[#FDFCFA] dark:bg-[#181615] border-b border-[#EFEAE3] dark:border-[#262321]">
                <th className="py-1.5 px-3.5" />
                <th className="py-1.5 px-3.5">
                  <input
                    type="text"
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    placeholder="Service..."
                    aria-label="Filter by service name"
                    className="w-40 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  />
                </th>
                <th className="py-1.5 px-3.5">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    aria-label="Filter by category"
                    className="px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                  >
                    <option value="All">All</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </th>
                <th className="py-1.5 px-3.5 text-right">
                  <input
                    type="text"
                    value={priceFilter}
                    onChange={(e) => setPriceFilter(e.target.value)}
                    placeholder="₹..."
                    aria-label="Filter by price"
                    className="w-20 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-right"
                  />
                </th>
                <th className="py-1.5 px-3.5 text-right">
                  <input
                    type="text"
                    value={durationFilter}
                    onChange={(e) => setDurationFilter(e.target.value)}
                    placeholder="min..."
                    aria-label="Filter by duration"
                    className="w-20 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-right"
                  />
                </th>
                <th colSpan={showAuditCols ? 7 : 3} />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              {paginatedRows.map((srv) => (
                <tr
                  key={srv.id}
                  className="hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A] transition-colors"
                >
                  <td className="py-2.5 px-3.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(srv)}
                        className="p-1.5 rounded-md text-[#6B6661] hover:bg-[#EFEAE3] dark:hover:bg-[#2A2624]"
                        aria-label={`Edit ${srv.name}`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                  <td className="py-2.5 px-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(srv)}
                        className="font-medium text-[#191716] dark:text-[#F4F1EE] hover:text-[#6B1D2F] dark:hover:text-[#D9B679] text-left"
                      >
                        {srv.name}
                      </button>
                      {srv.isNew && <NewServiceMarker />}
                    </div>
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-[#443F3B] dark:text-[#D5CEC7]">
                    {srv.category}
                  </td>
                  <td className="py-2.5 px-3.5 text-right font-mono-tabular font-medium text-[#191716] dark:text-[#F4F1EE]">
                    ₹{srv.price.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-3.5 text-right font-mono-tabular text-xs text-[#5E5852] dark:text-[#A19B95]">
                    {srv.durationMin} min
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-[#443F3B] dark:text-[#D5CEC7]">
                    {srv.doneBy.join(', ')}
                  </td>
                  <td className="py-2.5 px-3.5 text-xs text-[#6B6661] dark:text-[#A19B95]">
                    {srv.incentive}
                  </td>
                  <td className="py-2.5 px-3.5">
                    <button
                      type="button"
                      onClick={() => onUpdateService(srv.id, { onWebsite: !srv.onWebsite })}
                      title="Click to toggle website visibility"
                      className="hover:opacity-80 transition-opacity"
                    >
                      <WebsiteVisibilityState visible={srv.onWebsite} />
                    </button>
                  </td>
                  {showAuditCols && (
                    <>
                      <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#746D66] whitespace-nowrap">
                        {srv.createdAt}
                      </td>
                      <td className="py-2.5 px-3.5 text-xs text-[#746D66]">{srv.createdBy}</td>
                      <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#746D66] whitespace-nowrap">
                        {srv.updatedAt}
                      </td>
                      <td className="py-2.5 px-3.5 text-xs text-[#746D66]">{srv.updatedBy}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6661] dark:text-[#A19B95]">
          <div className="tabular-nums">
            Showing {(currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, filteredServices.length)} of {filteredServices.length}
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

      {/* Categories Management Section (preserved from bottom of Screen 06 Markdown) */}
      <section className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
              Categories
            </h2>
            <p className="text-xs text-[#6B6661] dark:text-[#A19B95]">
              Service groups used in Appointment filters and website navigation.
            </p>
          </div>

          <form onSubmit={handleAddCategorySubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={newCategoryInput}
              onChange={(e) => setNewCategoryInput(e.target.value)}
              placeholder="New category name"
              className="px-3 py-1.5 text-xs rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white whitespace-nowrap"
            >
              Add
            </button>
          </form>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {categories.map((cat) => {
            const count = services.filter((s) => s.category === cat).length;
            return (
              <div
                key={cat}
                className="px-3.5 py-2.5 rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-[#E6E0D8] dark:border-[#2B2725] flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                    {cat}
                  </div>
                  <div className="text-[11px] text-[#746D66] dark:text-[#8E8780] tabular-nums">
                    {count} {count === 1 ? 'service' : 'services'}
                  </div>
                </div>
                {count === 0 && (
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat)}
                    className="p-1 text-[#8E8780] hover:text-[#B91C1C]"
                    title="Delete unused category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Add / Edit Service Modal */}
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
                {editingService ? `Edit ${editingService.name}` : 'Add service'}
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
              <div>
                <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                  Service name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    min={5}
                    step={5}
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1.5">
                  Done by
                </label>
                <div className="flex flex-wrap gap-2">
                  {staff.map((st) => {
                    const first = st.name.split(' ')[0];
                    const checked = formDoneBy.includes(first);
                    return (
                      <label
                        key={st.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] text-xs cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormDoneBy((prev) => [...prev, first]);
                            } else {
                              setFormDoneBy((prev) => prev.filter((item) => item !== first));
                            }
                          }}
                        />
                        <span>{first}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Incentive rule
                  </label>
                  <input
                    type="text"
                    value={formIncentive}
                    onChange={(e) => setFormIncentive(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                </div>
                <div className="flex flex-col justify-end gap-2 pb-1">
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formOnWebsite}
                      onChange={(e) => setFormOnWebsite(e.target.checked)}
                    />
                    <span>Visible on booking website</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formIsNew}
                      onChange={(e) => setFormIsNew(e.target.checked)}
                    />
                    <span>Highlight as &ldquo;New&rdquo;</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex items-center justify-between">
              {editingService ? (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteService(editingService.id);
                    setModalOpen(false);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] border border-[#FACACA]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              ) : (
                <div />
              )}
              <div className="flex gap-2">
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
                  {editingService ? 'Save changes' : 'Create service'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
