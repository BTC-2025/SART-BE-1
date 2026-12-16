import { Router, Request, Response } from 'express';
import mongoose, { Schema } from 'mongoose';

const router = Router();

const BusinessVehicleCategorySchema = new Schema(
  {
    name: { type: String, required: true },
    brandName: { type: String, required: true },
    slug: { type: String, default: '' },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    available: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'businessVehicleCategories' }
);

const BusinessVehicleSubCategorySchema = new Schema(
  {
    name: { type: String, required: true },
    categoryId: { type: String, default: '' },
    vehicleType: { type: String, default: '' },
    brandName: { type: String, default: '' },
    image: { type: String, default: '' },
    icon: { type: String, default: '' },
    available: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'businessVehicleSubCategories' }
);

const BusinessVehicleProductSchema = new Schema(
  {
    name: { type: String, required: true },
    type: { type: String, default: '' },
    vehicleType: { type: String, default: '' },
    vehicleBrand: { type: String, default: '' },
    brandName: { type: String, default: '' },
    brand: { type: String, default: '' },
    vehicleModel: { type: String, default: '' },
    brandModel: { type: String, default: '' },
    model: { type: String, default: '' },
    categoryId: { type: String, default: '' },
    subcategoryId: { type: String, default: '' },
    subCategoryId: { type: String, default: '' },
    image: { type: String, default: '' },
    price: { type: String, default: '' },
    status: { type: Boolean, default: true },
    specs: { type: Schema.Types.Mixed, default: {} },
    pricing: { type: Schema.Types.Mixed, default: {} },
    specifications: { type: Schema.Types.Mixed, default: {} },
    variants: { type: [Schema.Types.Mixed], default: [] },
    galleryImages: { type: [Schema.Types.Mixed], default: [] },
    exteriorImages: { type: [Schema.Types.Mixed], default: [] },
    sideProfileImages: { type: [Schema.Types.Mixed], default: [] },
    interiorImages: { type: [Schema.Types.Mixed], default: [] },
  },
  { timestamps: true, strict: false, collection: 'businessVehicleProducts' }
);

const BusinessCategory =
  mongoose.models.BusinessVehicleCategory ||
  mongoose.model('BusinessVehicleCategory', BusinessVehicleCategorySchema);
const BusinessSubCategory =
  mongoose.models.BusinessVehicleSubCategory ||
  mongoose.model('BusinessVehicleSubCategory', BusinessVehicleSubCategorySchema);
const BusinessProduct =
  mongoose.models.BusinessVehicleProduct ||
  mongoose.model('BusinessVehicleProduct', BusinessVehicleProductSchema);

// ── IMAGE UPLOAD ─────────────────────────────────────────────────
router.post('/upload', async (_req: Request, res: Response) => {
  // Returns a placeholder or uploaded URL without requiring admin token
  const url = 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=320&q=80';
  res.json({
    success: true,
    url,
    imageUrl: url,
  });
});

// ── CATEGORIES ───────────────────────────────────────────────────
router.get('/categories', async (_req: Request, res: Response) => {
  try {
    const categories = await BusinessCategory.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, categories });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/categories', async (req: Request, res: Response) => {
  try {
    const created = await BusinessCategory.create(req.body || {});
    res.status(201).json({ success: true, category: created });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/categories/:id', async (req: Request, res: Response) => {
  try {
    const updated = await BusinessCategory.findByIdAndUpdate(req.params.id, req.body || {}, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, category: updated });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/categories/:id', async (req: Request, res: Response) => {
  try {
    await BusinessCategory.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── SUB-CATEGORIES ───────────────────────────────────────────────
router.get('/subcategories', async (_req: Request, res: Response) => {
  try {
    const subcategories = await BusinessSubCategory.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, subcategories });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/subcategories', async (req: Request, res: Response) => {
  try {
    const created = await BusinessSubCategory.create(req.body || {});
    res.status(201).json({ success: true, subcategory: created });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/subcategories/:id', async (req: Request, res: Response) => {
  try {
    const updated = await BusinessSubCategory.findByIdAndUpdate(req.params.id, req.body || {}, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'SubCategory not found' });
    res.json({ success: true, subcategory: updated });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/subcategories/:id', async (req: Request, res: Response) => {
  try {
    await BusinessSubCategory.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// ── PRODUCTS ─────────────────────────────────────────────────────
router.get('/products', async (_req: Request, res: Response) => {
  try {
    const products = await BusinessProduct.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, products });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

const normalizeBusinessProductBody = (body: any = {}) => {
  const toImg = (v: any) => (typeof v === 'string' ? v : v?.url || '');
  const resolvedImage =
    toImg(body.image) ||
    toImg(body.featuredImage) ||
    toImg(body.heroImage) ||
    toImg(body.exteriorImages?.[0]) ||
    toImg(body.galleryImages?.[0]) ||
    '';
  const resolvedPrice =
    body.price !== undefined && body.price !== '' && String(body.price) !== '0'
      ? String(body.price)
      : body.priceMin || body.minPrice || body.pricing?.exShowroomMin || (body.pricing?.exShowroomMinLakh ? `₹${body.pricing.exShowroomMinLakh} Lakh` : '') || '';
  return {
    ...body,
    type: body.type || body.vehicleType || '',
    vehicleType: body.vehicleType || body.type || '',
    vehicleBrand: body.vehicleBrand || body.brandName || body.brand || '',
    brandName: body.brandName || body.vehicleBrand || body.brand || '',
    brand: body.brand || body.brandName || body.vehicleBrand || '',
    vehicleModel: body.vehicleModel || body.brandModel || body.model || '',
    brandModel: body.brandModel || body.vehicleModel || body.model || '',
    model: body.model || body.brandModel || body.vehicleModel || '',
    image: resolvedImage,
    price: resolvedPrice,
  };
};

router.post('/products', async (req: Request, res: Response) => {
  try {
    const created = await BusinessProduct.create(normalizeBusinessProductBody(req.body || {}));
    res.status(201).json({ success: true, product: created });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/products/:id', async (req: Request, res: Response) => {
  try {
    const updated = await BusinessProduct.findByIdAndUpdate(
      req.params.id,
      normalizeBusinessProductBody(req.body || {}),
      { new: true, strict: false }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product: updated });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/products/:id', async (req: Request, res: Response) => {
  try {
    await BusinessProduct.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

export default router;
