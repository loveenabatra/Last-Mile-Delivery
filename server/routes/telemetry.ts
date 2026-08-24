import { Router, Request, Response } from 'express';
import { AgentModel, OrderModel, ZoneModel } from '../models/index.js';
import { memoryStore, getDatabaseStatus } from '../db/connection.js';

export const telemetryRouter = Router();

// GET /api/telemetry/radar
telemetryRouter.get('/radar', async (req: Request, res: Response) => {
  try {
    const dbStatus = getDatabaseStatus();

    let agents: any[] = [];
    let activeOrders: any[] = [];
    let zones: any[] = [];

    if (dbStatus.isConnected) {
      agents = await AgentModel.find();
      activeOrders = await OrderModel.find({ status: { $in: ['IN_TRANSIT', 'OUT_FOR_DELIVERY', 'ASSIGNED'] } });
      zones = await ZoneModel.find({ status: 'ACTIVE' });
    } else {
      agents = memoryStore.agents;
      activeOrders = memoryStore.orders.filter((o) =>
        ['IN_TRANSIT', 'OUT_FOR_DELIVERY', 'ASSIGNED'].includes(o.status)
      );
      zones = memoryStore.zones.filter((z) => z.status === 'ACTIVE');
    }

    return res.json({
      success: true,
      timestamp: new Date().toISOString(),
      fleetOnlineCount: agents.filter((a) => a.status === 'ONLINE' || a.status === 'BUSY').length,
      activeDeliveriesCount: activeOrders.length,
      agents,
      activeOrders,
      zones,
      telemetryRateHz: 10,
      database: dbStatus,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/telemetry/broadcast
telemetryRouter.post('/broadcast', async (req: Request, res: Response) => {
  try {
    const { title, message, priority, targetZoneId } = req.body;
    return res.json({
      success: true,
      broadcastId: `bc-${Date.now()}`,
      sentAt: new Date().toISOString(),
      recipientsCount: 8,
      message: `Operational notice sent to all active fleet units in ${targetZoneId || 'All Zones'}.`,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});
