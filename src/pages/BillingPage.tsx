import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Columns3,
  CreditCard,
  Info,
  MoreHorizontal,
  Plus,
  Receipt,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  BillLineItem,
  BillRecord,
  Client,
  InventoryItem,
  SalonService,
  SalonSetupConfig,
  StaffMember,
} from '../types';

interface BillingPageProps {
  bills: BillRecord[];
  clients: Client[];
  services: SalonService[];
  inventory: InventoryItem[];
  staff: StaffMember[];
  salonSetup: SalonSetupConfig;
  onCreateBill: (bill: Omit<BillRecord, 'id' | 'billNo' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>) => void;
  onRefundBill: (billId: string) => void;
}

export function BillingPage({
  bills,
  clients,
  services,
  inventory,
  staff,
  salonSetup,
  onCreateBill,
  onRefundBill,
}: BillingPageProps) {
  const [activeTab, setActiveTab] = useState<'Bills' | 'New bill'>('Bills');
  const [billNoFilter, setBillNoFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [clientFilter, setClientFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Refunded'>('All');
  const [showAuditCols, setShowAuditCols] = useState(false);
  const [pageSize, setPageSize] = useState(25);
  const [page, setPage] = useState(1);

  const [selectedBill, setSelectedBill] = useState<BillRecord | null>(null);

  // New Bill Builder State
  const [posClientName, setPosClientName] = useState(clients[18]?.name || 'Priya Sharma');
  const [posMobile, setPosMobile] = useState(clients[18]?.mobile || '90000 00001');
  const [posItems, setPosItems] = useState<BillLineItem[]>([
    {
      id: 'li-init',
      type: 'service',
      name: 'Haircut & Blow-dry',
      staffName: 'Ananya Rao',
      qty: 1,
      unitPrice: 500,
    },
  ]);
  const [posDiscountPct, setPosDiscountPct] = useState(0);
  const [posSplitMode, setPosSplitMode] = useState(false);
  const [posPayPrimary, setPosPayPrimary] = useState(salonSetup.paymentModes[1] || 'UPI');
  const [posPaySecondary, setPosPaySecondary] = useState(salonSetup.paymentModes[0] || 'Cash');
  const [posError, setPosError] = useState('');

  const retailProducts = useMemo(
    () => inventory.filter((i) => i.sellingPrice !== null && i.inStock > 0),
    [inventory]
  );

  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (billNoFilter.trim() && !b.billNo.toLowerCase().includes(billNoFilter.trim().toLowerCase())) {
        return false;
      }
      if (dateFilter && b.dateISO !== dateFilter) return false;
      if (
        clientFilter.trim() &&
        !b.clientName.toLowerCase().includes(clientFilter.trim().toLowerCase()) &&
        !b.mobile.replace(/\s+/g, '').includes(clientFilter.trim().replace(/\s+/g, ''))
      ) {
        return false;
      }
      return true;
    });
  }, [bills, statusFilter, billNoFilter, dateFilter, clientFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredBills.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedBills = filteredBills.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const summary = useMemo(() => {
    const paidBills = bills.filter((b) => b.status === 'Paid');
    const refundedBills = bills.filter((b) => b.status === 'Refunded');
    const paidSum = paidBills.reduce((s, b) => s + b.total, 0);
    const refundSum = refundedBills.reduce((s, b) => s + b.total, 0);
    return {
      totalCount: bills.length,
      paidCount: paidBills.length,
      paidSum,
      refundSum,
    };
  }, [bills]);

  // POS Totals
  const subtotal = useMemo(
    () => posItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0),
    [posItems]
  );
  const discountAmount = Math.round((subtotal * posDiscountPct) / 100);
  const taxable = Math.max(0, subtotal - discountAmount);
  const gstAmount = salonSetup.chargeGst ? Math.round(taxable * 0.18 * 100) / 100 : 0;
  const grandTotal = Math.round((taxable + gstAmount) * 100) / 100;

  const handleAddLineItem = (type: 'service' | 'product', itemName: string) => {
    if (type === 'service') {
      const srv = services.find((s) => s.name === itemName);
      if (!srv) return;
      setPosItems((prev) => [
        ...prev,
        {
          id: `li-${Date.now()}-${Math.random()}`,
          type: 'service',
          name: srv.name,
          staffName: staff.find((st) => st.name.startsWith(srv.doneBy[0] || ''))?.name || staff[0]?.name || 'Ananya Rao',
          qty: 1,
          unitPrice: srv.price,
        },
      ]);
    } else {
      const prod = retailProducts.find((p) => p.name === itemName);
      if (!prod || prod.sellingPrice === null) return;
      setPosItems((prev) => [
        ...prev,
        {
          id: `li-${Date.now()}-${Math.random()}`,
          type: 'product',
          name: prod.name,
          staffName: staff[0]?.name || 'Ananya Rao',
          qty: 1,
          unitPrice: prod.sellingPrice!,
        },
      ]);
    }
  };

  const handleSaveNewBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posClientName.trim() || !posMobile.trim()) {
      setPosError('Client name and mobile number are required.');
      return;
    }
    if (posItems.length === 0) {
      setPosError('Add at least one service or product line item.');
      return;
    }
    if (posDiscountPct > salonSetup.maxStaffDiscountPct) {
      setPosError(
        `Discount exceeds staff limit (${salonSetup.maxStaffDiscountPct}% configured in Salon Setup).`
      );
      return;
    }

    const paidByLabel =
      posSplitMode && posPayPrimary !== posPaySecondary
        ? `${posPayPrimary} + ${posPaySecondary}`
        : posPayPrimary;

    onCreateBill({
      dateLabel: '10 Dec 2026',
      dateISO: '2026-12-10',
      clientName: posClientName.trim(),
      mobile: posMobile.trim(),
      paidBy: paidByLabel,
      total: grandTotal,
      status: 'Paid',
      items: posItems,
      discountPct: posDiscountPct,
      gstApplied: salonSetup.chargeGst,
    });

    setPosError('');
    setActiveTab('Bills');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
              Billing
            </h1>
            <span
              title="Every bill is settled immediately. Stock, client history, and staff incentives sync on save."
              className="text-[#8E8780] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
            Every bill is fully paid. Stock, client history and staff incentives update when you save.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-[#EFEAE3] dark:bg-[#221F1D] border border-[#E2DBD1] dark:border-[#322E2B] self-start">
          <button
            type="button"
            onClick={() => setActiveTab('Bills')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'Bills'
                ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                : 'text-[#5E5852] dark:text-[#B8B1AA]'
            }`}
          >
            Bills
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('New bill')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === 'New bill'
                ? 'bg-[#6B1D2F] text-white dark:bg-[#D9B679] dark:text-[#191716]'
                : 'text-[#5E5852] dark:text-[#B8B1AA]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New bill</span>
          </button>
        </div>
      </div>

      {activeTab === 'Bills' ? (
        <>
          {/* Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321]">
              <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">Total collected (ledger)</div>
              <div className="mt-1 text-xl font-display font-semibold font-mono-tabular text-[#191716] dark:text-[#F4F1EE]">
                ₹{summary.paidSum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321]">
              <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">Paid bills</div>
              <div className="mt-1 text-xl font-display font-semibold font-mono-tabular text-[#191716] dark:text-[#F4F1EE]">
                {summary.paidCount}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321]">
              <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">Refunded</div>
              <div className="mt-1 text-xl font-display font-semibold font-mono-tabular text-[#B91C1C] dark:text-[#FCA5A5]">
                ₹{summary.refundSum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321]">
              <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">Active bill format</div>
              <div className="mt-1 text-sm font-mono-tabular font-medium text-[#6B1D2F] dark:text-[#D9B679] truncate">
                {salonSetup.billNumberFormat}
              </div>
            </div>
          </div>

          {/* Filter & Column Density Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFEAE3] dark:bg-[#221F1D] border border-[#E2DBD1] dark:border-[#322E2B]">
              {(['All', 'Paid', 'Refunded'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    statusFilter === st
                      ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                      : 'text-[#6B6661] dark:text-[#A19B95]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAuditCols((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-[#5E5852] dark:text-[#B8B1AA]"
            >
              <Columns3 className="h-3.5 w-3.5" />
              <span>{showAuditCols ? 'Compact columns' : 'Show audit columns'}</span>
            </button>
          </div>

          {/* Bills Table */}
          <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-semibold text-[#5E5852] dark:text-[#A19B95]">
                    <th className="py-3 px-3.5 w-14">Action</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Bill no.</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Date</th>
                    <th className="py-3 px-3.5">Client</th>
                    <th className="py-3 px-3.5">Mobile</th>
                    <th className="py-3 px-3.5 whitespace-nowrap">Paid by</th>
                    <th className="py-3 px-3.5 text-right">Total</th>
                    <th className="py-3 px-3.5">Status</th>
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
                        value={billNoFilter}
                        onChange={(e) => setBillNoFilter(e.target.value)}
                        placeholder="Bill no..."
                        aria-label="Filter by bill number"
                        className="w-36 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                      />
                    </th>
                    <th className="py-1.5 px-3.5">
                      <input
                        type="date"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        aria-label="Filter by date"
                        className="px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                      />
                    </th>
                    <th className="py-1.5 px-3.5">
                      <input
                        type="text"
                        value={clientFilter}
                        onChange={(e) => setClientFilter(e.target.value)}
                        placeholder="Client or mobile..."
                        aria-label="Filter by client"
                        className="w-36 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                      />
                    </th>
                    <th colSpan={showAuditCols ? 8 : 4} />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
                  {paginatedBills.length === 0 ? (
                    <tr>
                      <td colSpan={showAuditCols ? 12 : 8} className="py-10 text-center text-sm text-[#6B6661]">
                        No bills match the current filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedBills.map((bill) => (
                      <tr
                        key={bill.id}
                        onClick={() => setSelectedBill(bill)}
                        className="cursor-pointer hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A] transition-colors"
                      >
                        <td className="py-2.5 px-3.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBill(bill);
                            }}
                            className="p-1.5 rounded-md text-[#6B6661] hover:bg-[#EFEAE3] dark:hover:bg-[#2A2624]"
                            aria-label={`Inspect bill ${bill.billNo}`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </td>
                        <td className="py-2.5 px-3.5 font-mono-tabular text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679] whitespace-nowrap">
                          {bill.billNo}
                        </td>
                        <td className="py-2.5 px-3.5 text-xs text-[#5E5852] dark:text-[#A19B95] whitespace-nowrap tabular-nums">
                          {bill.dateLabel}
                        </td>
                        <td className="py-2.5 px-3.5 font-medium text-[#191716] dark:text-[#F4F1EE] whitespace-nowrap">
                          {bill.clientName}
                        </td>
                        <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#5E5852] dark:text-[#A19B95] whitespace-nowrap">
                          {bill.mobile}
                        </td>
                        <td className="py-2.5 px-3.5 text-xs text-[#443F3B] dark:text-[#D5CEC7] whitespace-nowrap">
                          {bill.paidBy}
                        </td>
                        <td className="py-2.5 px-3.5 text-right font-mono-tabular font-semibold text-[#191716] dark:text-[#F4F1EE] whitespace-nowrap">
                          ₹{bill.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="py-2.5 px-3.5">
                          {bill.status === 'Paid' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-md border bg-[#EDF9F2] text-[#157347] border-[#BEE7CE] dark:bg-[#132A1E] dark:text-[#6EE7B7] dark:border-[#1E4732]">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Paid</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-md border bg-[#FEF2F2] text-[#B91C1C] border-[#FACACA] dark:bg-[#2D1517] dark:text-[#FCA5A5] dark:border-[#522427]">
                              <RotateCcw className="h-3.5 w-3.5" />
                              <span>Refunded</span>
                            </span>
                          )}
                        </td>
                        {showAuditCols && (
                          <>
                            <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#746D66] whitespace-nowrap">
                              {bill.createdAt}
                            </td>
                            <td className="py-2.5 px-3.5 text-xs text-[#746D66]">{bill.createdBy}</td>
                            <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#746D66] whitespace-nowrap">
                              {bill.updatedAt}
                            </td>
                            <td className="py-2.5 px-3.5 text-xs text-[#746D66]">{bill.updatedBy}</td>
                          </>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6661] dark:text-[#A19B95]">
              <div className="tabular-nums">
                Showing {filteredBills.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, filteredBills.length)} of {filteredBills.length}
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
        </>
      ) : (
        /* Interactive POS New Bill Builder */
        <form onSubmit={handleSaveNewBill} className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div className="lg:col-span-2 space-y-5">
            <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 space-y-4">
              <h2 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                1. Client details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Client name *
                  </label>
                  <input
                    type="text"
                    required
                    list="billing-clients-list"
                    value={posClientName}
                    onChange={(e) => {
                      setPosClientName(e.target.value);
                      const found = clients.find(
                        (c) => c.name.toLowerCase() === e.target.value.toLowerCase()
                      );
                      if (found) setPosMobile(found.mobile);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                  <datalist id="billing-clients-list">
                    {clients.map((c) => (
                      <option key={c.id} value={c.name} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                    Mobile *
                  </label>
                  <input
                    type="tel"
                    required
                    value={posMobile}
                    onChange={(e) => setPosMobile(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                  2. Services &amp; retail items
                </h2>
                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Add service to bill"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddLineItem('service', e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    <option value="" disabled>
                      + Add service...
                    </option>
                    {services.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} (₹{s.price})
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Add retail product to bill"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddLineItem('product', e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    <option value="" disabled>
                      + Add retail product...
                    </option>
                    {retailProducts.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} (₹{p.sellingPrice})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
                {posItems.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-medium text-sm text-[#191716] dark:text-[#F4F1EE]">
                        {item.name}
                      </div>
                      <div className="text-[#6B6661] dark:text-[#A19B95] mt-0.5">
                        {item.type === 'service' ? 'Service' : 'Retail product'} · Staff credit:
                        <select
                          value={item.staffName}
                          onChange={(e) =>
                            setPosItems((prev) =>
                              prev.map((p) =>
                                p.id === item.id ? { ...p, staffName: e.target.value } : p
                              )
                            )
                          }
                          className="ml-1.5 px-2 py-0.5 rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                        >
                          {staff.map((st) => (
                            <option key={st.id} value={st.name}>
                              {st.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono-tabular font-semibold text-sm">
                        ₹{(item.qty * item.unitPrice).toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPosItems((prev) => prev.filter((p) => p.id !== item.id))}
                        className="p-1.5 rounded text-[#8E8780] hover:text-[#B91C1C]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Checkout Summary */}
          <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 space-y-4">
            <h2 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
              3. Payment &amp; tax
            </h2>

            {posError && (
              <div className="p-3 rounded-lg bg-[#FEF2F2] dark:bg-[#2D1517] border border-[#FACACA] text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                {posError}
              </div>
            )}

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#6B6661] dark:text-[#A19B95]">Subtotal</span>
                <span className="font-mono-tabular font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <label className="text-[#6B6661] dark:text-[#A19B95]">
                  Discount % (max {salonSetup.maxStaffDiscountPct}%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={posDiscountPct}
                  onChange={(e) => setPosDiscountPct(Math.max(0, Number(e.target.value) || 0))}
                  className="w-20 px-2 py-1 text-right rounded border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                />
              </div>

              {salonSetup.chargeGst && (
                <div className="flex items-center justify-between">
                  <span className="text-[#6B6661] dark:text-[#A19B95]">GST (18%)</span>
                  <span className="font-mono-tabular">₹{gstAmount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="pt-2.5 border-t border-[#EFEAE3] dark:border-[#262321] flex items-center justify-between text-base font-display font-semibold">
                <span>Total payable</span>
                <span className="font-mono-tabular text-[#6B1D2F] dark:text-[#D9B679]">
                  ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#EFEAE3] dark:border-[#262321] text-xs">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#5E5852] dark:text-[#A19B95]">Payment mode</span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={posSplitMode}
                    onChange={(e) => setPosSplitMode(e.target.checked)}
                  />
                  <span>Split payment</span>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <select
                  value={posPayPrimary}
                  onChange={(e) => setPosPayPrimary(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                >
                  {salonSetup.paymentModes.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                {posSplitMode && (
                  <select
                    value={posPaySecondary}
                    onChange={(e) => setPosPaySecondary(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    {salonSetup.paymentModes.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white transition-colors"
            >
              <CreditCard className="h-4 w-4" />
              <span>Save &amp; mark paid</span>
            </button>
          </div>
        </form>
      )}

      {/* Bill Receipt & Refund Drawer */}
      {selectedBill && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="w-full max-w-md bg-white dark:bg-[#171514] h-full border-l border-[#E6E0D8] dark:border-[#262321] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#EFEAE3] dark:border-[#262321] flex items-center justify-between">
              <div>
                <div className="text-xs font-mono-tabular font-semibold text-[#6B1D2F] dark:text-[#D9B679]">
                  {selectedBill.billNo}
                </div>
                <h2 className="text-lg font-display font-semibold">{selectedBill.clientName}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                className="p-2 rounded-lg text-[#6B6661] hover:bg-[#F2EEE9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 p-6 space-y-5 overflow-y-auto text-xs">
              <div className="rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-[#EDE8E1] dark:border-[#2B2725] p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#6B6661]">Date</span>
                  <span className="font-medium">{selectedBill.dateLabel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6661]">Mobile</span>
                  <span className="font-mono-tabular">{selectedBill.mobile}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6661]">Paid by</span>
                  <span className="font-medium">{selectedBill.paidBy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6661]">Status</span>
                  <span className="font-semibold">{selectedBill.status}</span>
                </div>
                <div className="pt-2 border-t border-[#E6E0D8] dark:border-[#2B2725] flex justify-between text-sm font-semibold">
                  <span>Invoice Total</span>
                  <span className="font-mono-tabular">
                    ₹{selectedBill.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {selectedBill.items && selectedBill.items.length > 0 && (
                <div>
                  <h3 className="font-semibold text-[#5E5852] mb-2">Line items</h3>
                  <ul className="space-y-1.5">
                    {selectedBill.items.map((it) => (
                      <li
                        key={it.id}
                        className="p-2.5 rounded-lg border border-[#EFEAE3] dark:border-[#2B2725] flex justify-between"
                      >
                        <div>
                          <div className="font-medium">{it.name}</div>
                          <div className="text-[11px] text-[#746D66]">{it.staffName}</div>
                        </div>
                        <span className="font-mono-tabular">₹{it.unitPrice.toLocaleString('en-IN')}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="text-[11px] text-[#746D66] space-y-1">
                <div>Invoice Header: {salonSetup.businessName} · {salonSetup.invoiceAddress}</div>
                <div>Created: {selectedBill.createdAt} · by {selectedBill.createdBy}</div>
                <div>Updated: {selectedBill.updatedAt} · by {selectedBill.updatedBy}</div>
              </div>
            </div>

            <div className="p-4 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>Print receipt</span>
              </button>
              {selectedBill.status === 'Paid' && (
                <button
                  type="button"
                  onClick={() => {
                    onRefundBill(selectedBill.id);
                    setSelectedBill({ ...selectedBill, status: 'Refunded' });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#B91C1C] text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Issue refund</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
