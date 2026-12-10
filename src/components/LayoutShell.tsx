import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  Calendar,
  ChevronRight,
  CreditCard,
  Globe,
  HeartHandshake,
  Home,
  Keyboard,
  LayoutGrid,
  Menu,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Scissors,
  Settings,
  Shield,
  Store,
  Sun,
  UserCircle,
  Users,
  UserSquare2,
  X,
} from 'lucide-react';
import { InventoryItem, RoleName, RouteId } from '../types';
import { BrandCrest } from './BrandMark';

interface NavGroup {
  label: string;
  items: {
    id: RouteId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeCount?: number;
  }[];
}

interface LayoutShellProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  darkMode: boolean;
  onToggleTheme: () => void;
  onOpenShortcutsModal: () => void;
  appointmentAttentionCount: number;
  lowStockItems: InventoryItem[];
  pendingChordG: boolean;
  businessName: string;
  profileName: string;
  profileEmail: string;
  activeRole: RoleName;
  onChangeRole: (role: RoleName) => void;
  subBreadcrumb?: string;
  onClearSubBreadcrumb?: () => void;
  compactMode?: boolean;
  toastMessage?: string | null;
  children: React.ReactNode;
}

const ROUTE_TITLES: Record<RouteId, string> = {
  dashboard: 'Dashboard',
  shortcuts: 'Shortcuts',
  appointments: 'Appointments',
  clients: 'Customers',
  reminders: 'Reminders',
  services: 'Services',
  staff: 'Staff',
  billing: 'Billing',
  inventory: 'Inventory',
  users: 'Users',
  roles: 'Roles',
  audit: 'Audit Log',
  profile: 'Profile',
  'salon-setup': 'Salon Setup',
  website: 'Website',
  settings: 'Settings',
};

