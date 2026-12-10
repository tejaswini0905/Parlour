import {
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import { AppointmentStatus, WhatsAppConsent } from '../types';

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const config: Record<
    AppointmentStatus,
    { classes: string; dotClass: string; label: string }
  > = {
    Requested: {
      classes:
        'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-[#2E2212] dark:text-[#F6C478] dark:border-[#523B1B]',
      dotClass: 'bg-amber-500 dark:bg-[#F6C478]',
      label: 'Pending',
    },
    Confirmed: {
      classes:
        'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-[#16233B] dark:text-[#93C5FD] dark:border-[#243B63]',
      dotClass: 'bg-blue-600 dark:bg-[#93C5FD]',
      label: 'Confirmed',
    },
    'In Progress': {
      classes:
        'bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-[#251A3A] dark:text-[#C4B5FD] dark:border-[#3F2D63]',
      dotClass: 'bg-violet-600 dark:bg-[#C4B5FD]',
      label: 'In Progress',
    },
    Completed: {
      classes:
        'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-[#132A1E] dark:text-[#6EE7B7] dark:border-[#1E4732]',
      dotClass: 'bg-emerald-600 dark:bg-[#6EE7B7]',
      label: 'Completed',
    },
    Cancelled: {
      classes:
        'bg-stone-100 text-stone-600 border-stone-200 dark:bg-[#24211F] dark:text-[#A8A29E] dark:border-[#36312E]',
      dotClass: 'bg-stone-400 dark:bg-[#A8A29E]',
      label: 'Cancelled',
    },
    'No-show': {
      classes:
        'bg-red-50 text-red-700 border-red-200/80 dark:bg-[#2D1517] dark:text-[#FCA5A5] dark:border-[#522427]',
      dotClass: 'bg-red-600 dark:bg-[#FCA5A5]',
      label: 'No-show',
    },
    Expired: {
      classes:
        'bg-orange-50 text-orange-700 border-orange-200/80 dark:bg-[#2D1F12] dark:text-[#FDBA74] dark:border-[#4F351D]',
      dotClass: 'bg-orange-500 dark:bg-[#FDBA74]',
      label: 'Expired',
    },
  };

  const { classes, dotClass, label } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border whitespace-nowrap shrink-0 ${classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotClass}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function BillStatusBadge({
  status,
}: {
  status: 'Paid' | 'Pending' | 'Partial' | 'Refunded';
}) {
  const config: Record<
    'Paid' | 'Pending' | 'Partial' | 'Refunded',
    { classes: string; dotClass: string; label: string }
  > = {
    Paid: {
      classes:
        'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-[#132A1E] dark:text-[#6EE7B7] dark:border-[#1E4732]',
      dotClass: 'bg-emerald-600 dark:bg-[#6EE7B7]',
      label: 'Paid',
    },
    Pending: {
      classes:
        'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-[#2E2212] dark:text-[#F6C478] dark:border-[#523B1B]',
      dotClass: 'bg-amber-500 dark:bg-[#F6C478]',
      label: 'Pending',
    },
    Partial: {
      classes:
        'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-[#16233B] dark:text-[#93C5FD] dark:border-[#243B63]',
      dotClass: 'bg-blue-600 dark:bg-[#93C5FD]',
      label: 'Partial',
    },
    Refunded: {
      classes:
        'bg-red-50 text-red-700 border-red-200/80 dark:bg-[#2D1517] dark:text-[#FCA5A5] dark:border-[#522427]',
      dotClass: 'bg-red-600 dark:bg-[#FCA5A5]',
      label: 'Refunded',
    },
  };

  const { classes, dotClass, label } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full border whitespace-nowrap shrink-0 ${classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotClass}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function WhatsAppConsentText({ consent }: { consent: WhatsAppConsent }) {
  if (consent === 'Agreed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#157347] dark:text-[#6EE7B7] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Agreed</span>
      </span>
    );
  }
  if (consent === 'No messages') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] whitespace-nowrap">
        <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>No messages</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-[#6B6661] dark:text-[#A19B95] whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Not agreed</span>
    </span>
  );
}

export function WebsiteVisibilityState({ visible }: { visible: boolean }) {
  return visible ? (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#157347] dark:text-[#6EE7B7] whitespace-nowrap">
      <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Visible</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6661] dark:text-[#A19B95] whitespace-nowrap">
      <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Hidden</span>
    </span>
  );
}

export function NewServiceMarker() {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9A5B13] dark:text-[#F6C478] whitespace-nowrap">
      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>New</span>
    </span>
  );
}
