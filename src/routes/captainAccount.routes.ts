import { Router, Request, Response } from 'express';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const bcrypt = require('bcrypt');
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma';
import { io } from '../server';
import { JWT_SECRET as CAPTAIN_JWT_SECRET, signCaptainToken } from '../middleware/auth';
import { ensureUnifiedOrderTable } from './unifiedOrders.routes';
import { emitOrderEvent, normalizeUnifiedOrderRow } from '../services/unifiedOrderHelper';
import { applyRidePassDiscount, recordRidePassAudit } from './ridePass.routes';

const prismaAny = prisma as any;
const PORTAL_JWT_SECRET = process.env.JWT_SECRET || 'sart_super_secret_jwt_key_2026';

let captainTableReady = false;

export async function ensureCaptainTable() {
  if (captainTableReady) return;
  try {
    await prismaAny.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS CaptainAccount (
        id TEXT PRIMARY KEY,
        role TEXT DEFAULT 'CAPTAIN',
        vehicleCategory TEXT NOT NULL,
        fullName TEXT NOT NULL,
        dateOfBirth TEXT NOT NULL,
        generatedEmail TEXT UNIQUE NOT NULL,
        mobileNumber TEXT NOT NULL,
        aadhaarNumber TEXT NOT NULL,
        vehicleNumber TEXT NOT NULL,
        rcNumber TEXT NOT NULL,
        licenseNumber TEXT NOT NULL,
        livePhotoUrl TEXT NOT NULL,
        passwordHash TEXT NOT NULL,
        verificationStatus TEXT DEFAULT 'PENDING',
        approvedBy TEXT,
        approvedAt TEXT,
        isOnline INTEGER DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
    captainTableReady = true;
  } catch (err) {
    console.error('[CaptainAccount] table init error:', err);
  }
}

function formatDobToDdMmYyyy(dob: string): string {
  const raw = String(dob || '').trim();
  // YYYY-MM-DD (HTML date input) -> DDMMYYYY
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return `${isoMatch[3]}${isoMatch[2]}${isoMatch[1]}`;
  }
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 8) return digits;
  return digits || '01011990';
}

