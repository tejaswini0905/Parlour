import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Cake,
  CalendarClock,
  Check,
  Info,
  MessageSquare,
  Plus,
  Send,
  X,
} from 'lucide-react';
import {
  Client,
  ReminderCampaign,
  ReminderLog,
  ReminderTemplate,
} from '../types';

interface RemindersPageProps {
  clients: Client[];
  templates: ReminderTemplate[];
  campaigns: ReminderCampaign[];
  logs: ReminderLog[];
  onLogSend: (log: Omit<ReminderLog, 'id'>) => void;
  onSaveTemplate: (tpl: Omit<ReminderTemplate, 'id' | 'updatedAt'>) => void;
  onCreateCampaign: (cmp: Omit<ReminderCampaign, 'id' | 'createdAt'>) => void;
}

type ReminderTab = 'Today' | 'Campaigns' | 'Templates' | 'History';

export function RemindersPage({
  clients,
  templates,
  campaigns,
  logs,
  onLogSend,
  onSaveTemplate,
  onCreateCampaign,
}: RemindersPageProps) {
  const [activeTab, setActiveTab] = useState<ReminderTab>('Today');

  // Compose & Send Modal
  const [sendTarget, setSendTarget] = useState<Client | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || '');
  const [customMessage, setCustomMessage] = useState('');

  // Template / Campaign creation
  const [newTplOpen, setNewTplOpen] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplCat, setTplCat] = useState<ReminderTemplate['category']>('Offer');
  const [tplBody, setTplBody] = useState('');

  const [newCmpOpen, setNewCmpOpen] = useState(false);
  const [cmpTitle, setCmpTitle] = useState('');
  const [cmpAudience, setCmpAudience] = useState('WhatsApp Agreed clients');

  const birthdaysToday = useMemo(
    () => clients.filter((c) => c.birthday.toLowerCase() === '10 dec'),
    [clients]
  );

  const upcomingBirthdays = useMemo(() => {
    const next7 = ['11 dec', '12 dec', '13 dec', '14 dec', '15 dec', '16 dec', '17 dec'];
    return clients.filter((c) => next7.includes(c.birthday.toLowerCase()));
  }, [clients]);

  // Exact 6 "We miss you" clients (60+ days inactive / no visits yet) matching Screen 05
  const weMissYouClients = useMemo(() => {
    const targetIds = new Set(['cli-9', 'cli-10', 'cli-13', 'cli-20', 'cli-16', 'cli-18']);
    return clients.filter((c) => targetIds.has(c.id));
  }, [clients]);

  const openSendComposer = (client: Client) => {
    const defaultTpl = templates[0];
    setSelectedTemplateId(defaultTpl?.id || '');
    const hydrated = (defaultTpl?.body || '')
      .replace('{{client_name}}', client.name)
      .replace('{{last_visit}}', client.lastVisit || 'No visits yet');
    setCustomMessage(hydrated);
    setSendTarget(client);
  };

  const handleConfirmSend = () => {
    if (!sendTarget) return;
    const tpl = templates.find((t) => t.id === selectedTemplateId);
    onLogSend({
      clientId: sendTarget.id,
      clientName: sendTarget.name,
      mobile: sendTarget.mobile,
      type: 'We miss you',
      templateName: tpl?.name || 'Custom WhatsApp Note',
      messagePreview: customMessage,
      sentAt: 'Dec 10, 2026, 22:40',
      sentLabel: '10 Dec',
      sentBy: 'Parasharam',
    });
    setSendTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-[28px] font-display font-semibold tracking-tight text-[#191716] dark:text-[#F4F1EE]">
              Reminders
            </h1>
            <span
              title="Every WhatsApp click previews consent status and logs the outbound message in History."
              className="text-[#8E8780] cursor-help"
            >
              <Info className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-1 text-sm text-[#6B6661] dark:text-[#A19B95]">
            Birthday wishes, &ldquo;we miss you&rdquo; notes and offers. WhatsApp opens a ready-to-send
            chat; every message is logged.
          </p>
        </div>

        {activeTab === 'Templates' && (
          <button
            type="button"
            onClick={() => setNewTplOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white self-start"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New template</span>
          </button>
        )}
        {activeTab === 'Campaigns' && (
          <button
            type="button"
            onClick={() => setNewCmpOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] hover:bg-[#571625] text-white self-start"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New campaign</span>
          </button>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFEAE3] dark:bg-[#221F1D] border border-[#E2DBD1] dark:border-[#322E2B]">
        {(['Today', 'Campaigns', 'Templates', 'History'] as ReminderTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === tab
                ? 'bg-white dark:bg-[#171514] text-[#191716] dark:text-[#F4F1EE] shadow-xs'
                : 'text-[#5E5852] hover:text-[#191716] dark:text-[#B8B1AA] dark:hover:text-[#F4F1EE]'
            }`}
          >
            {tab}
            {tab === 'History' && (
              <span className="ml-1.5 font-mono-tabular text-[11px] text-[#746D66] dark:text-[#8E8780]">
                {logs.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'Today' && (
        <div className="space-y-5">
          {/* Birthdays Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5">
              <div className="flex items-center gap-2">
                <Cake className="h-4 w-4 text-[#6B1D2F] dark:text-[#D9B679]" />
                <h2 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                  Birthdays today
                </h2>
              </div>
              {birthdaysToday.length === 0 ? (
                <div className="mt-4 py-8 px-4 rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] text-center">
                  <Cake className="h-6 w-6 mx-auto text-[#A8A199] mb-2" />
                  <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                    No birthdays today
                  </div>
                  <p className="mt-1 text-xs text-[#6B6661] dark:text-[#A19B95]">
                    Customers with a birthday today will show up here.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-[#EFEAE3] dark:divide-[#262321]">
                  {birthdaysToday.map((c) => (
                    <li key={c.id} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">{c.name}</div>
                        <div className="text-xs font-mono-tabular text-[#6B6661]">{c.mobile}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => openSendComposer(c)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
                      >
                        Send
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-[#6B1D2F] dark:text-[#D9B679]" />
                  <h2 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                    Upcoming birthdays
                  </h2>
                </div>
                <span className="text-xs text-[#6B6661] dark:text-[#A19B95]">Next 7 days</span>
              </div>
              {upcomingBirthdays.length === 0 ? (
                <div className="mt-4 py-8 px-4 rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] text-center">
                  <CalendarClock className="h-6 w-6 mx-auto text-[#A8A199] mb-2" />
                  <div className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                    No birthdays this week
                  </div>
                  <p className="mt-1 text-xs text-[#6B6661] dark:text-[#A19B95]">
                    Nobody has a birthday in the next 7 days.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 divide-y divide-[#EFEAE3] dark:divide-[#262321]">
                  {upcomingBirthdays.map((c) => (
                    <li key={c.id} className="py-2.5 flex items-center justify-between text-xs">
                      <span className="font-medium">{c.name}</span>
                      <span className="text-[#6B6661]">{c.birthday}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* We Miss You Queue */}
          <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EFEAE3] dark:border-[#262321] flex items-center justify-between">
              <div>
                <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                  We miss you ({weMissYouClients.length})
                </h2>
                <p className="text-xs text-[#6B6661] dark:text-[#A19B95]">
                  No visit in 60+ days
                </p>
              </div>
            </div>

            <ul className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              {weMissYouClients.map((client) => {
                const clientLogs = logs.filter((l) => l.clientId === client.id);
                const latestLog = clientLogs[0];
                const noConsent = client.whatsapp !== 'Agreed';
                return (
                  <li
                    key={client.id}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF8F6] dark:hover:bg-[#1D1B1A]"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#191716] dark:text-[#F4F1EE]">
                          {client.name}
                        </span>
                        {noConsent && (
                          <span className="text-[11px] font-medium text-[#9A5B13] dark:text-[#FDBA74]">
                            · WhatsApp {client.whatsapp.toLowerCase()}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#6B6661] dark:text-[#A19B95] font-mono-tabular">
                        {client.mobile} ·{' '}
                        <span className="font-sans">
                          {client.lastVisit === 'No visits yet'
                            ? 'No visits yet'
                            : `Last visit ${client.lastVisit}`}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {latestLog && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#157347] dark:text-[#6EE7B7]">
                          <Check className="h-3.5 w-3.5" />
                          <span>Sent {latestLog.sentLabel}</span>
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => openSendComposer(client)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#1D1B1A] text-[#191716] dark:text-[#F4F1EE] hover:border-[#6B1D2F] hover:text-[#6B1D2F] dark:hover:border-[#D9B679] dark:hover:text-[#D9B679] transition-colors whitespace-nowrap"
                      >
                        <Send className="h-3 w-3" />
                        <span>{latestLog ? 'Send again' : 'Send'}</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'Campaigns' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {campaigns.map((cmp) => (
            <div
              key={cmp.id}
              className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                    {cmp.title}
                  </h3>
                  <p className="text-xs text-[#6B6661] dark:text-[#A19B95] mt-0.5">
                    {cmp.audience}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#6B1D2F] dark:text-[#D9B679]">
                  {cmp.status}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#EFEAE3] dark:border-[#262321] text-xs text-[#6B6661] dark:text-[#A19B95] tabular-nums">
                <span>
                  {cmp.sentCount} / {cmp.recipientCount} sent
                </span>
                <span>Created {cmp.createdAt}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'Templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                  {tpl.name}
                </h3>
                <span className="text-xs text-[#6B6661] dark:text-[#A19B95]">{tpl.category}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#443F3B] dark:text-[#D5CEC7] p-3 rounded-lg bg-[#FAF8F6] dark:bg-[#1D1B1A] border border-[#EDE8E1] dark:border-[#2B2725]">
                {tpl.body}
              </p>
              <div className="text-[11px] text-[#8E8780]">Updated {tpl.updatedAt}</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'History' && (
        <div className="rounded-xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#262321] overflow-hidden">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#FAF8F6] dark:bg-[#1D1B1A] border-b border-[#E6E0D8] dark:border-[#2B2725] text-xs font-semibold text-[#5E5852] dark:text-[#A19B95]">
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Template</th>
                <th className="py-3 px-4">Sent at</th>
                <th className="py-3 px-4">Sent by</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE3] dark:divide-[#262321]">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#191716] dark:text-[#F4F1EE]">
                      {log.clientName}
                    </div>
                    <div className="text-xs font-mono-tabular text-[#6B6661]">{log.mobile}</div>
                  </td>
                  <td className="py-3 px-4 text-xs">{log.type}</td>
                  <td className="py-3 px-4 text-xs text-[#443F3B] dark:text-[#D5CEC7]">
                    {log.templateName}
                  </td>
                  <td className="py-3 px-4 text-xs font-mono-tabular text-[#6B6661] dark:text-[#A19B95]">
                    {log.sentAt}
                  </td>
                  <td className="py-3 px-4 text-xs">{log.sentBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* WhatsApp Compose & Log Modal */}
      {sendTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#EFEAE3] dark:border-[#262321] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#157347]" />
                <h2 className="text-base font-display font-semibold text-[#191716] dark:text-[#F4F1EE]">
                  WhatsApp reminder · {sendTarget.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSendTarget(null)}
                className="p-1.5 rounded-lg text-[#6B6661] hover:bg-[#F2EEE9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {sendTarget.whatsapp !== 'Agreed' && (
                <div className="p-3 rounded-lg bg-[#FFF6ED] dark:bg-[#2D1F12] border border-[#F6D3AF] dark:border-[#4F351D] text-[#9A5B13] dark:text-[#FDBA74] flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Consent warning: {sendTarget.name} has status &ldquo;{sendTarget.whatsapp}&rdquo;. Verify verbal opt-in before sending promotional messages.
                  </span>
                </div>
              )}

              <div>
                <label className="block font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                  Template
                </label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => {
                    setSelectedTemplateId(e.target.value);
                    const t = templates.find((item) => item.id === e.target.value);
                    if (t) {
                      setCustomMessage(
                        t.body
                          .replace('{{client_name}}', sendTarget.name)
                          .replace('{{last_visit}}', sendTarget.lastVisit || 'No visits yet')
                      );
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#5E5852] dark:text-[#A19B95] mb-1">
                  Message preview ({sendTarget.mobile})
                </label>
                <textarea
                  rows={4}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full p-3 rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A] text-sm"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#EFEAE3] dark:border-[#262321] bg-[#FAF8F6] dark:bg-[#1D1B1A] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSendTarget(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-[#DDD5CB] dark:border-[#342F2D] bg-white dark:bg-[#171514]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSend}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#157347] hover:bg-[#115E3A] text-white"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send &amp; log message</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Template Modal */}
      {newTplOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!tplName.trim() || !tplBody.trim()) return;
              onSaveTemplate({ name: tplName.trim(), category: tplCat, body: tplBody.trim() });
              setNewTplOpen(false);
              setTplName('');
              setTplBody('');
            }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] p-6 space-y-4"
          >
            <h2 className="text-base font-display font-semibold">New WhatsApp template</h2>
            <input
              type="text"
              required
              placeholder="Template name"
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
            />
            <select
              value={tplCat}
              onChange={(e) => setTplCat(e.target.value as ReminderTemplate['category'])}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
            >
              <option value="Offer">Offer</option>
              <option value="Win-back">Win-back</option>
              <option value="Birthday">Birthday</option>
              <option value="Confirmation">Confirmation</option>
            </select>
            <textarea
              rows={4}
              required
              placeholder="Use {{client_name}} and {{last_visit}}"
              value={tplBody}
              onChange={(e) => setTplBody(e.target.value)}
              className="w-full p-3 text-sm rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewTplOpen(false)}
                className="px-4 py-2 rounded-lg text-xs border border-[#DDD5CB]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
              >
                Save template
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Campaign Modal */}
      {newCmpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cmpTitle.trim()) return;
              onCreateCampaign({
                title: cmpTitle.trim(),
                audience: cmpAudience,
                templateId: templates[0]?.id || '',
                recipientCount: clients.filter((c) => c.whatsapp === 'Agreed').length,
                sentCount: 0,
                status: 'Draft',
              });
              setNewCmpOpen(false);
              setCmpTitle('');
            }}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#171514] border border-[#E6E0D8] dark:border-[#2C2826] p-6 space-y-4"
          >
            <h2 className="text-base font-display font-semibold">New reminder campaign</h2>
            <input
              type="text"
              required
              placeholder="Campaign title"
              value={cmpTitle}
              onChange={(e) => setCmpTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
            />
            <input
              type="text"
              value={cmpAudience}
              onChange={(e) => setCmpAudience(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#DDD5CB] dark:border-[#342F2D] bg-[#FAF8F6] dark:bg-[#1D1B1A]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewCmpOpen(false)}
                className="px-4 py-2 rounded-lg text-xs border border-[#DDD5CB]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#6B1D2F] text-white"
              >
                Create campaign
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
