import type { Notification, NotificationReader, NotificationType } from '../types';
import api from './api';
import type { ApiEnvelope, Pagination } from './contracts';

type BackendNotification = {
  orderId?: string;
  actionUrl?: string;
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  readById?: string | null;
  readBy?: NotificationReader | null;
  createdAt: string;
};

const normalizeNotification = (notification: BackendNotification): Notification => ({
  ...(notification.orderId ? { orderId: notification.orderId } : {}),
  id: notification.id,
  title: notification.title,
  message: notification.message,
  type: notification.type,
  read: notification.read,
  readBy: notification.readBy ?? null,
  date: notification.createdAt,
  actionUrl: notification.actionUrl,
});

export const notificationService = {
  listPage: async (page = 1, read?: boolean, limit = 20) => {
    const response = await api.get<ApiEnvelope<{ notifications: BackendNotification[]; pagination: Pagination; summary: { totalCount: number; unreadCount: number; readCount: number } }>>('/notifications', { params: { page, limit, read }, timeout: 15_000 });
    return { ...response.data.data, notifications: response.data.data.notifications.map(normalizeNotification) };
  },

  getNotifications: async (): Promise<Notification[]> => {
    const response = await api.get<ApiEnvelope<{ notifications: BackendNotification[]; pagination: Pagination }>>('/notifications', {
      params: { page: 1, limit: 100 },
      timeout: 15_000,
    });
    const notifications = response.data.data.notifications.map(normalizeNotification);
    return notifications;
  },

  markAllRead: async (): Promise<number> => {
    const response = await api.patch<ApiEnvelope<{ unreadCount: number }>>('/notifications/read-all', undefined, { timeout: 15_000 });
    return response.data.data.unreadCount;
  },

  toggleRead: async (id: string) => {
    const response = await api.patch<ApiEnvelope<{ notification: BackendNotification; unreadCount: number }>>(`/notifications/${id}/read`, undefined, { timeout: 15_000 });
    return { notification: normalizeNotification(response.data.data.notification), unreadCount: response.data.data.unreadCount };
  },

  deleteNotification: async (id: string): Promise<{ success: boolean }> => {
    await api.delete(`/notifications/${id}`);
    return { success: true };
  },
};
