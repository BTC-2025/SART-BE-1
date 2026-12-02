import { Router, Request, Response } from 'express';
import {
  ALL_BACKEND_VEHICLES,
  BACKEND_BY_CATEGORY,
  BackendVehicleCategory,
  BackendVehicleItem,
  BRAND_MAPS_BY_CATEGORY,
  BrandCatalogEntry
} from '../data/vehicleCatalog.data';

const router = Router();

const VALID_CATEGORIES: BackendVehicleCategory[] = [
  'Car',
  'Bike',
  'Van',
  'Bus',
  'Truck',
  'Tractor',
  'Auto'
];

function normalizeCategory(raw: string): string {
  const s = (raw || '').trim().toLowerCase();
  if (!s || s === 'all' || s === 'allvehicles') return 'All';
  if (s.includes('car')) return 'Car';
  if (s.includes('bike') || s.includes('scooter')) return 'Bike';
  if (s.includes('van')) return 'Van';
  if (s.includes('bus')) return 'Bus';
  if (s.includes('truck') || s.includes('lorry') || s.includes('lorries')) return 'Truck';
  if (s.includes('tractor') || s.includes('agri')) return 'Tractor';
  if (s.includes('auto') || s.includes('wheeler') || s.includes('3-wheeler')) return 'Auto';
  if (s.includes('electric') || s === 'ev') return 'Electric';
  return 'All';
}

function getPoolForCategory(category: string): BackendVehicleItem[] {
  const norm = normalizeCategory(category);
  if (norm === 'Electric') {
    return ALL_BACKEND_VEHICLES.filter((v) => v.fuel === 'Electric');
  }
  if (norm === 'All') {
    return ALL_BACKEND_VEHICLES;
  }
  if (VALID_CATEGORIES.includes(norm as BackendVehicleCategory)) {
    return BACKEND_BY_CATEGORY[norm as BackendVehicleCategory];
  }
  return ALL_BACKEND_VEHICLES;
}

// GET /api/vehicles/categories — summary counts across every vehicle category
router.get('/categories', (_req: Request, res: Response) => {
  const counts: Record<string, number> = {
    All: ALL_BACKEND_VEHICLES.length,
    Electric: ALL_BACKEND_VEHICLES.filter((v) => v.fuel === 'Electric').length
  };
  VALID_CATEGORIES.forEach((cat) => {
    counts[cat] = BACKEND_BY_CATEGORY[cat].length;
  });

  res.json({
    success: true,
    source: 'SART-BE-1-main',
    totalVehicles: ALL_BACKEND_VEHICLES.length,
    categories: counts
  });
});

// GET /api/vehicles/brands — all brands + models + logos + counts for a category
router.get('/brands', (req: Request, res: Response) => {
  const category = normalizeCategory(String(req.query.category || 'All'));
  const pool = getPoolForCategory(category);

  let brandMap: Record<string, BrandCatalogEntry> = {};
  if (category === 'All' || category === 'Electric') {
    VALID_CATEGORIES.forEach((cat) => {
      Object.entries(BRAND_MAPS_BY_CATEGORY[cat]).forEach(([k, info]) => {
        if (category === 'Electric') {
          const evCount = pool.filter((v) => v.brand.toLowerCase() === k.toLowerCase()).length;
          if (evCount === 0) return;
        }
        if (!brandMap[k]) {
          brandMap[k] = { ...info, models: [...info.models] };
        } else {
          brandMap[k] = {
            ...brandMap[k],
            models: Array.from(new Set([...brandMap[k].models, ...info.models]))
          };
        }
      });
    });
  } else {
    brandMap = BRAND_MAPS_BY_CATEGORY[category as BackendVehicleCategory] || {};
  }

  const brands = Object.entries(brandMap).map(([name, info]) => ({
    name,
    category: info.category,
    logo: info.logo,
    models: info.models,
    count: pool.filter((v) => v.brand.toLowerCase() === name.toLowerCase()).length
  }));

  res.json({
    success: true,
    source: 'SART-BE-1-main',
    category,
    totalBrands: brands.length,
    brands
  });
});

// GET /api/vehicles — full vehicle listings backed by SART-BE-1-main
router.get('/', (req: Request, res: Response) => {
  try {
    const category = normalizeCategory(String(req.query.category || 'All'));
    const brand = String(req.query.brand || '').trim().toLowerCase();
    const model = String(req.query.model || '').trim().toLowerCase();
    const search = String(req.query.search || '').trim().toLowerCase();
    const fuel = String(req.query.fuel || '').trim().toLowerCase();
    const city = String(req.query.city || '').trim().toLowerCase();
    const sort = String(req.query.sort || 'relevance');
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const limit = Math.min(1000, Math.max(1, parseInt(String(req.query.limit || '1000'), 10) || 1000));

    let list = getPoolForCategory(category);

    if (brand) {
      list = list.filter((v) => v.brand.toLowerCase().includes(brand));
    }
    if (model) {
      list = list.filter(
        (v) =>
          v.model.toLowerCase().includes(model) ||
          v.name.toLowerCase().includes(model)
      );
    }
    if (fuel) {
      const fuels = fuel.split(',').map((f) => f.trim());
      list = list.filter((v) => fuels.includes(v.fuel.toLowerCase()));
    }
    if (city) {
      const normCity = city.replace('delhi ncr', 'delhi');
      list = list.filter((v) => v.location.toLowerCase().includes(normCity));
    }
    if (search) {
      list = list.filter((v) =>
        `${v.name} ${v.brand} ${v.model} ${v.variant} ${v.location} ${v.fuel} ${v.vehicleCategory}`
          .toLowerCase()
          .includes(search)
      );
    }

    if (sort === 'price_asc') {
      list = [...list].sort((a, b) => a.rawPrice - b.rawPrice);
    } else if (sort === 'price_desc') {
      list = [...list].sort((a, b) => b.rawPrice - a.rawPrice);
    } else if (sort === 'year_desc') {
      list = [...list].sort((a, b) => b.year - a.year);
    } else if (sort === 'km_asc') {
      list = [...list].sort((a, b) => a.kms - b.kms);
    }

    const total = list.length;
    const startIdx = (page - 1) * limit;
    const paginated = list.slice(startIdx, startIdx + limit);

    const brandCounts = new Map<string, number>();
    list.forEach((v) => {
      brandCounts.set(v.brand, (brandCounts.get(v.brand) || 0) + 1);
    });

    res.json({
      success: true,
      source: 'SART-BE-1-main',
      category,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      totalBrands: brandCounts.size,
      items: paginated
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      message: err?.message || 'Failed to load vehicle catalog'
    });
  }
});

export default router;
