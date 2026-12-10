import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AppointmentStatus, WhatsAppConsent } from '../types';

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const config: Record<
    AppointmentStatus,
    { classes: string; icon: typeof Clock; label: string }
  > = {
    Requested: {
      classes:
        'bg-[#FEF7EC] text-[#9A5B13] border-[#F3D8B0] dark:bg-[#2E2212] dark:text-[#F6C478] dark:border-[#523B1B]',
      icon: Clock,
      label: 'Requested',
    },
    Confirmed: {
      classes:
        'bg-[#EEF5FF] text-[#1D4ED8] border-[#C7DCFD] dark:bg-[#16233B] dark:text-[#93C5FD] dark:border-[#243B63]',
      icon: CheckCircle2,
      label: 'Confirmed',
    },
    Completed: {
      classes:
        'bg-[#EDF9F2] text-[#157347] border-[#BEE7CE] dark:bg-[#132A1E] dark:text-[#6EE7B7] dark:border-[#1E4732]',
      icon: CheckCircle2,
      label: 'Completed',
    },
    Cancelled: {
      classes:
        'bg-[#F5F3F0] text-[#57534E] border-[#DFDAD2] dark:bg-[#24211F] dark:text-[#A8A29E] dark:border-[#36312E]',
      icon: XCircle,
      label: 'Cancelled',
    },
    'No-show': {
      classes:
        'bg-[#FEF2F2] text-[#B91C1C] border-[#FACACA] dark:bg-[#2D1517] dark:text-[#FCA5A5] dark:border-[#522427]',
      icon: Ban,
      label: 'No-show',
    },
    Expired: {
      classes:
        'bg-[#FFF6ED] text-[#B45309] border-[#F6D3AF] dark:bg-[#2D1F12] dark:text-[#FDBA74] dark:border-[#4F351D]',
      icon: AlertTriangle,
      label: 'Expired',
    },
  };

  const { classes, icon: Icon, label } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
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
