import { Fragment } from 'react';
import { X } from 'lucide-react';
import { SHORTCUT_LIST } from '../data/seedData';
import { RouteId, ShortcutDefinition } from '../types';

interface ShortcutsContentProps {
  onNavigate: (route: RouteId) => void;
  onRunAction: (actionId: 'help' | 'toggle-sidebar' | 'toggle-theme') => void;
  compact?: boolean;
}

function ShortcutDirectory({
  onNavigate,
  onRunAction,
  compact = false,
}: ShortcutsContentProps) {
  const generalShortcuts = SHORTCUT_LIST.filter((s) => s.section === 'General');
  const goToShortcuts = SHORTCUT_LIST.filter((s) => s.section === 'Go to');

  const handleRowClick = (sc: ShortcutDefinition) => {
    if (sc.route) {
      onNavigate(sc.route);
    } else if (sc.actionId) {
      onRunAction(sc.actionId);
    }
  };

  const renderGroup = (title: string, items: ShortcutDefinition[]) => (
    <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
      <div className="px-4 py-3 border-b border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A]">
        <h2 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
          {title}
        </h2>
      </div>
      <div className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
        {items.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => handleRowClick(sc)}
            className={`w-full flex items-center justify-between px-4 ${
              compact ? 'py-2' : 'py-2.5'
            } text-left hover:bg-[#FAF8F6] dark:hover:bg-[#1E1C1B] transition-colors`}
          >
            <span className="text-sm text-[#191716] dark:text-[#F4F1EE]">{sc.label}</span>
            <span className="flex items-center gap-1.5 shrink-0">
              {sc.keys.map((k, idx) => (
                <Fragment key={`${sc.id}-${k}`}>
                  {idx > 0 && (
                    <span className="text-[11px] text-[#8E8780]">then</span>
                  )}
                  <kbd className="min-w-[26px] text-center px-2 py-0.5 text-xs font-mono-tabular font-medium bg-[#FAF8F6] dark:bg-[#23201E] text-[#191716] dark:text-[#F4F1EE] border border-[#DDD5CB] dark:border-[#373330] rounded-md shadow-2xs">
                    {k}
                  </kbd>
                </Fragment>
              ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
      {renderGroup('General', generalShortcuts)}
      {renderGroup('Go to', goToShortcuts)}
    </div>
  );
}

export function ShortcutsPage({
  onNavigate,
  onRunAction,
}: {
  onNavigate: (route: RouteId) => void;
  onRunAction: (actionId: 'help' | 'toggle-sidebar' | 'toggle-theme') => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
          Shortcuts
        </h1>
        <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
          Every keyboard shortcut in the app. Click a row or press its keys.
        </p>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] px-5 py-4">
        <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
          Welcome back, Parasharam.
        </h2>
        <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
          Press{' '}
          <kbd className="px-1.5 py-0.5 text-xs font-mono-tabular bg-[#FAF8F6] dark:bg-[#23201E] border border-[#DDD5CB] dark:border-[#373330] rounded">
            ?
          </kbd>{' '}
          on any page to see this list again. Shortcuts don&apos;t fire while you&apos;re typing in
          a field or a dialog is open.
        </p>
      </div>

      <ShortcutDirectory onNavigate={onNavigate} onRunAction={onRunAction} />
    </div>
  );
}

export function ShortcutsModal({
  open,
  onClose,
  onNavigate,
  onRunAction,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: RouteId) => void;
  onRunAction: (actionId: 'help' | 'toggle-sidebar' | 'toggle-theme') => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
    >
      <div className="w-full max-w-4xl max-h-[85vh] flex flex-col rounded-2xl bg-[#FAF8F6] dark:bg-[#121110] border border-[#E6E0D8] dark:border-[#2C2826] shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-white dark:bg-[#171514] border-b border-[#E6E0D8] dark:border-[#262321] flex items-center justify-between">
          <div>
            <h2
              id="shortcuts-modal-title"
              className="text-lg font-display font-semibold text-[#191716] dark:text-[#F4F1EE]"
            >
              Keyboard Shortcuts
            </h2>
            <p className="text-xs text-[#6B6661] dark:text-[#A19B95]">
              Click any row or press its key sequence. Press Esc to close.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#6B6661] hover:bg-[#F2EEE9] dark:text-[#A19B95] dark:hover:bg-[#23201E]"
            aria-label="Close shortcuts dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <ShortcutDirectory
            compact
            onNavigate={(r) => {
              onNavigate(r);
              onClose();
            }}
            onRunAction={(act) => {
              if (act !== 'help') {
                onRunAction(act);
              }
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
}
