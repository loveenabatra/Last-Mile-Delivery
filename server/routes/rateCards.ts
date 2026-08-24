import { Router, Request, Response } from 'express';
import { RateCardModel } from '../models/index.js';
import { memoryStore, getDatabaseStatus } from '../db/connection.js';

export const rateCardsRouter = Router();

// GET /api/rate-cards
rateCardsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const dbStatus = getDatabaseStatus();
    let cards: any[] = [];
    if (dbStatus.isConnected) {
      cards = await RateCardModel.find();
    } else {
      cards = memoryStore.rateCards;
    }
    return res.json({ success: true, data: cards });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/rate-cards/calculate
rateCardsRouter.post('/calculate', async (req: Request, res: Response) => {
  try {
    const { lengthCm = 20, breadthCm = 15, heightCm = 10, actualWeightKg = 1, pickupZoneId, dropZoneId, paymentType = 'PREPAID', orderType = 'B2C' } = req.body;
    
    const volumetricWeightKg = Number(((Number(lengthCm) * Number(breadthCm) * Number(heightCm)) / 5000).toFixed(2));
    const chargeableWeightKg = Math.max(Number(actualWeightKg), volumetricWeightKg);
    const isIntraZone = pickupZoneId && dropZoneId ? pickupZoneId === dropZoneId : true;

    const baseCharge = isIntraZone ? (orderType === 'B2B' ? 120 : 50) : (orderType === 'B2B' ? 180 : 80);
    const weightRatePerKg = isIntraZone ? 20 : 35;
    const weightSlabCharge = Math.ceil(chargeableWeightKg) * weightRatePerKg;
    const codSurcharge = paymentType === 'COD' ? 30 : 0;
    const subtotal = baseCharge + weightSlabCharge + codSurcharge;
    const tax = Math.round(subtotal * 0.18);
    const totalAmount = subtotal + tax;

    return res.json({
      success: true,
      pricing: {
        baseCharge,
        weightSlabCharge,
        zoneType: isIntraZone ? 'INTRA_ZONE' : 'INTER_ZONE',
        codSurcharge,
        subtotal,
        tax,
        totalAmount,
        volumetricWeightKg,
        chargeableWeightKg,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});
