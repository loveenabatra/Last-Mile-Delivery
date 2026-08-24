import React, { useState, useEffect } from 'react';
import {
  Search,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { mockNotificationService } from '../../services/notificationService';
import { useToast } from '../../context/ToastContext';
import { NotificationLog } from '../../types';

interface AdminNotificationsProps {
  onNavigate: (route: string) => void;
}

export const AdminNotifications: React.FC<AdminNotificationsProps> = ({ onNavigate }) => {
  const { success } = useToast();
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [channelFilter, setChannelFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  const loadLogs = () => {
    mockNotificationService.getAllNotificationLogs().then(setLogs);
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    if (channelFilter !== 'ALL' && log.channel !== channelFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        log.recipient.toLowerCase().includes(q) ||
        log.event.toLowerCase().includes(q) ||
        log.message.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleResend = async (logId: string) => {
    await mockNotificationService.resendNotification(logId);
    success('Notification Resent', 'Message dispatched to downstream gateway.');
    loadLogs();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notification Gateway Audit Log"
        subtitle="Track delivery milestone triggers dispatched via WhatsApp, SMS, and Email"
        breadcrumbs={[
          { label: 'Operations Hub', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Notification Logs', active: true },
        ]}
      />

      {/* Filter and Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search recipient or message..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium focus:outline-none focus:border-indigo-500 focus:bg-white"
          >
            <option value="ALL">All Gateways</option>
            <option value="WHATSAPP">WhatsApp</option>
            <option value="SMS">SMS Gateway</option>
            <option value="EMAIL">Email Gateway</option>
          </select>
        </div>

        <div className="text-xs text-slate-500">
          Showing <strong className="text-slate-900 font-mono">{filteredLogs.length}</strong> dispatches
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-[10px] uppercase font-bold tracking-wider text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3.5 px-4">Gateway</th>
              <th className="py-3.5 px-4">Trigger Event</th>
              <th className="py-3.5 px-4">Recipient</th>
              <th className="py-3.5 px-4">Dispatched Message</th>
              <th className="py-3.5 px-4">Timestamp</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-4 font-bold text-slate-900">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      log.channel === 'WHATSAPP'
                        ? 'bg-green-100 text-green-700 border border-green-200'
                        : log.channel === 'SMS'
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        : 'bg-purple-50 text-purple-700 border border-purple-200'
                    }`}
                  >
                    {log.channel}
                  </span>
                </td>
                <td className="py-3.5 px-4 font-mono font-bold text-slate-800">
                  {log.event}
                </td>
                <td className="py-3.5 px-4 font-mono text-slate-600">
                  {log.recipient}
                </td>
                <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate font-medium">
                  {log.message}
                </td>
                <td className="py-3.5 px-4 text-[11px] font-mono text-slate-400 whitespace-nowrap">
                  {log.sentAt}
                </td>
                <td className="py-3.5 px-4">
                  <span className="flex items-center gap-1 text-green-700 font-bold text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Sent</span>
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    onClick={() => handleResend(log.id)}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    title="Resend Notification"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
