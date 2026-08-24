import { Router, Request, Response } from 'express';
import { AgentModel, OrderModel } from '../models/index.js';
import { memoryStore, getDatabaseStatus } from '../db/connection.js';

export const agentsRouter = Router();

// GET /api/agents
agentsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { zoneId, status } = req.query;
    const dbStatus = getDatabaseStatus();

    let agents: any[] = [];
    if (dbStatus.isConnected) {
      const q: any = {};
      if (zoneId) q.zoneId = zoneId;
      if (status) q.status = status;
      agents = await AgentModel.find(q);
    } else {
      agents = [...memoryStore.agents];
      if (zoneId) agents = agents.filter((a) => a.zoneId === zoneId);
      if (status) agents = agents.filter((a) => a.status === status);
    }

    return res.json({ success: true, count: agents.length, data: agents });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/agents/:id
agentsRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const dbStatus = getDatabaseStatus();

    let agent: any = null;
    if (dbStatus.isConnected) {
      agent = await AgentModel.findOne({ id });
    } else {
      agent = memoryStore.agents.find((a) => a.id === id);
    }

    if (!agent) return res.status(404).json({ error: 'Agent not found' });
    return res.json({ success: true, data: agent });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/agents/:id/status
agentsRouter.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, isAvailable } = req.body;
    const dbStatus = getDatabaseStatus();

    let agent: any = null;
    if (dbStatus.isConnected) {
      agent = await AgentModel.findOneAndUpdate(
        { id },
        {
          $set: {
            ...(status ? { status } : {}),
            ...(typeof isAvailable === 'boolean' ? { isAvailable } : {}),
          },
        },
        { new: true }
      );
    } else {
      const idx = memoryStore.agents.findIndex((a) => a.id === id);
      if (idx >= 0) {
        if (status) memoryStore.agents[idx].status = status;
        if (typeof isAvailable === 'boolean') memoryStore.agents[idx].isAvailable = isAvailable;
        agent = memoryStore.agents[idx];
      }
    }

    return res.json({ success: true, data: agent });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/agents/auto-dispatch
agentsRouter.post('/auto-dispatch', async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;
    const dbStatus = getDatabaseStatus();

    let order: any = null;
    let agents: any[] = [];

    if (dbStatus.isConnected) {
      order = await OrderModel.findOne({ $or: [{ id: orderId }, { orderNumber: orderId }] });
      agents = await AgentModel.find({ status: { $in: ['ONLINE', 'BUSY'] } });
    } else {
      order = memoryStore.orders.find((o) => o.id === orderId || o.orderNumber === orderId);
      agents = memoryStore.agents.filter((a) => a.status === 'ONLINE' || a.status === 'BUSY');
    }

    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (agents.length === 0) return res.status(400).json({ error: 'No active delivery agents available' });

    // Pick closest agent or least busy agent in same zone
    const sameZoneAgent = agents.find((a) => a.zoneId === order.pickupZoneId && a.status === 'ONLINE');
    const selectedAgent = sameZoneAgent || agents[0];

    const timestamp = new Date().toISOString();
    const assignmentEvent = {
      id: `evt-${Date.now()}`,
      status: 'ASSIGNED',
      title: 'Auto-Dispatched to Field Executive',
      description: `Assigned to ${selectedAgent.name} (${selectedAgent.vehicleNumber}) via spatial proximity engine.`,
      timestamp,
      actor: 'Auto Dispatch Engine',
      actorRole: 'SYSTEM',
      location: selectedAgent.currentLocationName,
    };

    if (dbStatus.isConnected) {
      order = await OrderModel.findOneAndUpdate(
        { id: order.id },
        {
          $set: {
            status: 'ASSIGNED',
            assignedAgentId: selectedAgent.id,
            assignedAgentName: selectedAgent.name,
            assignedAgentPhone: selectedAgent.phone,
            assignedAgentRating: selectedAgent.rating,
            updatedAt: timestamp,
          },
          $push: { timeline: assignmentEvent },
        },
        { new: true }
      );
    } else {
      order.status = 'ASSIGNED';
      order.assignedAgentId = selectedAgent.id;
      order.assignedAgentName = selectedAgent.name;
      order.assignedAgentPhone = selectedAgent.phone;
      order.assignedAgentRating = selectedAgent.rating;
      order.timeline.push(assignmentEvent);
    }

    return res.json({
      success: true,
      message: `Assigned to ${selectedAgent.name}`,
      data: { order, agent: selectedAgent },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});
