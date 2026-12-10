import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownToLine,
  CheckCircle2,
  Columns3,
  FlaskConical,
  Info,
  MoreHorizontal,
  Plus,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  InventoryItem,
  SalonSetupConfig,
  StaffMember,
  StockHistoryEntry,
} from '../types';

interface InventoryPageProps {
  inventory: InventoryItem[];
  stockHistory: StockHistoryEntry[];
  staff: StaffMember[];
  salonSetup: SalonSetupConfig;
  onAddProduct: (prod: Omit<InventoryItem, 'id' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>) => void;
  onAdjustStock: (
    productId: string,
    delta: number,
    type: StockHistoryEntry['type'],
    note: string
  ) => void;
}

type InventoryTab = 'Stock' | 'Stock history' | 'Products used';

export function InventoryPage({
  inventory,
  stockHistory,
  staff,
  salonSetup,
  onAddProduct,
  onAdjustStock,
}: InventoryPageProps) {
  const [activeTab, setActiveTab] = useState<InventoryTab>('Stock');
  const [productFilter, setProductFilter] = useState('');
  const [brandFilter, setBrandFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [lowOnly, setLowOnly] = useState(false);
  const [showAuditCols, setShowAuditCols] = useState(false);

  const [actionModal, setActionModal] = useState<
    null | 'record-used' | 'adjust' | 'stock-in' | 'add-product'
  >(null);

  // Stock Action Form
  const [targetProductId, setTargetProductId] = useState(inventory[0]?.id || '');
  const [qtyInput, setQtyInput] = useState('1');
  const [staffActor, setStaffActor] = useState(staff[0]?.name || 'Ananya Rao');
  const [noteInput, setNoteInput] = useState('');

  // Add Product Form
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newCategory, setNewCategory] = useState(salonSetup.productCategories[0] || 'Parlour');
  const [newStock, setNewStock] = useState('10');
  const [newUnit, setNewUnit] = useState(salonSetup.units[2] || 'piece');
  const [newAlertAt, setNewAlertAt] = useState('3');
  const [newSellingPrice, setNewSellingPrice] = useState('');

  const lowStockCount = useMemo(
    () => inventory.filter((i) => i.inStock <= i.alertAt).length,
    [inventory]
  );

  const filteredStock = useMemo(() => {
    return inventory.filter((item) => {
      if (lowOnly && item.inStock > item.alertAt) return false;
      if (
        productFilter.trim() &&
        !item.name.toLowerCase().includes(productFilter.trim().toLowerCase())
      ) {
        return false;
      }
      if (
        brandFilter.trim() &&
        !item.brand.toLowerCase().includes(brandFilter.trim().toLowerCase())
      ) {
        return false;
      }
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      return true;
    });
  }, [inventory, lowOnly, productFilter, brandFilter, categoryFilter]);

  const productsUsedHistory = useMemo(
    () => stockHistory.filter((h) => h.type === 'Products used'),
    [stockHistory]
  );

  const handleStockMutation = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(qtyInput);
    if (!targetProductId || Number.isNaN(qty) || qty === 0) return;

    if (actionModal === 'record-used') {
      onAdjustStock(
        targetProductId,
        -Math.abs(qty),
        'Products used',
        `${staffActor}${noteInput ? ` · ${noteInput}` : ''}`
      );
    } else if (actionModal === 'stock-in') {
      onAdjustStock(
        targetProductId,
        Math.abs(qty),
        'Stock in',
        noteInput || 'Supplier restock'
      );
    } else if (actionModal === 'adjust') {
      onAdjustStock(
        targetProductId,
        qty,
        'Adjust',
        noteInput || 'Manual stock count adjustment'
      );
    }
    setActionModal(null);
    setNoteInput('');
  };

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newBrand.trim()) return;
    onAddProduct({
      name: newName.trim(),
      brand: newBrand.trim(),
      category: newCategory,
      inStock: Math.max(0, Number(newStock) || 0),
      unit: newUnit,
      alertAt: Math.max(0, Number(newAlertAt) || 0),
      sellingPrice: newSellingPrice.trim() ? Number(newSellingPrice) : null,
    });
    setActionModal(null);
    setNewName('');
    setNewBrand('');
    setNewSellingPrice('');
  };

  return (
    <div className="space-y-5">
      {/* Header + 4 Action Buttons */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
              Inventory
            </h1>
            <span
              title="Tracks both retail products sold at Billing and parlour back-bar stock used during services."
              className="text-[#8E8780] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p
            className={`mt-1 text-sm ${
              lowStockCount > 0
                ? 'font-medium text-[#9A5B13] dark:text-[#FDBA74]'
                : 'text-[#6B6661] dark:text-[#A19B95]'
            }`}
          >
            {lowStockCount} {lowStockCount === 1 ? 'product is' : 'products are'} at or below the
            alert level.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTargetProductId(inventory[5]?.id || inventory[0]?.id || '');
              setQtyInput('1');
              setActionModal('record-used');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] hover:bg-[#F5F1EC] dark:hover:bg-[#23201E] whitespace-nowrap"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Record products used</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTargetProductId(inventory[0]?.id || '');
              setQtyInput('1');
              setActionModal('adjust');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] hover:bg-[#F5F1EC] dark:hover:bg-[#23201E] whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Adjust</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTargetProductId(inventory[8]?.id || inventory[0]?.id || '');
              setQtyInput('6');
              setActionModal('stock-in');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white dark:bg-[#171514] border border-[#DDD5CB] dark:border-[#342F2D] hover:bg-[#F5F1EC] dark:hover:bg-[#23201E] whitespace-nowrap"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            <span>Stock in</span>
          </button>

          <button
            type="button"
            onClick={() => setActionModal('add-product')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add product</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFEAE3] dark:bg-[#221F1D] border border-[#E2DBD1] dark:border-[#322E2B]">
          {(['Stock', 'Stock history', 'Products used'] as InventoryTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                  : 'text-[#5E5852] dark:text-[#B8B1AA]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'Stock' && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLowOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                lowOnly
                  ? 'bg-[#FFF6ED] border-[#F6D3AF] text-[#9A5B13] dark:bg-[#2D1F12] dark:border-[#4F351D] dark:text-[#FDBA74]'
                  : 'bg-white dark:bg-[#171514] border-[#DDD5CB] dark:border-[#342F2D] text-[#5E5852] dark:text-[#B8B1AA]'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Low stock only ({lowStockCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAuditCols((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] text-[#5E5852] dark:text-[#B8B1AA]"
            >
              <Columns3 className="h-3.5 w-3.5" />
              <span>{showAuditCols ? 'Compact columns' : 'Show audit columns'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Tab Views */}
      {activeTab === 'Stock' && (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-semibold text-[#5E5852] dark:text-[#A19B95]">
                  <th className="py-3 px-3.5 w-14">Action</th>
                  <th className="py-3 px-3.5">Product</th>
                  <th className="py-3 px-3.5">Brand</th>
                  <th className="py-3 px-3.5">Category</th>
                  <th className="py-3 px-3.5 text-right">In stock</th>
                  <th className="py-3 px-3.5 text-right">Alert at</th>
                  <th className="py-3 px-3.5 text-right">Selling price</th>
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
                      value={productFilter}
                      onChange={(e) => setProductFilter(e.target.value)}
                      placeholder="Product..."
                      aria-label="Filter by product"
                      className="w-40 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                    />
                  </th>
                  <th className="py-1.5 px-3.5">
                    <input
                      type="text"
                      value={brandFilter}
                      onChange={(e) => setBrandFilter(e.target.value)}
                      placeholder="Brand..."
                      aria-label="Filter by brand"
                      className="w-32 px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                    />
                  </th>
                  <th className="py-1.5 px-3.5">
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      aria-label="Filter by product category"
                      className="px-2 py-1 text-xs font-normal rounded border border-[#E2DBD1] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
                    >
                      <option value="All">All</option>
                      {salonSetup.productCategories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </th>
                  <th colSpan={showAuditCols ? 8 : 4} />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
                {filteredStock.map((item) => {
                  const isLow = item.inStock <= item.alertAt;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A] transition-colors"
                    >
                      <td className="py-2.5 px-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            setTargetProductId(item.id);
                            setQtyInput('1');
                            setActionModal('stock-in');
                          }}
                          className="p-1.5 rounded-md text-[#6B6661] hover:bg-[#EFEAE3] dark:hover:bg-[#2A2624]"
                          title="Restock or adjust item"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                      <td className="py-2.5 px-3.5 font-medium text-[#191716] dark:text-[#F4F1EE]">
                        {item.name}
                      </td>
                      <td className="py-2.5 px-3.5 text-xs text-[#5E5852] dark:text-[#A19B95]">
                        {item.brand}
                      </td>
                      <td className="py-2.5 px-3.5 text-xs text-[#443F3B] dark:text-[#D5CEC7]">
                        {item.category}
                      </td>
                      <td
                        className={`py-2.5 px-3.5 text-right font-mono-tabular text-xs font-semibold ${
                          isLow ? 'text-[#B45309] dark:text-[#FDBA74]' : 'text-[#191716] dark:text-[#F4F1EE]'
                        }`}
                      >
                        {item.inStock} {item.unit}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-mono-tabular text-xs text-[#6B6661] dark:text-[#A19B95]">
                        {item.alertAt} {item.unit}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-mono-tabular text-xs">
                        {item.sellingPrice !== null ? (
                          <span className="font-medium text-[#191716] dark:text-[#F4F1EE]">
                            ₹{item.sellingPrice.toLocaleString('en-IN')}
                          </span>
                        ) : (
                          <span className="text-[#8E8780]">Not sold</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3.5">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-md border bg-[#FFF6ED] text-[#B45309] border-[#F6D3AF] dark:bg-[#2D1F12] dark:text-[#FDBA74] dark:border-[#4F351D]">
                            <AlertTriangle className="h-3 w-3" />
                            <span>Low</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-[#157347] dark:text-[#6EE7B7]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>In stock</span>
                          </span>
                        )}
                      </td>
                      {showAuditCols && (
                        <>
                          <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#746D66] whitespace-nowrap">
                            {item.createdAt}
                          </td>
                          <td className="py-2.5 px-3.5 text-xs text-[#746D66]">{item.createdBy}</td>
                          <td className="py-2.5 px-3.5 font-mono-tabular text-xs text-[#746D66] whitespace-nowrap">
                            {item.updatedAt}
                          </td>
                          <td className="py-2.5 px-3.5 text-xs text-[#746D66]">{item.updatedBy}</td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] text-xs text-[#6B6661] dark:text-[#A19B95] tabular-nums">
            Showing 1–{filteredStock.length} of {filteredStock.length}
          </div>
        </div>
      )}

      {(activeTab === 'Stock history' || activeTab === 'Products used') && (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-semibold text-[#5E5852] dark:text-[#A19B95]">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Movement</th>
                <th className="py-3 px-4 text-right">Quantity</th>
                <th className="py-3 px-4">Staff / Note</th>
                <th className="py-3 px-4">Recorded at</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              {(activeTab === 'Stock history' ? stockHistory : productsUsedHistory).map((entry) => (
                <tr key={entry.id}>
                  <td className="py-3 px-4 font-medium">{entry.productName}</td>
                  <td className="py-3 px-4 text-xs">{entry.type}</td>
                  <td
                    className={`py-3 px-4 text-right font-mono-tabular text-xs font-semibold ${
                      entry.delta > 0 ? 'text-[#157347]' : 'text-[#B45309]'
                    }`}
                  >
                    {entry.delta > 0 ? `+${entry.delta}` : entry.delta} {entry.unit}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#5E5852] dark:text-[#A19B95]">
                    {entry.staffOrNote}
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-xs text-[#6B6661]">
                    {entry.createdAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Stock Action Modals (Record products used / Adjust / Stock in) */}
      {(actionModal === 'record-used' || actionModal === 'adjust' || actionModal === 'stock-in') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleStockMutation}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold">
                {actionModal === 'record-used'
                  ? 'Record products used'
                  : actionModal === 'stock-in'
                    ? 'Stock in (Receive inventory)'
                    : 'Adjust stock count'}
              </h2>
              <button type="button" onClick={() => setActionModal(null)}>
                <X className="h-4 w-4 text-[#6B6661]" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-[#5E5852] mb-1">Product</label>
                <select
                  value={targetProductId}
                  onChange={(e) => setTargetProductId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                >
                  {inventory.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.inStock} {i.unit})
                    </option>
                  ))}
                </select>
              </div>

              {actionModal === 'record-used' && (
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] mb-1">
                    Used by staff
                  </label>
                  <select
                    value={staffActor}
                    onChange={(e) => setStaffActor(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    {staff.map((st) => (
                      <option key={st.id} value={st.name}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#5E5852] mb-1">
                  {actionModal === 'adjust' ? 'Delta (+/- quantity)' : 'Quantity'}
                </label>
                <input
                  type="number"
                  required
                  value={qtyInput}
                  onChange={(e) => setQtyInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5E5852] mb-1">Note</label>
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Service, supplier invoice, or count note"
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="px-4 py-2 text-xs rounded-lg border border-[#DDD5CB]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#6B1D2F] text-white"
              >
                Save movement
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Product Modal */}
      {actionModal === 'add-product' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleAddProductSubmit}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-semibold">Add product</h2>
              <button type="button" onClick={() => setActionModal(null)}>
                <X className="h-4 w-4 text-[#6B6661]" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] mb-1">
                    Product name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    {salonSetup.productCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] mb-1">Unit</label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                  >
                    {salonSetup.units.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] mb-1">
                    Selling price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Not sold"
                    value={newSellingPrice}
                    onChange={(e) => setNewSellingPrice(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] mb-1">
                    Initial stock
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E5852] mb-1">
                    Alert at level
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newAlertAt}
                    onChange={(e) => setNewAlertAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] font-mono-tabular"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="px-4 py-2 text-xs rounded-lg border border-[#DDD5CB]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#6B1D2F] text-white"
              >
                Save product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
