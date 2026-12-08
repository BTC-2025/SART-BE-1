import { Router, Request, Response, NextFunction } from 'express';
import {
  findVendorByToken,
  generateAuthToken,
  generateSixDigitOtp,
  MechanicServiceItem,
  MechanicVendor,
  readMechanicServices,
  readMechanicVendors,
  writeMechanicServices,
  writeMechanicVendors
} from './mechanic.store';

const router = Router();

interface AuthedRequest extends Request {
  mechanicVendor?: MechanicVendor;
}

function requireMechanicAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const vendor = findVendorByToken(token);
  if (!vendor) {
    return res.status(401).json({ success: false, message: 'Unauthorized: valid mechanic token required.' });
  }
  req.mechanicVendor = vendor;
  return next();
}

/**
 * POST /api/mechanics/register
 * Registers a new mechanic/service shop and issues a 6-digit OTP.
 */
router.post('/register', (req: Request, res: Response) => {
  const body = req.body || {};
  const shopName = String(body.shopName || '').trim();
  const ownerName = String(body.ownerName || shopName).trim();
  const location = String(body.location || '').trim();
  const mobile = String(body.mobile || '').trim();
  const alternateMobile = String(body.alternateMobile || '').trim();
  const establishedYear = String(body.establishedYear || '').trim();
  const noGst = Boolean(body.noGst);
  const gstNumber = noGst ? '' : String(body.gstNumber || '').trim();

  if (!shopName || !location || !mobile || !establishedYear) {
    return res.status(400).json({
      success: false,
      message: 'Shop Name, Location, Mobile Number, and Established Year are required.'
    });
  }
  if (!noGst && !gstNumber) {
    return res.status(400).json({
      success: false,
      message: 'GST Number is required unless No GST is selected.'
    });
  }

  const vendors = readMechanicVendors();
  const otp = generateSixDigitOtp();
  const otpExpiresAt = Date.now() + 10 * 60 * 1000;
  const existingIdx = vendors.findIndex((v) => v.mobile === mobile);

  let vendor: MechanicVendor;
  if (existingIdx >= 0) {
    vendor = {
      ...vendors[existingIdx],
      shopName,
      ownerName,
      location,
      alternateMobile,
      establishedYear,
      gstNumber,
      noGst,
      otp,
      otpExpiresAt
    };
    vendors[existingIdx] = vendor;
  } else {
    vendor = {
      id: `mech-vendor-${Date.now()}`,
      shopName,
      ownerName,
      location,
      mobile,
      alternateMobile,
      establishedYear,
      gstNumber,
      noGst,
      otp,
      otpExpiresAt,
      verified: false,
      createdAt: new Date().toISOString()
    };
    vendors.unshift(vendor);
  }

  writeMechanicVendors(vendors);
  return res.status(201).json({
    success: true,
    message: '6-digit OTP generated for mobile verification.',
    mobile: vendor.mobile,
    otp
  });
});

/**
 * POST /api/mechanics/send-otp
 * Login with name + mobile number; sends 6-digit OTP if registered.
 */
router.post('/send-otp', (req: Request, res: Response) => {
  const ownerName = String(req.body?.ownerName || '').trim();
  const mobile = String(req.body?.mobile || '').trim();
  if (!ownerName || !mobile) {
    return res.status(400).json({ success: false, message: 'Name and Mobile Number are required.' });
  }

  const vendors = readMechanicVendors();
  const idx = vendors.findIndex((v) => v.mobile === mobile);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Mobile number is not registered. Please register first.' });
  }

  const otp = generateSixDigitOtp();
  vendors[idx] = {
    ...vendors[idx],
    ownerName,
    otp,
    otpExpiresAt: Date.now() + 10 * 60 * 1000
  };
  writeMechanicVendors(vendors);

  return res.json({
    success: true,
    message: '6-digit OTP sent.',
    mobile,
    otp
  });
});

/**
 * POST /api/mechanics/verify-otp
 * Verifies 6-digit OTP and returns auth token.
 */
