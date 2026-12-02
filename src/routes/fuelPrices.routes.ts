import { Router, Request, Response } from 'express';
import { getLiveFuelPricesPayload } from '../services/fuelPrice.service';

const router = Router();

/**
 * GET /api/fuel-prices
 * Query params:
 *   - state: Indian state or UT name (default: Tamil Nadu)
 *   - city: City / District name (default: Vellore or primary city of state)
 *   - fuel: 'Petrol' | 'Diesel' | 'CNG' (default: Petrol)
 *   - refresh: 'true' to bypass L1/Redis cache and pull live online rates
 *   - search: optional keyword to filter citiesInState / states
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const state = typeof req.query.state === 'string' ? req.query.state : undefined;
    const city = typeof req.query.city === 'string' ? req.query.city : undefined;
    const fuel = typeof req.query.fuel === 'string' ? req.query.fuel : 'Petrol';
    const refresh = req.query.refresh === 'true';
    const salt = typeof req.query.salt === 'string' ? req.query.salt : undefined;
    const latRaw = typeof req.query.lat === 'string' ? parseFloat(req.query.lat) : undefined;
    const lonRaw = typeof req.query.lon === 'string' ? parseFloat(req.query.lon) : undefined;

    const payload = await getLiveFuelPricesPayload({
      state,
      city,
      fuel,
      refresh,
      salt,
      lat: latRaw !== undefined && Number.isFinite(latRaw) ? latRaw : undefined,
      lon: lonRaw !== undefined && Number.isFinite(lonRaw) ? lonRaw : undefined
    });

    res.json(payload);
  } catch (err: any) {
    console.error('[GET /api/fuel-prices] Error:', err?.message || err);
    res.status(500).json({
      success: false,
      message: err?.message || 'Failed to fetch live fuel prices from backend'
    });
  }
});

export default router;
