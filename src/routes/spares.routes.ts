import { Router, Request, Response } from 'express';
import { addSparePart, deleteSparePart, readSpareParts, updateSparePart } from '../spares/spareParts.store';

const router = Router();

/**
 * GET /api/spares
 * Query params:
 *   - vehicleType: 'car' | 'bike' | 'all'
 *   - vehicle: optional specific vehicle model/name (e.g. 'Creta', 'Activa 6G')
 *   - category: optional categoryId filter
 *   - q: optional search query
 */
router.get('/', (req: Request, res: Response) => {
  const rawType = typeof req.query.vehicleType === 'string' ? req.query.vehicleType.toLowerCase().trim() : '';
  const vehicle = typeof req.query.vehicle === 'string' ? req.query.vehicle.toLowerCase().trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.toLowerCase().trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.toLowerCase().trim() : '';

  let normalizedType: 'car' | 'bike' | null = null;
  if (rawType.includes('bike') || rawType.includes('scooter') || rawType.includes('2w')) {
    normalizedType = 'bike';
  } else if (rawType.includes('car') || rawType.includes('suv') || rawType.includes('4w')) {
    normalizedType = 'car';
  }

  const allItems = readSpareParts();
  const items = allItems.filter((item) => {
    if (normalizedType && item.vehicleType !== normalizedType) return false;
    if (vehicle) {
      const matchesVehicle = item.compatible.some((c) => c.toLowerCase().includes(vehicle) || vehicle.includes(c.toLowerCase()));
      if (!matchesVehicle) return false;
    }
    if (category && category !== 'all' && item.categoryId.toLowerCase() !== category) return false;
    if (q) {
      const hay = `${item.name} ${item.brand} ${item.systemCategory} ${item.subSystem} ${item.desc} ${item.compatible.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  res.json({
    success: true,
    vehicleType: normalizedType || 'all',
    count: items.length,
    items,
    guides: []
  });
});

/**
 * POST /api/spares
 * Add a new spare part from the Business website.
 */
router.post('/', (req: Request, res: Response) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const brand = typeof body.brand === 'string' ? body.brand.trim() : 'OEM Genuine';
  const rawType = typeof body.vehicleType === 'string' ? body.vehicleType.toLowerCase().trim() : 'car';
  const vehicleType: 'car' | 'bike' =
    rawType.includes('bike') || rawType.includes('scooter') || rawType.includes('2w') ? 'bike' : 'car';

  const compatible: string[] = Array.isArray(body.compatible)
    ? body.compatible.map((v: unknown) => String(v).trim()).filter(Boolean)
    : typeof body.compatible === 'string'
      ? body.compatible.split(',').map((v: string) => v.trim()).filter(Boolean)
      : [];

  const price = Number(body.price);
  if (!name || !Number.isFinite(price) || price <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Valid spare part name and positive price are required.'
    });
  }

  const originalPrice = Number(body.originalPrice);
  const created = addSparePart({
    name,
    brand,
    vehicleType,
    compatible: compatible.length > 0 ? compatible : [vehicleType === 'bike' ? 'All Bikes & Scooters' : 'All Cars & SUVs'],
    categoryId: typeof body.categoryId === 'string' && body.categoryId.trim() ? body.categoryId.trim() : 'all',
    systemCategory: typeof body.systemCategory === 'string' ? body.systemCategory.trim() : 'Genuine Spares',
    subSystem: typeof body.subSystem === 'string' ? body.subSystem.trim() : 'OEM Replacement',
    price,
    originalPrice: Number.isFinite(originalPrice) && originalPrice > price ? originalPrice : undefined,
    desc: typeof body.desc === 'string' ? body.desc.trim() : '',
    image: typeof body.image === 'string' ? body.image.trim() : undefined,
    merchantName: typeof body.merchantName === 'string' ? body.merchantName.trim() : 'Business Partner',
    dispatchType: typeof body.dispatchType === 'string' ? body.dispatchType.trim() : 'Self-Ship'
  });

  return res.status(201).json({
    success: true,
    item: created
  });
});

/**
 * PUT /api/spares/:id
 */
router.put('/:id', (req: Request, res: Response) => {
  const idParam = req.params.id;
  const id = Array.isArray(idParam) ? idParam[0] : idParam;
  const body = req.body || {};
  const rawType = typeof body.vehicleType === 'string' ? body.vehicleType.toLowerCase().trim() : '';
  const updates: Record<string, unknown> = {};
  if (typeof body.name === 'string' && body.name.trim()) updates.name = body.name.trim();
  if (typeof body.brand === 'string' && body.brand.trim()) updates.brand = body.brand.trim();
  if (rawType) updates.vehicleType = rawType.includes('bike') || rawType.includes('scooter') ? 'bike' : 'car';
  if (Array.isArray(body.compatible)) updates.compatible = body.compatible.map((v: unknown) => String(v).trim()).filter(Boolean);
  if (typeof body.systemCategory === 'string') updates.systemCategory = body.systemCategory.trim();
  if (typeof body.subSystem === 'string') updates.subSystem = body.subSystem.trim();
  if (Number.isFinite(Number(body.price)) && Number(body.price) > 0) updates.price = Number(body.price);
  if (typeof body.desc === 'string') updates.desc = body.desc.trim();
  if (typeof body.image === 'string') updates.image = body.image.trim();

  const updated = updateSparePart(id, updates);
  if (!updated) {
    return res.status(404).json({ success: false, message: 'Spare part not found' });
  }
  return res.json({ success: true, item: updated });
});

/**
 * DELETE /api/spares/:id
 */
router.delete('/:id', (req: Request, res: Response) => {
  const idParam = req.params.id;
  const id = Array.isArray(idParam) ? idParam[0] : idParam;
  const deleted = deleteSparePart(id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Spare part not found' });
  }
  return res.json({ success: true });
});

export default router;
