import { Router, Request, Response } from 'express';
import { ZoneModel, AreaModel } from '../models/index.js';
import { memoryStore, getDatabaseStatus } from '../db/connection.js';

export const zonesRouter = Router();

// GET /api/zones
zonesRouter.get('/', async (req: Request, res: Response) => {
  try {
    const dbStatus = getDatabaseStatus();
    let zones: any[] = [];
    if (dbStatus.isConnected) {
      zones = await ZoneModel.find({ status: 'ACTIVE' });
    } else {
      zones = memoryStore.zones.filter((z) => z.status === 'ACTIVE');
    }
    return res.json({ success: true, count: zones.length, data: zones });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/zones/areas
zonesRouter.get('/areas', async (req: Request, res: Response) => {
  try {
    const { zoneId } = req.query;
    const dbStatus = getDatabaseStatus();
    let areas: any[] = [];
    if (dbStatus.isConnected) {
      const q: any = {};
      if (zoneId) q.zoneId = zoneId;
      areas = await AreaModel.find(q);
    } else {
      areas = zoneId ? memoryStore.areas.filter((a) => a.zoneId === zoneId) : memoryStore.areas;
    }
    return res.json({ success: true, count: areas.length, data: areas });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});
