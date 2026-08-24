import { Router, Request, Response } from 'express';
import { NotificationLogModel } from '../models/index.js';
import { memoryStore, getDatabaseStatus } from '../db/connection.js';

export const notificationsRouter = Router();

// GET /api/notifications
notificationsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const dbStatus = getDatabaseStatus();
    let logs: any[] = [];
    if (dbStatus.isConnected) {
      logs = await NotificationLogModel.find().sort({ createdAt: -1 }).limit(50);
    } else {
      logs = memoryStore.notifications;
    }
    return res.json({ success: true, count: logs.length, data: logs });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/notifications
notificationsRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { orderNumber, event, recipient, recipientRole, channel, content } = req.body;
    const dbStatus = getDatabaseStatus();

    const newLog = {
      id: `notif-${Date.now()}`,
      orderNumber: orderNumber || 'SYS-001',
      event: event || 'STATUS_UPDATE',
      recipient: recipient || '+91 98765 43210',
      recipientRole: recipientRole || 'CUSTOMER',
      channel: channel || 'SMS',
      status: 'SENT',
      content: content || 'Your delivery status has been updated.',
      timestamp: new Date().toISOString(),
    };

    if (dbStatus.isConnected) {
      await NotificationLogModel.create(newLog);
    } else {
      memoryStore.notifications.unshift(newLog);
    }

    return res.status(201).json({ success: true, data: newLog });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});