export function LayoutShell({
  activeRoute,
  onNavigate,
  sidebarCollapsed,
  onToggleSidebar,
  darkMode,
  onToggleTheme,
  onOpenShortcutsModal,
  appointmentAttentionCount,
  lowStockItems,
  pendingChordG,
  businessName,
  profileName,
  profileEmail,
  activeRole,
  onChangeRole,
  subBreadcrumb,
  onClearSubBreadcrumb,
  compactMode,
  toastMessage,
  children,
}: LayoutShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileInitial = (profileName.trim() || 'P')[0].toUpperCase();

  const navGroups: NavGroup[] = [
    {
      label: 'Operations',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
        {
          id: 'appointments',
          label: 'Appointments',
          icon: Calendar,
          badgeCount: appointmentAttentionCount,
        },
        { id: 'clients', label: 'Customers', icon: Users },
        { id: 'reminders', label: 'Reminders', icon: HeartHandshake },
      ],
    },
    {
      label: 'Catalog & Team',
      items: [
        { id: 'services', label: 'Services', icon: Scissors },
        { id: 'staff', label: 'Staff', icon: UserSquare2 },
      ],
    },
    {
      label: 'Finance & Stock',
      items: [
        { id: 'billing', label: 'Billing', icon: CreditCard },
        {
          id: 'inventory',
          label: 'Inventory',
          icon: Package,
          badgeCount: lowStockItems.length,
        },
      ],
    },
    {
      label: 'Administration',
      items: [
        { id: 'users', label: 'Users', icon: UserCircle },
        { id: 'roles', label: 'Roles', icon: Shield },
        { id: 'audit', label: 'Audit Log', icon: Activity },
      ],
    },
    {
      label: 'Workspace',
      items: [
        { id: 'salon-setup', label: 'Salon Setup', icon: Store },
        { id: 'website', label: 'Website', icon: Globe },
        { id: 'profile', label: 'Profile', icon: UserCircle },
        { id: 'settings', label: 'Settings', icon: Settings },
        { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
      ],
    },
  ];

  const totalNotifications = appointmentAttentionCount + lowStockItems.length;

  const renderNavList = (isMobile = false) => (
    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
      {navGroups.map((group) => (
        <div key={group.label}>
          {(!sidebarCollapsed || isMobile) && (
            <div className="px-2.5 pb-1.5 text-[11px] font-medium tracking-wide text-[#7C756E] dark:text-[#8E8780]">
              {group.label}
            </div>
          )}
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  title={sidebarCollapsed && !isMobile ? item.label : undefined}
                  className={`w-full flex items-center ${
                    sidebarCollapsed && !isMobile ? 'justify-center px-2' : 'justify-between px-2.5'
                  } py-2 rounded-lg text-[13.5px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F] ${
                    isActive
                      ? 'bg-[#F3ECEE] text-[#6B1D2F] dark:bg-[#2E1A20] dark:text-[#F1D5B0]'
                      : 'text-[#443F3B] hover:bg-[#F2EEE9] hover:text-[#191716] dark:text-[#B8B1AA] dark:hover:bg-[#1E1C1B] dark:hover:text-[#F4F1EE]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive
                          ? 'text-[#6B1D2F] dark:text-[#E5C68D]'
                          : 'text-[#746D66] dark:text-[#8E8780]'
                      }`}
                    />
                    {(!sidebarCollapsed || isMobile) && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </span>
                  {(!sidebarCollapsed || isMobile) &&
                    typeof item.badgeCount === 'number' &&
                    item.badgeCount > 0 && (
                      <span
                        className={`ml-2 px-1.5 py-0.5 text-[11px] font-mono-tabular font-medium rounded-md ${
                          isActive
                            ? 'bg-[#6B1D2F] text-white dark:bg-[#D9B679] dark:text-[#191716]'
                            : 'bg-[#E9E3DB] text-[#443F3B] dark:bg-[#2A2624] dark:text-[#D5CEC7]'
                        }`}
                      >
                        {item.badgeCount}
                      </span>
                    )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={`min-h-screen flex bg-[#FAF8F6] text-[#191716] dark:bg-[#111010] dark:text-[#F4F1EE] ${
        compactMode ? 'compact-mode' : ''
      }`}
    >
      {/* Skip to content link preserved from original portal */}
      <a
        href="#main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#6B1D2F] focus:text-white focus:rounded-lg focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className={`hidden lg:flex flex-col shrink-0 border-r border-[#E6E0D8] dark:border-[#262321] bg-[#FFFFFF] dark:bg-[#171514] transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <div
          className={`h-16 flex items-center border-b border-[#E6E0D8] dark:border-[#262321] ${
            sidebarCollapsed ? 'justify-center px-3' : 'justify-between px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-[#6B1D2F] rounded-md"
          >
            <BrandCrest size={34} />
            {!sidebarCollapsed && (
              <span className="font-serif-brand text-[19px] font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE] whitespace-nowrap truncate">
                {businessName}
              </span>
            )}
          </button>
        </div>

        {renderNavList(false)}

        <div className="p-3 border-t border-[#E6E0D8] dark:border-[#262321]">
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`w-full flex items-center ${
              sidebarCollapsed ? 'justify-center' : 'justify-between'
            } px-2.5 py-2 rounded-lg text-xs font-medium text-[#6B6661] hover:bg-[#F2EEE9] hover:text-[#191716] dark:text-[#A19B95] dark:hover:bg-[#23201E] dark:hover:text-[#F4F1EE] transition-colors`}
            title="Toggle sidebar ([)"
          >
            {!sidebarCollapsed && <span>Collapse sidebar</span>}
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4 shrink-0" />
            ) : (
              <PanelLeftClose className="h-4 w-4 shrink-0" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] bg-white dark:bg-[#171514] border-r border-[#E6E0D8] dark:border-[#262321] flex flex-col">
            <div className="h-16 flex items-center justify-between px-4 border-b border-[#E6E0D8] dark:border-[#262321]">
              <div className="flex items-center gap-2.5">
                <BrandCrest size={32} />
                <span className="font-serif-brand text-[18px] font-semibold text-[#191716] dark:text-[#F4F1EE]">
                  {businessName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-md text-[#6B6661] hover:bg-[#F2EEE9] dark:text-[#A19B95] dark:hover:bg-[#23201E]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavList(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Header */}
        <header className="h-16 shrink-0 bg-[#FFFFFF]/90 dark:bg-[#171514]/90 backdrop-blur-sm border-b border-[#E6E0D8] dark:border-[#262321] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          {/* Left: Breadcrumbs */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#443F3B] hover:bg-[#F2EEE9] dark:text-[#D5CEC7] dark:hover:bg-[#23201E]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="text-[#746D66] hover:text-[#191716] dark:text-[#8E8780] dark:hover:text-[#F4F1EE] transition-colors flex items-center"
                aria-label="Dashboard home"
              >
                <Home className="h-4 w-4" />
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-[#A8A199] shrink-0" />
              {subBreadcrumb ? (
                <>
                  <button
                    type="button"
                    onClick={onClearSubBreadcrumb}
                    className="text-[#746D66] hover:text-[#191716] dark:text-[#8E8780] dark:hover:text-[#F4F1EE] transition-colors truncate"
                  >
                    {ROUTE_TITLES[activeRoute]}
                  </button>
                  <ChevronRight className="h-3.5 w-3.5 text-[#A8A199] shrink-0" />
                  <span className="font-display font-semibold text-[#191716] dark:text-[#F4F1EE] truncate">
                    {subBreadcrumb}
                  </span>
                </>
              ) : (
                <span className="font-display font-semibold text-[#191716] dark:text-[#F4F1EE] truncate">
                  {ROUTE_TITLES[activeRoute]}
                </span>
              )}
            </nav>
          </div>

          {/* Right: Shortcuts, Alerts, Theme Toggle, Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenShortcutsModal}
              title="Keyboard shortcuts (?)"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#5E5852] hover:bg-[#F2EEE9] hover:text-[#191716] dark:text-[#B8B1AA] dark:hover:bg-[#23201E] dark:hover:text-[#F4F1EE] transition-colors whitespace-nowrap"
            >
              <Keyboard className="h-3.5 w-3.5" />
              <kbd className="px-1.5 py-0.5 text-[11px] font-mono-tabular bg-[#F2EEE9] dark:bg-[#262321] border border-[#DDD5CB] dark:border-[#373330] rounded">
                ?
              </kbd>
            </button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-lg text-[#5E5852] hover:bg-[#F2EEE9] hover:text-[#191716] dark:text-[#B8B1AA] dark:hover:bg-[#23201E] dark:hover:text-[#F4F1EE] transition-colors"
              >
                <Bell className="h-4 w-4" />
                {totalNotifications > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#B45309]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl bg-white dark:bg-[#1C1A19] border border-[#E6E0D8] dark:border-[#2E2A27] shadow-lg p-3 z-40">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#EFEAE3] dark:border-[#2A2624]">
                    <span className="text-xs font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                      Attention needed
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#746D66] hover:text-[#191716] dark:text-[#A19B95]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('appointments');
                        setNotifOpen(false);
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-[#FAF8F6] dark:bg-[#23201E] hover:bg-[#F2EEE9] dark:hover:bg-[#2B2725] transition-colors flex items-start gap-2.5"
                    >
                      <AlertTriangle className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-[#191716] dark:text-[#F4F1EE]">
                          {appointmentAttentionCount} Website requests waiting
                        </div>
                        <div className="text-[#6B6661] dark:text-[#A19B95] mt-0.5">
                          Open Appointments to confirm or reschedule.
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('inventory');
                        setNotifOpen(false);
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-[#FAF8F6] dark:bg-[#23201E] hover:bg-[#F2EEE9] dark:hover:bg-[#2B2725] transition-colors flex items-start gap-2.5"
                    >
                      <Package className="h-4 w-4 text-[#B45309] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-medium text-[#191716] dark:text-[#F4F1EE]">
                          {lowStockItems.length} products at or below alert level
                        </div>
                        <div className="text-[#6B6661] dark:text-[#A19B95] mt-0.5">
                          {lowStockItems.length > 0
                            ? lowStockItems.map((i) => i.name).join(' & ')
                            : 'All inventory levels healthy.'}
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              title="Toggle light/dark theme (D)"
              aria-label="Toggle light/dark theme"
              className="p-2 rounded-lg text-[#5E5852] hover:bg-[#F2EEE9] hover:text-[#191716] dark:text-[#B8B1AA] dark:hover:bg-[#23201E] dark:hover:text-[#F4F1EE] transition-colors"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* User Profile + Role Preview */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-lg hover:bg-[#F2EEE9] dark:hover:bg-[#23201E] transition-colors"
              >
                <span className="h-7 w-7 rounded-full bg-[#6B1D2F] text-[#FAF5EC] text-xs font-display font-semibold flex items-center justify-center shrink-0">
                  {profileInitial}
                </span>
                <span className="hidden sm:flex flex-col items-start leading-tight">
                  <span className="text-xs font-medium text-[#191716] dark:text-[#F4F1EE] whitespace-nowrap">
                    {profileName}
                  </span>
                  <span className="text-[11px] text-[#746D66] dark:text-[#8E8780]">
                    {activeRole}
                  </span>
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white dark:bg-[#1C1A19] border border-[#E6E0D8] dark:border-[#2E2A27] shadow-lg p-3 z-40">
                  <div className="pb-2 mb-2 border-b border-[#EFEAE3] dark:border-[#2A2624]">
                    <div className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                      {profileName}
                    </div>
                    <div className="text-xs text-[#6B6661] dark:text-[#A19B95] truncate">
                      {profileEmail}
                    </div>
                  </div>
                  <div className="mb-2">
                    <label className="block text-[11px] font-medium text-[#746D66] dark:text-[#8E8780] mb-1">
                      Active role view
                    </label>
                    <select
                      value={activeRole}
                      onChange={(e) => onChangeRole(e.target.value as RoleName)}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#23201E] text-[#191716] dark:text-[#F4F1EE]"
                    >
                      <option value="Administrator">Administrator (46 perms)</option>
                      <option value="Manager">Manager (34 perms)</option>
                      <option value="Reception">Reception (12 perms)</option>
                      <option value="Staff">Staff (6 perms)</option>
                    </select>
                  </div>
                  <div className="space-y-1 pt-1 border-t border-[#EFEAE3] dark:border-[#2A2624]">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('profile');
                        setProfileOpen(false);
                      }}
                      className="w-full text-left px-2 py-1.5 rounded-md text-xs text-[#443F3B] dark:text-[#D5CEC7] hover:bg-[#F2EEE9] dark:hover:bg-[#23201E]"
                    >
                      My Profile (G then Y)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('shortcuts');
                        setProfileOpen(false);
                      }}
                      className="w-full text-left px-2 py-1.5 rounded-md text-xs text-[#443F3B] dark:text-[#D5CEC7] hover:bg-[#F2EEE9] dark:hover:bg-[#23201E]"
                    >
                      Keyboard Shortcuts (G then K)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main id="main-workspace" className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* G-chord HUD feedback */}
      {pendingChordG && (
        <div className="fixed bottom-5 right-5 z-50 px-3.5 py-2 rounded-lg bg-[#191716] text-white dark:bg-[#F4F1EE] dark:text-[#191716] shadow-lg text-xs font-medium flex items-center gap-2">
          <kbd className="px-1.5 py-0.5 rounded bg-white/15 dark:bg-black/10 font-mono-tabular">
            G
          </kbd>
          <span>then press destination key (D, A, C, R, V, T...)</span>
        </div>
      )}

      {/* Non-blocking Device Toast Banner (controlled by Settings -> Toast notifications) */}
      {toastMessage && !pendingChordG && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#191716] text-[#FAF8F6] dark:bg-[#23201E] dark:border dark:border-[#3A3532] shadow-xl text-xs font-medium flex items-center gap-2.5 max-w-sm"
        >
          <span className="h-2 w-2 rounded-full bg-[#D9B679] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