export function buildGeneratedCaptainEmail(fullName: string, dateOfBirth: string): string {
  const cleanedName = String(fullName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const ddmmyyyy = formatDobToDdMmYyyy(dateOfBirth);
  return `${cleanedName || 'captain'}${ddmmyyyy}@bnxmail.com`;
}

function formatCaptainRecord(row: any) {
  return {
    id: row.id,
    _id: row.id,
    role: row.role || 'CAPTAIN',
    name: row.fullName,
    email: row.generatedEmail,
    phone: row.mobileNumber,
    serviceType: String(row.vehicleCategory || 'BIKE').toLowerCase(),
    captainProfile: {
      vehicleCategory: String(row.vehicleCategory || 'BIKE').toUpperCase(),
      fullName: row.fullName,
      dateOfBirth: row.dateOfBirth,
      generatedEmail: row.generatedEmail,
      mobileNumber: row.mobileNumber,
      aadhaarNumber: row.aadhaarNumber,
      vehicleNumber: row.vehicleNumber,
      rcNumber: row.rcNumber,
      licenseNumber: row.licenseNumber,
      livePhotoUrl: row.livePhotoUrl,
      verificationStatus: String(row.verificationStatus || 'PENDING').toUpperCase(),
      approvedBy: row.approvedBy || null,
      approvedAt: row.approvedAt || null,
      isOnline: Boolean(row.isOnline),
    },
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export const captainAuthRouter = Router();

// POST /api/captain/register
captainAuthRouter.post('/register', async (req: Request, res: Response) => {
  await ensureCaptainTable();
  try {
    const body = req.body || {};
    const vehicleCategory = String(body.vehicleCategory || body.serviceType || '').toUpperCase();
    const fullName = String(body.fullName || body.name || '').trim();
    const dateOfBirth = String(body.dateOfBirth || body.dob || '').trim();
    const mobileNumber = String(body.mobileNumber || body.phone || '').replace(/\D/g, '').slice(-10);
    const aadhaarNumber = String(body.aadhaarNumber || '').replace(/\D/g, '');
    const vehicleNumber = String(body.vehicleNumber || body.plateNumber || '').trim().toUpperCase();
    const rcNumber = String(body.rcNumber || '').trim().toUpperCase();
    const licenseNumber = String(body.licenseNumber || '').trim().toUpperCase();
    const livePhotoUrl = String(body.livePhotoUrl || body.avatarUrl || '').trim();
    const password = String(body.password || '');

    if (!['BIKE', 'AUTO', 'CAR'].includes(vehicleCategory)) {
      return res.status(400).json({ success: false, message: 'Vehicle category must be BIKE, AUTO, or CAR.' });
    }
    if (!fullName || !dateOfBirth || mobileNumber.length < 10 || !aadhaarNumber || !vehicleNumber || !rcNumber || !licenseNumber || !livePhotoUrl || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields including live camera photo and password are required.',
      });
    }

    const baseEmail = buildGeneratedCaptainEmail(fullName, dateOfBirth);
    let generatedEmail = baseEmail;
    const existingByEmail: any[] = await prismaAny
      .$queryRawUnsafe(`SELECT id FROM CaptainAccount WHERE LOWER(generatedEmail) = ? LIMIT 1;`, generatedEmail)
      .catch(() => []);
    if (existingByEmail.length > 0) {
      const prefix = baseEmail.split('@')[0];
      generatedEmail = `${prefix}${mobileNumber.slice(-3)}@bnxmail.com`;
    }

    const id = `cpt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const passwordHash = await bcrypt.hash(password, 10);

    await prismaAny.$executeRawUnsafe(
      `INSERT INTO CaptainAccount (
        id, role, vehicleCategory, fullName, dateOfBirth, generatedEmail,
        mobileNumber, aadhaarNumber, vehicleNumber, rcNumber, licenseNumber,
        livePhotoUrl, passwordHash, verificationStatus, isOnline
      ) VALUES (?, 'CAPTAIN', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 0);`,
      id,
      vehicleCategory,
      fullName,
      dateOfBirth,
      generatedEmail,
      mobileNumber,
      aadhaarNumber,
      vehicleNumber,
      rcNumber,
      licenseNumber,
      livePhotoUrl,
      passwordHash,
    );

    const rows: any[] = await prismaAny.$queryRawUnsafe(`SELECT * FROM CaptainAccount WHERE id = ? LIMIT 1;`, id);
    const formatted = formatCaptainRecord(rows[0]);

    try {
      io.to('admins_all').emit('captain:registered', formatted);
    } catch {
      /* ignore */
    }

    res.status(201).json({
      success: true,
      message: 'Captain registered successfully! Account is PENDING admin approval.',
      generatedEmail,
      captain: formatted,
    });
  } catch (err: any) {
    console.error('[captain/register] error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/captain/login
captainAuthRouter.post('/login', async (req: Request, res: Response) => {
  await ensureCaptainTable();
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const requestedCategory = String(req.body?.requestedCategory || req.body?.category || '').trim().toUpperCase();

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const rows: any[] = await prismaAny.$queryRawUnsafe(
      `SELECT * FROM CaptainAccount WHERE LOWER(generatedEmail) = ? LIMIT 1;`,
      email,
    );
    if (!rows || rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid captain email or password.' });
    }

    const row = rows[0];
    const valid = await bcrypt.compare(password, row.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid captain email or password.' });
    }

    const status = String(row.verificationStatus || 'PENDING').toUpperCase();
    if (status !== 'APPROVED') {
      return res.status(403).json({
        success: false,
        code: 'CAPTAIN_NOT_APPROVED',
        verificationStatus: status,
        message:
          status === 'PENDING'
            ? 'Your captain account is PENDING approval by Admin / Super Admin.'
            : `Your captain account is ${status} and cannot log in.`,
      });
    }

    const actualCategory = String(row.vehicleCategory || '').toUpperCase();
    if (requestedCategory && ['BIKE', 'AUTO', 'CAR'].includes(requestedCategory) && actualCategory !== requestedCategory) {
      return res.status(403).json({
        success: false,
        code: 'CATEGORY_MISMATCH',
        vehicleCategory: actualCategory,
        message: `Access denied: this account is registered for ${actualCategory}, not ${requestedCategory}.`,
      });
    }

    const token = signCaptainToken({
      id: row.id,
      role: 'CAPTAIN',
      phone: row.mobileNumber,
      name: row.fullName,
      email: row.generatedEmail,
      vehicleCategory: actualCategory,
      verificationStatus: status,
    });

    const formatted = formatCaptainRecord(row);
    res.json({
      success: true,
      message: 'Captain logged in successfully.',
      token,
      user: formatted,
      captain: {
        ...formatted,
        plateNumber: row.vehicleNumber,
        licenseNumber: row.licenseNumber,
        avatarUrl: row.livePhotoUrl,
      },
    });
  } catch (err: any) {
    console.error('[captain/login] error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Captain Management Router (mounted at /api/admin/captains)
export const adminCaptainsRouter = Router();

adminCaptainsRouter.get('/', async (_req: Request, res: Response) => {
  await ensureCaptainTable();
  try {
    const rows: any[] = await prismaAny.$queryRawUnsafe(
      `SELECT * FROM CaptainAccount ORDER BY createdAt DESC;`,
    );
    const captains = (rows || []).map(formatCaptainRecord);
    res.json({ success: true, captains, count: captains.length });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

adminCaptainsRouter.patch('/:id/status', async (req: Request, res: Response) => {
  await ensureCaptainTable();
  try {
    const id = String(req.params.id);
    const status = String(req.body?.status || '').toUpperCase();
    const approvedBy = String(req.body?.approvedBy || 'Admin');

    if (!['APPROVED', 'REJECTED', 'SUSPENDED', 'PENDING'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid verificationStatus.' });
    }

    const existing: any[] = await prismaAny.$queryRawUnsafe(
      `SELECT * FROM CaptainAccount WHERE id = ? LIMIT 1;`,
      id,
    );
    if (!existing || existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Captain not found.' });
    }

    const approvedAt = status === 'APPROVED' ? new Date().toISOString() : null;
    await prismaAny.$executeRawUnsafe(
      `UPDATE CaptainAccount SET verificationStatus = ?, approvedBy = ?, approvedAt = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?;`,
      status,
      approvedBy,
      approvedAt,
      id,
    );

    const updatedRows: any[] = await prismaAny.$queryRawUnsafe(
      `SELECT * FROM CaptainAccount WHERE id = ? LIMIT 1;`,
      id,
    );
    const formatted = formatCaptainRecord(updatedRows[0]);

    try {
      io.to('admins_all').emit('captain:updated', formatted);
    } catch {
      /* ignore */
    }

    res.json({ success: true, message: `Captain ${status}`, captain: formatted });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/captain/rides/available
captainAuthRouter.get('/rides/available', async (req: Request, res: Response) => {
  try {
    const vehicleFilter = String(req.query.vehicleType || req.query.category || '').toLowerCase();
    const dbBookings = await prisma.booking.findMany({
      where: {
        type: 'ride',
        status: { in: ['Active', 'searching'] },
      },
      include: { user: true },
      orderBy: { dateTime: 'desc' },
      take: 25,
    });

    const rides = dbBookings
      .map((b) => {
        let parsedExtra: any = {};
        try {
          if (b.extraData) parsedExtra = JSON.parse(b.extraData);
        } catch {
          /* ignore */
        }
        const vt = String(b.subType || parsedExtra.vehicleType || 'bike').toLowerCase();
        return {
          id: b.id,
          rideId: b.id,
          vehicleType: vt,
          category: vt.charAt(0).toUpperCase() + vt.slice(1),
          fare: b.cost || 0,
          finalFare: b.cost || 0,
          bonus: parsedExtra.bonus || 10,
          pickupDist: parsedExtra.pickupDist || '1.2 km',
          pickupTime: parsedExtra.pickupTime || '4 mins',
          pickupLoc: b.pickupLoc || 'Pickup',
          pickup: b.pickupLoc || 'Pickup',
          dropLoc: b.dropLoc || 'Drop',
          drop: b.dropLoc || 'Drop',
          customerName: parsedExtra.riderName || parsedExtra.customerName || b.user?.name || 'Customer',
          customerPhone: parsedExtra.riderPhone || parsedExtra.customerPhone || b.user?.phone || '+91 98840 12345',
          otp: parsedExtra.otp || '1234',
          status: b.status,
          isLiveDbBooking: true,
        };
      })
      .filter((r) => !vehicleFilter || vehicleFilter === 'all' || r.vehicleType === vehicleFilter);

    res.json({ success: true, rides });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/captain/rides/:rideId/accept (Atomic accept lock)
captainAuthRouter.patch('/rides/:rideId/accept', async (req: Request, res: Response) => {
  try {
    const rideId = String(req.params.rideId || '');
    const existing = await prisma.booking.findUnique({ where: { id: rideId } });
    if (!existing || !['Active', 'searching'].includes(existing.status)) {
      return res.status(409).json({ success: false, message: 'Ride already taken or cancelled' });
    }

    let existingExtra: any = {};
    try {
      if (existing.extraData) existingExtra = JSON.parse(existing.extraData);
    } catch {
      /* ignore */
    }

    const updated = await prisma.booking.update({
      where: { id: rideId },
      data: {
        status: 'Accepted',
        extraData: JSON.stringify({
          ...existingExtra,
          captainAccepted: true,
          captainId: req.body?.captainId || 'captain_1',
          captainName: req.body?.captainName || 'SART Captain',
          acceptedAt: new Date().toISOString(),
        }),
      },
    });

    const vt = String(existing.subType || existingExtra.vehicleType || 'bike').toLowerCase();
    try {
      io.to(`captains_${vt}`).emit('ride_taken', { rideId });
      io.emit('RIDE_CLAIMED', { rideId, bookingId: rideId });
      io.to(`booking_${rideId}`).emit('ride_accepted', { ride: updated });
    } catch {
      /* ignore */
    }

    res.json({ success: true, ride: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/rides/book (Strict USER-only ride booking targeting captains_approved_<vehicleCategory>)
export const rideBookHandler = async (req: Request, res: Response) => {
  await ensureUnifiedOrderTable();
  try {
    const authHeader = req.headers.authorization;
    let decodedUser: any = null;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      for (const secret of [PORTAL_JWT_SECRET, CAPTAIN_JWT_SECRET]) {
        try {
          decodedUser = jwt.verify(token, secret);
          if (decodedUser) break;
        } catch {
          /* ignore */
        }
      }
    }

    const resolvedRole = String(decodedUser?.role || req.body?.role || 'USER').toUpperCase();
    if (resolvedRole !== 'USER') {
      return res.status(403).json({
        success: false,
        message: 'Only registered USER accounts can book rides.',
      });
    }

    const body = req.body || {};
    const vehicleCategory = String(body.vehicleCategory || body.vehicleType || 'BIKE').toUpperCase();
    if (!['BIKE', 'AUTO', 'CAR'].includes(vehicleCategory)) {
      return res.status(400).json({ success: false, message: 'Invalid vehicleCategory (BIKE, AUTO, CAR).' });
    }

    const customerId = String(decodedUser?.id || decodedUser?._id || body.customerId || body.userId || '');
    if (!customerId) {
      return res.status(401).json({ success: false, message: 'Registered USER login required to book a ride.' });
    }

    const id = `rid_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const orderNumber = `RID-${String(Date.now()).slice(-6)}`;
    const pickupLocation = String(body.pickupLocation || body.pickupLoc || 'Pickup');
    const dropLocation = String(body.dropLocation || body.dropLoc || 'Destination');
    const baseFare = Number(body.totalAmount || body.fare || body.cost || 0);
    const passDiscount = await applyRidePassDiscount(customerId, vehicleCategory, baseFare);
    const totalAmount = passDiscount.finalFare;
    const serviceDetails = {
      vehicleCategory,
      pickupLocation,
      dropLocation,
      otp: body.otp || Math.floor(1000 + Math.random() * 9000).toString(),
      distanceKm: body.distanceKm || '',
    };

    await prismaAny.$executeRawUnsafe(
      `INSERT INTO UnifiedOrder (
        id, orderNumber, serviceType, customerId, customerName, customerPhone,
        businessId, businessName, summaryLine, totalAmount, paymentMethod, status, serviceDetails
      ) VALUES (?, ?, 'RIDE', ?, ?, ?, 'platform', ?, ?, ?, ?, 'CONFIRMED', ?)`,
      id,
      orderNumber,
      customerId,
      String(body.customerName || decodedUser?.name || 'Customer'),
      String(body.customerPhone || decodedUser?.phone || ''),
      `SART ${vehicleCategory} Fleet`,
      `${vehicleCategory} Ride (${pickupLocation} → ${dropLocation})`,
      totalAmount,
      String(body.paymentMethod || 'Online'),
      JSON.stringify(serviceDetails),
    );

    const rows: any[] = await prismaAny.$queryRawUnsafe(`SELECT * FROM UnifiedOrder WHERE id = ? LIMIT 1;`, id);
    const order = normalizeUnifiedOrderRow(rows[0]);

    if (passDiscount.passUsedId) {
      await recordRidePassAudit({
        rideBookingId: id,
        userId: customerId,
        vehicleType: vehicleCategory,
        passUsedId: passDiscount.passUsedId,
        discountPercentSnapshot: passDiscount.discountPercentSnapshot,
        originalFare: passDiscount.originalFare,
        discountApplied: passDiscount.discountApplied,
        finalFare: totalAmount,
      });
    }

    emitOrderEvent('order:created', order);
    try {
      io.to(`captains_approved_${vehicleCategory}`).emit('ride:new_request', order);
      io.to('admins_all').emit('ride:new_request', order);
    } catch {
      /* ignore */
    }

    res.status(201).json({ success: true, order, finalFare: totalAmount });
  } catch (err: any) {
    console.error('[rides/book] error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
