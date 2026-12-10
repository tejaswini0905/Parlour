import { useState } from 'react';
import {
  Bell,
  Check,
  Monitor,
  Moon,
  Paintbrush,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Sun,
  Volume2,
} from 'lucide-react';
import { AppSettings, RouteId } from '../types';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>, toastMessage?: string) => void;
  onResetSettings: () => void;
  onTriggerTestToast: (message: string) => void;
  onNavigate: (route: RouteId) => void;
}

type SettingsTab = 'Appearance' | 'Application' | 'Notifications' | 'Security';

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1D2F] ${
        checked ? 'bg-[#6B1D2F] dark:bg-[#D9B679]' : 'bg-[#D6CFC6] dark:bg-[#3A3532]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-150 ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function SettingsPage({
  settings,
  onUpdateSettings,
  onResetSettings,
  onTriggerTestToast,
  onNavigate,
}: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('Appearance');
  const [sessionsCleared, setSessionsCleared] = useState(false);

  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        const notes = [587.33, 880]; // D5 -> A5 subtle spa chime
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.11);
          gain.gain.setValueAtTime(0.001, now + i * 0.11);
          gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.11 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.11);
          osc.stop(now + i * 0.11 + 0.36);
        });
      }
    } catch {
      // ignore autoplay audio restrictions
    }
    onTriggerTestToast('Chime played — new website booking request alert preview.');
  };

  const handleDesktopToggle = async (next: boolean) => {
    if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore permission failure in embedded iframe
      }
    }
    onUpdateSettings(
      { desktopNotifications: next },
      next ? 'Desktop notifications enabled for this browser.' : 'Desktop notifications turned off.'
    );
  };

  const tabs: { id: SettingsTab; icon: typeof Paintbrush }[] = [
    { id: 'Appearance', icon: Paintbrush },
    { id: 'Application', icon: SlidersHorizontal },
    { id: 'Notifications', icon: Bell },
    { id: 'Security', icon: Shield },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
          Preferences and account configuration
        </p>
      </div>

      {/* 4-Tab Bar matching Screen 16 */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="inline-flex flex-wrap items-center p-1 rounded-lg bg-[#EFEAE3] dark:bg-[#221F1D] border border-[#E2DBD1] dark:border-[#322E2B]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                  : 'text-[#6B6661] hover:text-[#191716] dark:text-[#A19B95] dark:hover:text-[#F4F1EE]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.id}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: APPEARANCE */}
      {activeTab === 'Appearance' && (
        <div className="space-y-5">
          {/* Theme Card */}
          <section className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                Theme
              </h2>
              <p className="text-xs text-[#6B6661] dark:text-[#A19B95] mt-0.5">
                Choose your preferred color scheme for this device.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'system', label: 'System', icon: Monitor },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = settings.themeMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ themeMode: opt.id }, `Theme set to ${opt.label}.`)
                    }
                    className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#6B1D2F] text-white border-[#6B1D2F] dark:bg-[#D9B679] dark:text-[#191716] dark:border-[#D9B679]'
                        : 'bg-[#FAF8F6] dark:bg-[#1D1B1A] border-[#DDD5CB] dark:border-[#342F2D] text-[#443F3B] dark:text-[#D5CEC7] hover:bg-[#F2EEE9] dark:hover:bg-[#25211F]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Display Card */}
          <section className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                Display
              </h2>
              <p className="text-xs text-[#6B6661] dark:text-[#A19B95] mt-0.5">
                Density and formatting preferences for this device.
              </p>
            </div>

            <div className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                    Compact mode
                  </div>
                  <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                    Reduce padding and font sizes for a denser layout
                  </div>
                </div>
                <ToggleSwitch
                  label="Compact mode"
                  checked={settings.compactMode}
                  onChange={(val) =>
                    onUpdateSettings(
                      { compactMode: val },
                      val ? 'Compact density enabled.' : 'Standard density restored.'
                    )
                  }
                />
              </div>

              <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                    Date format
                  </div>
                  <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                    {settings.dateFormat === 'relative'
                      ? 'Shows “2 hours ago”, “yesterday”'
                      : 'Shows “Dec 9, 2026, 08:17”'}
                  </div>
                </div>
                <select
                  aria-label="Date format"
                  value={settings.dateFormat}
                  onChange={(e) =>
                    onUpdateSettings(
                      { dateFormat: e.target.value as 'relative' | 'exact' },
                      `Date format switched to ${e.target.value}.`
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                >
                  <option value="relative">Relative</option>
                  <option value="exact">Exact date & time</option>
                </select>
              </div>

              <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                    Default page size
                  </div>
                  <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                    Number of items per page in lists on this device
                  </div>
                </div>
                <select
                  aria-label="Default page size"
                  value={settings.defaultPageSize}
                  onChange={(e) =>
                    onUpdateSettings(
                      { defaultPageSize: Number(e.target.value) as 10 | 25 | 50 },
                      `Default list size set to ${e.target.value} items.`
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] tabular-nums"
                >
                  <option value={10}>10 items</option>
                  <option value={25}>25 items</option>
                  <option value={50}>50 items</option>
                </select>
              </div>
            </div>
          </section>

          {/* Notification behaviour Card */}
          <section className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 sm:p-6 space-y-4">
            <div>
              <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                Notification behaviour
              </h2>
              <p className="text-xs text-[#6B6661] dark:text-[#A19B95] mt-0.5">
                How alerts surface in this browser. These are device-local; what events you receive is set under{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('Notifications')}
                  className="text-[#6B1D2F] dark:text-[#D9B679] font-medium hover:underline"
                >
                  Notifications
                </button>
                .
              </p>
            </div>

            <div className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                    Toast notifications
                  </div>
                  <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                    Show pop-up notifications for real-time events
                  </div>
                </div>
                <ToggleSwitch
                  label="Toast notifications"
                  checked={settings.toastNotifications}
                  onChange={(val) =>
                    onUpdateSettings(
                      { toastNotifications: val },
                      val ? 'Toast alerts enabled.' : undefined
                    )
                  }
                />
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                    Desktop notifications
                  </div>
                  <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                    Show native browser notifications (requires permission)
                  </div>
                </div>
                <ToggleSwitch
                  label="Desktop notifications"
                  checked={settings.desktopNotifications}
                  onChange={handleDesktopToggle}
                />
              </div>

              <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                    Notification sound
                  </div>
                  <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                    Play a sound when a notification arrives (a chime for new booking requests)
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={playChime}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] hover:bg-[#EFEAE3] dark:hover:bg-[#262321]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Play test sound</span>
                  </button>
                  <ToggleSwitch
                    label="Notification sound"
                    checked={settings.notificationSound}
                    onChange={(val) =>
                      onUpdateSettings({ notificationSound: val }, 'Notification sound preference updated.')
                    }
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: APPLICATION */}
      {activeTab === 'Application' && (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
              Application defaults
            </h2>
            <p className="text-xs text-[#6B6661] dark:text-[#A19B95] mt-0.5">
              Personal workflow startup route and device preference reset. Business-wide billing, GST, and booking rules live in{' '}
              <button
                type="button"
                onClick={() => onNavigate('salon-setup')}
                className="text-[#6B1D2F] dark:text-[#D9B679] font-medium hover:underline"
              >
                Salon Setup
              </button>
              .
            </p>
          </div>

          <div className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
            <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                  Default landing screen
                </div>
                <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                  Screen opened when you launch the portal
                </div>
              </div>
              <select
                value={settings.defaultLandingRoute}
                onChange={(e) =>
                  onUpdateSettings(
                    { defaultLandingRoute: e.target.value as RouteId },
                    'Startup screen preference saved.'
                  )
                }
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
              >
                <option value="dashboard">Dashboard</option>
                <option value="appointments">Appointments</option>
                <option value="billing">Billing (POS)</option>
                <option value="inventory">Inventory</option>
              </select>
            </div>

            <div className="py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                  Reset device settings
                </div>
                <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                  Restore System theme, standard density, relative dates, and 25 rows/page
                </div>
              </div>
              <button
                type="button"
                onClick={onResetSettings}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore defaults</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NOTIFICATIONS */}
      {activeTab === 'Notifications' && (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
              Event subscriptions
            </h2>
            <p className="text-xs text-[#6B6661] dark:text-[#A19B95] mt-0.5">
              Choose which operational events trigger alerts in the header bell, toasts, and chimes.
            </p>
          </div>

          <div className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
            {(
              [
                {
                  key: 'eventWebsiteRequest',
                  title: 'New website booking requests',
                  desc: 'Alert front desk when a client submits an online booking request',
                },
                {
                  key: 'eventLowStock',
                  title: 'Low inventory thresholds',
                  desc: 'Notify when retail or parlour products reach or drop below alert level',
                },
                {
                  key: 'eventBirthdays',
                  title: 'Daily client birthdays',
                  desc: 'Morning reminder digest to send birthday wishes via WhatsApp',
                },
                {
                  key: 'eventBillRefund',
                  title: 'Bill refunds & discount overrides',
                  desc: 'Immediate manager notice when a paid invoice is refunded',
                },
              ] as const
            ).map((ev) => (
              <div key={ev.key} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                    {ev.title}
                  </div>
                  <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">{ev.desc}</div>
                </div>
                <ToggleSwitch
                  label={ev.title}
                  checked={settings[ev.key]}
                  onChange={(val) =>
                    onUpdateSettings({ [ev.key]: val }, `${ev.title} ${val ? 'enabled' : 'muted'}.`)
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SECURITY */}
      {activeTab === 'Security' && (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
              Session & security
            </h2>
            <p className="text-xs text-[#6B6661] dark:text-[#A19B95] mt-0.5">
              Device session controls and token refresh auditability.
            </p>
          </div>

          <div className="rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-[#EDE8E1] dark:border-[#2B2725] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs space-y-0.5">
              <div className="font-semibold text-[#191716] dark:text-[#F4F1EE]">
                Current browser session · Active
              </div>
              <div className="text-[#6B6661] dark:text-[#A19B95]">
                Signed in as parasharam1604@gmail.com (Administrator) · Recorded in Audit Log
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSessionsCleared(true);
                onTriggerTestToast('All other refresh tokens revoked.');
              }}
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514] hover:bg-[#F5F1EC] dark:hover:bg-[#23201E]"
            >
              {sessionsCleared ? (
                <span className="inline-flex items-center gap-1 text-[#157347] dark:text-[#6EE7B7]">
                  <Check className="h-3.5 w-3.5" />
                  Other sessions signed out
                </span>
              ) : (
                'Sign out other sessions'
              )}
            </button>
          </div>

          <div className="py-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFEAE3] dark:border-[#262321] pt-4">
            <div>
              <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                Idle session timeout
              </div>
              <div className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                Automatically lock front-desk terminals after inactivity
              </div>
            </div>
            <select
              value={settings.sessionTimeoutMin}
              onChange={(e) =>
                onUpdateSettings(
                  { sessionTimeoutMin: Number(e.target.value) },
                  'Idle timeout preference updated.'
                )
              }
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>60 minutes</option>
              <option value={0}>Never</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
