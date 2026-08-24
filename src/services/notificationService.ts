import { NotificationLog, UserRole } from '../types';
import { apiRequest } from './apiClient';
import { mockStorage } from './mockStorage';

export const notificationService = {
  async getNotifications(filters?: {
    channel?: 'EMAIL' | 'SMS' | 'WHATSAPP';
    status?: 'SENT' | 'FAILED' | 'PENDING';
    search?: string;
  }): Promise<NotificationLog[]> {
    try {
      const res = await apiRequest<{ success: boolean; data: NotificationLog[] }>('/notifications');
      if (res.data) {
        mockStorage.setNotifications(res.data);
        return res.data;
      }
    } catch {
      // ignore
    }

    let list = mockStorage.getNotifications();
    if (filters?.channel) {
      list = list.filter((n) => n.channel === filters.channel);
    }
    if (filters?.status) {
      list = list.filter((n) => n.status === filters.status);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (n) =>
          n.orderNumber.toLowerCase().includes(q) ||
          n.recipient.toLowerCase().includes(q) ||
          n.event.toLowerCase().includes(q)
      );
    }
    return list;
  },

  async getAllNotificationLogs(): Promise<NotificationLog[]> {
    return this.getNotifications();
  },

  async logNotification(input: {
    orderNumber: string;
    event: string;
    recipient: string;
    recipientRole: UserRole;
    channel: 'EMAIL' | 'SMS' | 'WHATSAPP';
    content: string;
  }): Promise<NotificationLog> {
    try {
      const res = await apiRequest<{ success: boolean; data: NotificationLog }>('/notifications', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      if (res.data) {
        const notifs = mockStorage.getNotifications();
        notifs.unshift(res.data);
        mockStorage.setNotifications(notifs);
        return res.data;
      }
    } catch {
      // ignore
    }

    const notifs = mockStorage.getNotifications();
    const newNotif: NotificationLog = {
      id: `notif-${Date.now()}`,
      orderNumber: input.orderNumber,
      event: input.event,
      recipient: input.recipient,
      recipientRole: input.recipientRole,
      channel: input.channel,
      status: 'SENT',
      content: input.content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    notifs.unshift(newNotif);
    mockStorage.setNotifications(notifs);
    return newNotif;
  },

  async resendNotification(notificationId: string): Promise<NotificationLog> {
    const notifs = mockStorage.getNotifications();
    const target = notifs.find((n) => n.id === notificationId);
    if (!target) throw new Error('Notification not found');
    target.status = 'SENT';
    target.timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    mockStorage.setNotifications(notifs);
    return target;
  },
};

// Backwards compatibility alias
export const mockNotificationService = notificationService;