router.post('/verify-otp', (req: Request, res: Response) => {
  const mobile = String(req.body?.mobile || '').trim();
  const otp = String(req.body?.otp || '').trim();
  if (!mobile || !otp) {
    return res.status(400).json({ success: false, message: 'Mobile Number and 6-digit OTP are required.' });
  }

  const vendors = readMechanicVendors();
  const idx = vendors.findIndex((v) => v.mobile === mobile);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Vendor not found.' });
  }

  const vendor = vendors[idx];
  if (!vendor.otp || vendor.otp !== otp || (vendor.otpExpiresAt && Date.now() > vendor.otpExpiresAt)) {
    return res.status(401).json({ success: false, message: 'Invalid or expired 6-digit OTP.' });
  }

  const token = generateAuthToken();
  vendors[idx] = {
    ...vendor,
    verified: true,
    token,
    otp: undefined,
    otpExpiresAt: undefined
  };
  writeMechanicVendors(vendors);

  return res.json({
    success: true,
    token,
    vendor: {
      id: vendors[idx].id,
      shopName: vendors[idx].shopName,
      ownerName: vendors[idx].ownerName,
      mobile: vendors[idx].mobile,
      location: vendors[idx].location
    }
  });
});

/**
 * GET /api/mechanics/services
 */
router.get('/services', (_req: Request, res: Response) => {
  const items = readMechanicServices();
  res.json({ success: true, count: items.length, items });
});

/**
 * POST /api/mechanics/services (Protected)
 */
router.post('/services', requireMechanicAuth, (req: AuthedRequest, res: Response) => {
  const body = req.body || {};
  const serviceName = String(body.serviceName || '').trim();
  const price = Number(body.price);
  if (!serviceName || !Number.isFinite(price) || price <= 0) {
    return res.status(400).json({ success: false, message: 'Valid serviceName and positive price are required.' });
  }

  const services = readMechanicServices();
  const created: MechanicServiceItem = {
    id: `mech-svc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    vendorId: req.mechanicVendor!.id,
    shopName: req.mechanicVendor!.shopName,
    serviceName,
    vehicleType: String(body.vehicleType || 'Car / SUV').trim(),
    price,
    duration: String(body.duration || '1-2 Hours').trim(),
    description: String(body.description || '').trim(),
    createdAt: new Date().toISOString()
  };
  services.unshift(created);
  writeMechanicServices(services);
  return res.status(201).json({ success: true, item: created });
});

/**
 * PUT /api/mechanics/services/:id (Protected)
 */
router.put('/services/:id', requireMechanicAuth, (req: AuthedRequest, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const services = readMechanicServices();
  const idx = services.findIndex((s) => s.id === id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Service not found.' });
  if (services[idx].vendorId !== req.mechanicVendor!.id) {
    return res.status(403).json({ success: false, message: 'Forbidden: you do not own this service.' });
  }

  const body = req.body || {};
  services[idx] = {
    ...services[idx],
    serviceName: typeof body.serviceName === 'string' && body.serviceName.trim() ? body.serviceName.trim() : services[idx].serviceName,
    vehicleType: typeof body.vehicleType === 'string' && body.vehicleType.trim() ? body.vehicleType.trim() : services[idx].vehicleType,
    price: Number.isFinite(Number(body.price)) && Number(body.price) > 0 ? Number(body.price) : services[idx].price,
    duration: typeof body.duration === 'string' ? body.duration.trim() : services[idx].duration,
    description: typeof body.description === 'string' ? body.description.trim() : services[idx].description
  };
  writeMechanicServices(services);
  return res.json({ success: true, item: services[idx] });
});

/**
 * DELETE /api/mechanics/services/:id (Protected)
 */
router.delete('/services/:id', requireMechanicAuth, (req: AuthedRequest, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const services = readMechanicServices();
  const target = services.find((s) => s.id === id);
  if (!target) return res.status(404).json({ success: false, message: 'Service not found.' });
  if (target.vendorId !== req.mechanicVendor!.id) {
    return res.status(403).json({ success: false, message: 'Forbidden: you do not own this service.' });
  }

  writeMechanicServices(services.filter((s) => s.id !== id));
  return res.json({ success: true });
});

export default router;
