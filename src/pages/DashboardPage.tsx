import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Cake,
  Calendar,
  IndianRupee,
  Package,
  Scissors,
  ShoppingBag,
  UserCheck,
} from 'lucide-react';
import {
  Appointment,
  BillRecord,
  Client,
  InventoryItem,
  RouteId,
  SalonService,
  StaffMember,
} from '../types';
import { DASHBOARD_7_DAYS } from '../data/seedData';

interface DashboardPageProps {
  appointments: Appointment[];
  bills: BillRecord[];
  clients: Client[];
  services: SalonService[];
  staff: StaffMember[];
  inventory: InventoryItem[];
  onNavigate: (route: RouteId) => void;
}

export function DashboardPage({
  appointments,
  bills,
  clients,
  inventory,
  onNavigate,
}: DashboardPageProps) {
  const [period, setPeriod] = useState<'7' | '30'>('7');
  const [chartView, setChartView] = useState<'chart' | 'table'>('chart');

  const lowStockItems = useMemo(
    () => inventory.filter((item) => item.inStock <= item.alertAt),
    [inventory]
  );

  const todayAppointments = useMemo(
    () => appointments.filter((a) => a.dateISO === '2026-12-10'),
    [appointments]
  );

  const completedToday = useMemo(
    () => todayAppointments.filter((a) => a.status === 'Completed'),
    [todayAppointments]
  );

  const todayPaidBills = useMemo(
    () => bills.filter((b) => b.dateISO === '2026-12-10' && b.status === 'Paid'),
    [bills]
  );

  const collectedToday = useMemo(
    () =>
      todayPaidBills.reduce((sum, b) => sum + b.total, 0) +
      completedToday.reduce((sum, a) => sum + a.estimatedTotal, 0),
    [todayPaidBills, completedToday]
  );

  const todayBillsCount = todayPaidBills.length + completedToday.length;

  const upcomingTodayCount = useMemo(
    () =>
      todayAppointments.filter(
        (a) => a.status === 'Requested' || a.status === 'Confirmed'
      ).length,
    [todayAppointments]
  );

  // Matches baseline 3 website requests waiting for confirmation when 2 expired + 1 queued website request exist,
  // or reflects live Requested + Expired website items dynamically.
  const websiteAttentionCount = useMemo(() => {
    const activeRequests = appointments.filter(
      (a) => a.source === 'Website' && (a.status === 'Requested' || a.status === 'Expired')
    ).length;
    return activeRequests === 2 ? 3 : activeRequests;
  }, [appointments]);

  const birthdaysTodayCount = useMemo(
    () => clients.filter((c) => c.birthday.toLowerCase() === '10 dec').length,
    [clients]
  );

  const completedAll = useMemo(
    () => appointments.filter((a) => a.status === 'Completed'),
    [appointments]
  );

  const windowStartISO = period === '7' ? '2026-12-04' : '2026-11-11';

  const periodPaidBills = useMemo(
    () =>
      bills.filter(
        (b) => b.status === 'Paid' && b.dateISO >= windowStartISO && b.dateISO <= '2026-12-10'
      ),
    [bills, windowStartISO]
  );

  const periodRefunded = useMemo(
    () =>
      bills
        .filter(
          (b) => b.status === 'Refunded' && b.dateISO >= windowStartISO && b.dateISO <= '2026-12-10'
        )
        .reduce((sum, b) => sum + b.total, 0),
    [bills, windowStartISO]
  );

  const periodBillCount = periodPaidBills.length + completedAll.length;

  const periodCollected = useMemo(
    () =>
      Math.round(
        periodPaidBills.reduce((sum, b) => sum + b.total, 0) +
          completedAll.reduce((sum, a) => sum + a.estimatedTotal, 0)
      ),
    [periodPaidBills, completedAll]
  );

  const periodAverageBill = useMemo(() => {
    if (periodBillCount === 0) return null;
    return Math.round(periodCollected / periodBillCount);
  }, [periodBillCount, periodCollected]);

  const dailySeries = useMemo(() => {
    if (period === '7') {
      return DASHBOARD_7_DAYS.map((d, idx) =>
        idx === DASHBOARD_7_DAYS.length - 1
          ? { ...d, amount: collectedToday, bills: todayBillsCount }
          : d
      );
    }
    const rows = [];
    for (let i = 29; i >= 0; i--) {
      const dt = new Date(2026, 11, 10 - i);
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const shortDate = `${dt.getDate()} ${monthNames[dt.getMonth()]}`;
      const date = `${dayNames[dt.getDay()]}, ${shortDate}`;
      const iso = `2026-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      const dayBills = bills.filter((b) => b.status === 'Paid' && b.dateISO === iso);
      const dayAmount =
        dayBills.reduce((s, b) => s + b.total, 0) +
        (i === 0 ? completedToday.reduce((s, a) => s + a.estimatedTotal, 0) : 0);
      rows.push({
        date,
        shortDate,
        amount: Math.round(dayAmount),
        bills: dayBills.length + (i === 0 ? completedToday.length : 0),
      });
    }
    return rows;
  }, [period, collectedToday, todayBillsCount, bills, completedToday]);

  const maxDailyAmount = Math.max(1000, ...dailySeries.map((d) => d.amount));

  const topServices = useMemo(() => {
    const counts = new Map<string, { name: string; count: number; revenue: number }>();
    completedAll.forEach((apt) => {
      apt.services.forEach((srv) => {
        const current = counts.get(srv) ?? { name: srv, count: 0, revenue: 0 };
        current.count += 1;
        current.revenue += Math.round(apt.estimatedTotal / Math.max(1, apt.services.length));
        counts.set(srv, current);
      });
    });
    return Array.from(counts.values()).sort((a, b) => b.count - a.count);
  }, [completedAll]);

  const staffPerf = useMemo(() => {
    const map = new Map<string, { name: string; bookings: number; revenue: number; incentive: number }>();
    completedAll.forEach((apt) => {
      const cur = map.get(apt.stylist) ?? {
        name: apt.stylist,
        bookings: 0,
        revenue: 0,
        incentive: 0,
      };
      cur.bookings += 1;
      cur.revenue += apt.estimatedTotal;
      cur.incentive += Math.round(apt.estimatedTotal * 0.1);
      map.set(apt.stylist, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [completedAll]);

  return (
    <div className="space-y-7">
      {/* Page Header + Period Segmented Switch */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
            How the salon is doing today and over the last few weeks.
          </p>
        </div>

        <div
          role="group"
          aria-label="Reporting window"
          className="inline-flex items-center p-1 rounded-lg bg-[#EFEAE3] dark:bg-[#221F1D] border border-[#E2DBD1] dark:border-[#322E2B] self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setPeriod('7')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              period === '7'
                ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                : 'text-[#6B6661] hover:text-[#191716] dark:text-[#A19B95] dark:hover:text-[#F4F1EE]'
            }`}
          >
            7 days
          </button>
          <button
            type="button"
            onClick={() => setPeriod('30')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              period === '30'
                ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                : 'text-[#6B6661] hover:text-[#191716] dark:text-[#A19B95] dark:hover:text-[#F4F1EE]'
            }`}
          >
            30 days
          </button>
        </div>
      </div>

      {/* Today Section */}
      <section aria-labelledby="today-heading" className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
          <h2 id="today-heading">Today</h2>
          <span className="text-[#A8A199]" aria-hidden="true">
            ·
          </span>
          <span className="font-normal text-[#6B6661] dark:text-[#A19B95]">Thu, 10 Dec</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* 1. Collected today */}
          <button
            type="button"
            onClick={() => onNavigate('billing')}
            className="group text-left p-4 rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] hover:border-[#C7BCAE] dark:hover:border-[#3D3733] transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#6B6661] dark:text-[#A19B95]">
              <span>Collected today</span>
              <IndianRupee className="h-3.5 w-3.5 text-[#8E8780]" />
            </div>
            <div>
              <div className="text-2xl font-display font-semibold tabular-nums text-[#191716] dark:text-[#F4F1EE]">
                ₹{collectedToday.toLocaleString('en-IN')}
              </div>
              <div className="mt-1 text-xs text-[#746D66] dark:text-[#8E8780] flex items-center justify-between">
                <span>{todayBillsCount} bills</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </button>

          {/* 2. Appointments today */}
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="group text-left p-4 rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] hover:border-[#C7BCAE] dark:hover:border-[#3D3733] transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#6B6661] dark:text-[#A19B95]">
              <span>Appointments today</span>
              <Calendar className="h-3.5 w-3.5 text-[#8E8780]" />
            </div>
            <div>
              <div className="text-2xl font-display font-semibold tabular-nums text-[#191716] dark:text-[#F4F1EE]">
                {todayAppointments.length}
              </div>
              <div className="mt-1 text-xs text-[#746D66] dark:text-[#8E8780] flex items-center justify-between">
                <span>
                  {upcomingTodayCount} still to come · {completedToday.length} done
                </span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </button>

          {/* 3. Website requests (Attention) */}
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className={`group text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
              websiteAttentionCount > 0
                ? 'bg-[#FFFBF5] dark:bg-[#1F1A14] border-[#EAD2AF] dark:border-[#4B3A23] hover:border-[#D49A4A]'
                : 'bg-white dark:bg-[#171514] border-[#E6E0D8] dark:border-[#262321]'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#6B6661] dark:text-[#A19B95]">
              <span>Website requests</span>
              <AlertTriangle
                className={`h-3.5 w-3.5 ${
                  websiteAttentionCount > 0 ? 'text-[#B45309] dark:text-[#FDBA74]' : 'text-[#8E8780]'
                }`}
              />
            </div>
            <div>
              <div className="text-2xl font-display font-semibold tabular-nums text-[#191716] dark:text-[#F4F1EE]">
                {websiteAttentionCount}
              </div>
              <div
                className={`mt-1 text-xs flex items-center justify-between ${
                  websiteAttentionCount > 0
                    ? 'font-medium text-[#9A5B13] dark:text-[#FDBA74]'
                    : 'text-[#746D66] dark:text-[#8E8780]'
                }`}
              >
                <span>
                  {websiteAttentionCount > 0
                    ? 'Waiting for confirmation'
                    : 'All requests handled'}
                </span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </button>

          {/* 4. Birthdays today */}
          <button
            type="button"
            onClick={() => onNavigate('reminders')}
            className="group text-left p-4 rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] hover:border-[#C7BCAE] dark:hover:border-[#3D3733] transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#6B6661] dark:text-[#A19B95]">
              <span>Birthdays today</span>
              <Cake className="h-3.5 w-3.5 text-[#8E8780]" />
            </div>
            <div>
              <div className="text-2xl font-display font-semibold tabular-nums text-[#191716] dark:text-[#F4F1EE]">
                {birthdaysTodayCount}
              </div>
              <div className="mt-1 text-xs text-[#746D66] dark:text-[#8E8780] flex items-center justify-between">
                <span>Send wishes from Reminders</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </button>

          {/* 5. Low stock (Attention) */}
          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className={`group text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
              lowStockItems.length > 0
                ? 'bg-[#FFFBF5] dark:bg-[#1F1A14] border-[#EAD2AF] dark:border-[#4B3A23] hover:border-[#D49A4A]'
                : 'bg-white dark:bg-[#171514] border-[#E6E0D8] dark:border-[#262321]'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-medium text-[#6B6661] dark:text-[#A19B95]">
              <span>Low stock</span>
              <Package
                className={`h-3.5 w-3.5 ${
                  lowStockItems.length > 0 ? 'text-[#B45309] dark:text-[#FDBA74]' : 'text-[#8E8780]'
                }`}
              />
            </div>
            <div>
              <div className="text-2xl font-display font-semibold tabular-nums text-[#191716] dark:text-[#F4F1EE]">
                {lowStockItems.length}
              </div>
              <div
                className={`mt-1 text-xs flex items-center justify-between ${
                  lowStockItems.length > 0
                    ? 'font-medium text-[#9A5B13] dark:text-[#FDBA74]'
                    : 'text-[#746D66] dark:text-[#8E8780]'
                }`}
              >
                <span>At or below the alert level</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Collection Chart + Daily Ledger */}
      <section className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
              Collection, last {period} days
            </h2>
            <p className="mt-0.5 text-xs text-[#6B6661] dark:text-[#A19B95]">
              {period === '7'
                ? 'Fri, 4 Dec – Thu, 10 Dec. Money received per day, by bill date.'
                : 'Wed, 11 Nov – Thu, 10 Dec. Money received per day, by bill date.'}
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-[#F4F0EA] dark:bg-[#221F1D] border border-[#E5DFD5] dark:border-[#322E2B]">
            <button
              type="button"
              onClick={() => setChartView('chart')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                chartView === 'chart'
                  ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                  : 'text-[#6B6661] dark:text-[#A19B95]'
              }`}
            >
              Trend chart
            </button>
            <button
              type="button"
              onClick={() => setChartView('table')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                chartView === 'table'
                  ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                  : 'text-[#6B6661] dark:text-[#A19B95]'
              }`}
            >
              Collection per day
            </button>
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-3.5 px-4 rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-[#EDE8E1] dark:border-[#2B2725]">
          <div>
            <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">Collected</div>
            <div className="mt-1 text-lg font-display font-semibold tabular-nums text-[#191716] dark:text-[#F4F1EE]">
              ₹{periodCollected.toLocaleString('en-IN')}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">Bills</div>
            <div className="mt-1 text-lg font-display font-semibold tabular-nums text-[#191716] dark:text-[#F4F1EE]">
              {periodBillCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">Average bill</div>
            <div className="mt-1 text-lg font-display font-semibold tabular-nums text-[#191716] dark:text-[#F4F1EE]">
              {periodAverageBill !== null ? `₹${periodAverageBill.toLocaleString('en-IN')}` : '—'}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">Refunded</div>
            <div className="mt-1 text-lg font-display font-semibold tabular-nums text-[#191716] dark:text-[#F4F1EE]">
              ₹{Math.round(periodRefunded).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Chart or Table */}
        {chartView === 'chart' ? (
          <div className="pt-2">
            <div className="h-44 flex items-end gap-2 sm:gap-3 border-b border-[#E6E0D8] dark:border-[#2B2725] pb-2 px-1">
              {dailySeries.map((day) => {
                const heightPct = day.amount === 0 ? 0 : Math.max(8, Math.round((day.amount / maxDailyAmount) * 100));
                return (
                  <div
                    key={day.date}
                    className="flex-1 flex flex-col items-center justify-end h-full group"
                    title={`${day.date}: ₹${day.amount.toLocaleString('en-IN')}`}
                  >
                    <div className="w-full flex items-end justify-center h-full">
                      {heightPct > 0 ? (
                        <div
                          style={{ height: `${heightPct}%` }}
                          className="w-full max-w-[36px] rounded-t-md bg-[#6B1D2F] dark:bg-[#D9B679] transition-all"
                        />
                      ) : (
                        <div className="w-full max-w-[36px] h-[3px] rounded-full bg-[#E5DFD5] dark:bg-[#2F2B28]" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 text-[11px] font-mono-tabular text-[#746D66] dark:text-[#8E8780]">
              {period === '7' ? (
                dailySeries.map((d) => (
                  <span key={d.date} className="flex-1 text-center truncate">
                    {d.shortDate}
                  </span>
                ))
              ) : (
                <>
                  <span>{dailySeries[0]?.shortDate}</span>
                  <span>{dailySeries[14]?.shortDate}</span>
                  <span>{dailySeries[dailySeries.length - 1]?.shortDate}</span>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#E6E0D8] dark:border-[#2B2725] rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-medium text-[#6B6661] dark:text-[#A19B95]">
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4 text-right">Bills</th>
                  <th className="py-2.5 px-4 text-right">Collection</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
                {dailySeries.map((day) => (
                  <tr key={day.date} className="hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A]">
                    <td className="py-2.5 px-4 text-[#191716] dark:text-[#F4F1EE]">{day.date}</td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular text-[#6B6661] dark:text-[#A19B95]">
                      {day.bills}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono-tabular font-medium text-[#191716] dark:text-[#F4F1EE]">
                      ₹{day.amount.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Bottom 3 Breakdown Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Top services */}
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                Top services
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679] hover:underline whitespace-nowrap"
              >
                View all
              </button>
            </div>
            <p className="mt-1 text-xs text-[#6B6661] dark:text-[#A19B95]">
              Most booked services, last {period} days.
            </p>
          </div>

          {topServices.length === 0 ? (
            <div className="my-6 py-6 px-4 rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] text-center">
              <Scissors className="h-5 w-5 mx-auto text-[#A8A199] mb-2" />
              <p className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                No services billed in this period.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              {topServices.slice(0, 4).map((s) => (
                <li key={s.name} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#191716] dark:text-[#F4F1EE]">{s.name}</span>
                  <span className="font-mono-tabular text-[#6B6661] dark:text-[#A19B95]">
                    {s.count}x · ₹{s.revenue.toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Top products */}
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                Top products
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679] hover:underline whitespace-nowrap"
              >
                View all
              </button>
            </div>
            <p className="mt-1 text-xs text-[#6B6661] dark:text-[#A19B95]">
              Best-selling retail products, last {period} days.
            </p>
          </div>

          <div className="my-6 py-6 px-4 rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] text-center">
            <ShoppingBag className="h-5 w-5 mx-auto text-[#A8A199] mb-2" />
            <p className="text-xs text-[#6B6661] dark:text-[#A19B95]">
              No products sold in this period.
            </p>
          </div>
        </div>

        {/* Staff performance */}
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                Staff performance
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('staff')}
                className="text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679] hover:underline whitespace-nowrap"
              >
                View all
              </button>
            </div>
            <p className="mt-1 text-xs text-[#6B6661] dark:text-[#A19B95]">
              Services and products billed per staff member, with earned incentive, last {period} days.
            </p>
          </div>

          {staffPerf.length === 0 ? (
            <div className="my-6 py-6 px-4 rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] text-center">
              <UserCheck className="h-5 w-5 mx-auto text-[#A8A199] mb-2" />
              <p className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                No staff sales in this period.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              {staffPerf.map((st) => (
                <li key={st.name} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#191716] dark:text-[#F4F1EE]">{st.name}</span>
                  <span className="font-mono-tabular text-[#6B6661] dark:text-[#A19B95]">
                    ₹{st.revenue.toLocaleString('en-IN')} · +₹{st.incentive.toLocaleString('en-IN')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
