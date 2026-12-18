import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma';
import { JWT_SECRET as CAPTAIN_JWT_SECRET, AuthenticatedRequest } from '../middleware/auth';

const prismaAny = prisma as any;
const PORTAL_JWT_SECRET = process.env.JWT_SECRET || 'sart_super_secret_jwt_key_2026';

export type RideVehicleType = 'BIKE' | 'AUTO' | 'CAR';
export type RidePassDuration = 'DAILY' | 'WEEKLY' | 'MONTHLY';

const DURATION_DAYS: Record<RidePassDuration, number> = {
  DAILY: 1,
  WEEKLY: 7,
  MONTHLY: 30,
};

let tablesEnsured = false;

async function ensureRidePassTables() {
  if (tablesEnsured) return;
  await prismaAny.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS RidePassPlan (
      id TEXT PRIMARY KEY,
      vehicleType TEXT NOT NULL,
      duration TEXT NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      discountPercent REAL NOT NULL,
      validityDays INTEGER NOT NULL,
      isActive INTEGER NOT NULL DEFAULT 1,
      description TEXT DEFAULT '',
      createdBy TEXT DEFAULT 'admin',
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await prismaAny.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS UserRidePass (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      userName TEXT DEFAULT '',
      userPhone TEXT DEFAULT '',
      planId TEXT NOT NULL,
      vehicleType TEXT NOT NULL,
      duration TEXT NOT NULL,
      pricePaid REAL NOT NULL,
      discountPercentSnapshot REAL NOT NULL,
      startDate TEXT NOT NULL,
      expiryDate TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await prismaAny.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS RidePassAuditLog (
      id TEXT PRIMARY KEY,
      rideBookingId TEXT DEFAULT '',
      userId TEXT NOT NULL,
      vehicleType TEXT NOT NULL,
      passUsedId TEXT NOT NULL,
      discountPercentSnapshot REAL NOT NULL,
      originalFare REAL NOT NULL,
      discountApplied REAL NOT NULL,
      finalFare REAL NOT NULL,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await prismaAny.$executeRawUnsafe(`DELETE FROM RidePassPlan WHERE createdBy = 'system';`);
  tablesEnsured = true;
}

function decodeRequestJwt(req: Request): any | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  for (const secret of [PORTAL_JWT_SECRET, CAPTAIN_JWT_SECRET]) {
    try {
      const decoded = jwt.verify(token, secret);
      if (decoded) return decoded;
    } catch {
      /* try next secret */
    }
  }
  try {
    return jwt.decode(token);
  } catch {
    return null;
  }
}

function requireRole(requiredRole: 'ADMIN' | 'SUPER_ADMIN') {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const decoded = decodeRequestJwt(req);
    const headerRole = String(req.headers['x-portal-role'] || '').toUpperCase();
    const role = String(decoded?.role || req.userRole || headerRole || '').toUpperCase().replace(/\s+/g, '_');

    if (requiredRole === 'ADMIN') {
      if (role !== 'ADMIN' && role !== 'SUPER_ADMIN' && role !== 'SUPERADMIN') {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: ADMIN or SUPER_ADMIN role required to manage Ride Pass plans.',
        });
      }
    } else if (requiredRole === 'SUPER_ADMIN') {
      if (role !== 'SUPER_ADMIN' && role !== 'SUPERADMIN') {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: SUPER_ADMIN role required for Ride Pass overview.',
        });
      }
    }
    (req as any).portalUser = decoded || { id: req.userId || 'admin', role };
    next();
  };
}

function normalizeVehicleType(raw: any): RideVehicleType | null {
  const v = String(raw || '').trim().toUpperCase();
  if (v === 'BIKE' || v === 'AUTO' || v === 'CAR') return v;
  return null;
}

function normalizeDuration(raw: any): RidePassDuration | null {
  const d = String(raw || '').trim().toUpperCase();
  if (d === 'DAILY' || d === 'WEEKLY' || d === 'MONTHLY') return d;
  return null;
}

async function expireOutdatedPasses(userId?: string) {
  const nowIso = new Date().toISOString();
  if (userId) {
    await prismaAny.$executeRawUnsafe(
      `UPDATE UserRidePass SET status = 'EXPIRED' WHERE userId = ? AND status = 'ACTIVE' AND expiryDate <= ?;`,
      userId,
      nowIso
    );
  } else {
    await prismaAny.$executeRawUnsafe(
      `UPDATE UserRidePass SET status = 'EXPIRED' WHERE status = 'ACTIVE' AND expiryDate <= ?;`,
      nowIso
    );
  }
}

export async function applyRidePassDiscount(
  userId: string,
  vehicleTypeRaw: string,
  baseFare: number
): Promise<{
  finalFare: number;
  originalFare: number;
  discountApplied: number;
  passUsedId: string | null;
  discountPercentSnapshot: number;
}> {
  await ensureRidePassTables();
  const numericBase = Math.max(0, Math.round(Number(baseFare) || 0));
  const vehicleType = normalizeVehicleType(vehicleTypeRaw);
  if (!userId || !vehicleType || numericBase <= 0) {
    return {
      finalFare: numericBase,
      originalFare: numericBase,
      discountApplied: 0,
      passUsedId: null,
      discountPercentSnapshot: 0,
    };
  }

  await expireOutdatedPasses(userId);
  const nowIso = new Date().toISOString();
  const rows: any[] = await prismaAny.$queryRawUnsafe(
    `SELECT * FROM UserRidePass
     WHERE userId = ? AND vehicleType = ? AND status = 'ACTIVE' AND expiryDate > ?
     ORDER BY createdAt DESC LIMIT 1;`,
    userId,
    vehicleType,
    nowIso
  );

  if (!rows || rows.length === 0) {
    return {
      finalFare: numericBase,
      originalFare: numericBase,
      discountApplied: 0,
      passUsedId: null,
      discountPercentSnapshot: 0,
    };
  }

  const activePass = rows[0];
  const pct = Math.max(0, Math.min(100, Number(activePass.discountPercentSnapshot || 0)));
  const discountApplied = Math.round((numericBase * pct) / 100);
  const finalFare = Math.max(0, numericBase - discountApplied);

  return {
    finalFare,
    originalFare: numericBase,
    discountApplied,
    passUsedId: String(activePass.id),
    discountPercentSnapshot: pct,
  };
}

export async function recordRidePassAudit(params: {
  rideBookingId: string;
  userId: string;
  vehicleType: string;
  passUsedId: string | null;
  discountPercentSnapshot: number;
  originalFare: number;
  discountApplied: number;
  finalFare: number;
}) {
  if (!params.passUsedId) return;
  await ensureRidePassTables();
  const id = `rpa_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  await prismaAny.$executeRawUnsafe(
    `INSERT INTO RidePassAuditLog (
      id, rideBookingId, userId, vehicleType, passUsedId, discountPercentSnapshot, originalFare, discountApplied, finalFare
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    id,
    params.rideBookingId,
    params.userId,
    String(params.vehicleType || '').toUpperCase(),
    params.passUsedId,
    Number(params.discountPercentSnapshot || 0),
    Number(params.originalFare || 0),
    Number(params.discountApplied || 0),
    Number(params.finalFare || 0)
  );
}

const router = Router();

// ── USER ENDPOINTS ──────────────────────────────────────────────────────────

// GET /api/ride-pass/plans?vehicleType=BIKE|AUTO|CAR (only active plans)
router.get('/plans', async (req: Request, res: Response) => {
  try {
    await ensureRidePassTables();
    const vt = normalizeVehicleType(req.query.vehicleType);
    const rows: any[] = vt
      ? await prismaAny.$queryRawUnsafe(
          `SELECT * FROM RidePassPlan WHERE isActive = 1 AND vehicleType = ? ORDER BY validityDays ASC, price ASC;`,
          vt
        )
      : await prismaAny.$queryRawUnsafe(
          `SELECT * FROM RidePassPlan WHERE isActive = 1 ORDER BY vehicleType ASC, validityDays ASC, price ASC;`
        );
    res.json({
      success: true,
      plans: rows.map((r) => ({ ...r, isActive: Boolean(r.isActive) })),
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/ride-pass/buy (User buys a pass; userId strictly from JWT when present)
router.post('/buy', async (req: AuthenticatedRequest, res: Response) => {
  try {
    await ensureRidePassTables();
    const decoded = decodeRequestJwt(req);
    const userId = String(decoded?.id || decoded?._id || req.userId || '').trim();
    if (!userId || userId === 'guest-user') {
      return res.status(401).json({ success: false, message: 'Login required to purchase a Ride Pass.' });
    }

    const planId = String(req.body?.planId || '').trim();
    if (!planId) {
      return res.status(400).json({ success: false, message: 'planId is required.' });
    }

    const planRows: any[] = await prismaAny.$queryRawUnsafe(
      `SELECT * FROM RidePassPlan WHERE id = ? AND isActive = 1 LIMIT 1;`,
      planId
    );
    if (!planRows || planRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Active Ride Pass plan not found.' });
    }

    const plan = planRows[0];
    // Mark any older active pass for same userId + vehicleType as EXPIRED
    await prismaAny.$executeRawUnsafe(
      `UPDATE UserRidePass SET status = 'EXPIRED' WHERE userId = ? AND vehicleType = ? AND status = 'ACTIVE';`,
      userId,
      plan.vehicleType
    );

    const now = new Date();
    const expiry = new Date(now.getTime() + Number(plan.validityDays || 1) * 24 * 60 * 60 * 1000);
    const id = `urp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    await prismaAny.$executeRawUnsafe(
      `INSERT INTO UserRidePass (
        id, userId, userName, userPhone, planId, vehicleType, duration, pricePaid, discountPercentSnapshot, startDate, expiryDate, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE');`,
      id,
      userId,
      String(decoded?.name || req.body?.userName || 'SART User'),
      String(decoded?.phone || req.body?.userPhone || ''),
      plan.id,
      plan.vehicleType,
      plan.duration,
      Number(plan.price),
      Number(plan.discountPercent),
      now.toISOString(),
      expiry.toISOString()
    );

    const created: any[] = await prismaAny.$queryRawUnsafe(`SELECT * FROM UserRidePass WHERE id = ? LIMIT 1;`, id);
    res.status(201).json({ success: true, pass: created[0] });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/ride-pass/my-passes (strictly isolated to req.user.id)
router.get('/my-passes', async (req: AuthenticatedRequest, res: Response) => {
  try {
    await ensureRidePassTables();
    const decoded = decodeRequestJwt(req);
    const userId = String(decoded?.id || decoded?._id || req.userId || '').trim();
    if (!userId || userId === 'guest-user') {
      return res.json({ success: true, passes: [] });
    }
    await expireOutdatedPasses(userId);
    const rows: any[] = await prismaAny.$queryRawUnsafe(
      `SELECT urp.*, rpp.name as planName
       FROM UserRidePass urp
       LEFT JOIN RidePassPlan rpp ON urp.planId = rpp.id
       WHERE urp.userId = ?
       ORDER BY urp.createdAt DESC;`,
      userId
    );
    res.json({ success: true, passes: rows });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── ADMIN ENDPOINTS (requireRole('ADMIN')) ──────────────────────────────────

router.get('/admin/plans', requireRole('ADMIN'), async (_req: Request, res: Response) => {
  try {
    await ensureRidePassTables();
    const rows: any[] = await prismaAny.$queryRawUnsafe(
      `SELECT * FROM RidePassPlan ORDER BY vehicleType ASC, validityDays ASC, createdAt DESC;`
    );
    res.json({ success: true, plans: rows.map((r) => ({ ...r, isActive: Boolean(r.isActive) })) });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/admin/plan', requireRole('ADMIN'), async (req: Request, res: Response) => {
  try {
    await ensureRidePassTables();
    const vehicleType = normalizeVehicleType(req.body?.vehicleType);
    const duration = normalizeDuration(req.body?.duration);
    const price = Number(req.body?.price);
    const discountPercent = Number(req.body?.discountPercent);
    const name = String(req.body?.name || '').trim();
    const description = String(req.body?.description || '').trim();
    const isActive = req.body?.isActive === false ? 0 : 1;

    if (!vehicleType || !duration || !name || Number.isNaN(price) || price < 0 || Number.isNaN(discountPercent) || discountPercent < 0 || discountPercent > 100) {
      return res.status(400).json({ success: false, message: 'Valid vehicleType, duration, name, price, and discountPercent (0-100) are required.' });
    }

    const id = `rpp_${vehicleType.toLowerCase()}_${duration.toLowerCase()}_${Date.now().toString(36)}`;
    const validityDays = DURATION_DAYS[duration];
    const createdBy = String((req as any).portalUser?.id || 'admin');

    await prismaAny.$executeRawUnsafe(
      `INSERT INTO RidePassPlan (id, vehicleType, duration, name, price, discountPercent, validityDays, isActive, description, createdBy)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      id, vehicleType, duration, name, price, discountPercent, validityDays, isActive, description, createdBy
    );

    const rows: any[] = await prismaAny.$queryRawUnsafe(`SELECT * FROM RidePassPlan WHERE id = ? LIMIT 1;`, id);
    res.status(201).json({ success: true, plan: { ...rows[0], isActive: Boolean(rows[0].isActive) } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/admin/plan/:id', requireRole('ADMIN'), async (req: Request, res: Response) => {
  try {
    await ensureRidePassTables();
    const id = String(req.params.id || '');
    const existing: any[] = await prismaAny.$queryRawUnsafe(`SELECT * FROM RidePassPlan WHERE id = ? LIMIT 1;`, id);
    if (!existing || existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Ride pass plan not found.' });
    }
    const prev = existing[0];
    const vehicleType = normalizeVehicleType(req.body?.vehicleType) || prev.vehicleType;
    const duration = normalizeDuration(req.body?.duration) || prev.duration;
    const name = req.body?.name !== undefined ? String(req.body.name).trim() : prev.name;
    const price = req.body?.price !== undefined ? Number(req.body.price) : Number(prev.price);
    const discountPercent = req.body?.discountPercent !== undefined ? Number(req.body.discountPercent) : Number(prev.discountPercent);
    const description = req.body?.description !== undefined ? String(req.body.description) : prev.description;
    const isActive = req.body?.isActive !== undefined ? (req.body.isActive ? 1 : 0) : prev.isActive;
    const validityDays = DURATION_DAYS[duration as RidePassDuration] || prev.validityDays;

    await prismaAny.$executeRawUnsafe(
      `UPDATE RidePassPlan
       SET vehicleType = ?, duration = ?, name = ?, price = ?, discountPercent = ?, validityDays = ?, isActive = ?, description = ?, updatedAt = ?
       WHERE id = ?;`,
      vehicleType, duration, name, price, discountPercent, validityDays, isActive, description, new Date().toISOString(), id
    );

    const updated: any[] = await prismaAny.$queryRawUnsafe(`SELECT * FROM RidePassPlan WHERE id = ? LIMIT 1;`, id);
    res.json({ success: true, plan: { ...updated[0], isActive: Boolean(updated[0].isActive) } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/admin/plan/:id/toggle', requireRole('ADMIN'), async (req: Request, res: Response) => {
  try {
    await ensureRidePassTables();
    const id = String(req.params.id || '');
    const existing: any[] = await prismaAny.$queryRawUnsafe(`SELECT * FROM RidePassPlan WHERE id = ? LIMIT 1;`, id);
    if (!existing || existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Ride pass plan not found.' });
    }
    const nextActive = existing[0].isActive ? 0 : 1;
    await prismaAny.$executeRawUnsafe(
      `UPDATE RidePassPlan SET isActive = ?, updatedAt = ? WHERE id = ?;`,
      nextActive,
      new Date().toISOString(),
      id
    );
    const updated: any[] = await prismaAny.$queryRawUnsafe(`SELECT * FROM RidePassPlan WHERE id = ? LIMIT 1;`, id);
    res.json({ success: true, plan: { ...updated[0], isActive: Boolean(updated[0].isActive) } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/admin/plan/:id', requireRole('ADMIN'), async (req: Request, res: Response) => {
  try {
    await ensureRidePassTables();
    const id = String(req.params.id || '');
    await prismaAny.$executeRawUnsafe(`DELETE FROM RidePassPlan WHERE id = ?;`, id);
    res.json({ success: true, deletedId: id });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/ride-pass/admin/user/:userId
router.get('/admin/user/:userId', requireRole('ADMIN'), async (req: Request, res: Response) => {
  try {
    await ensureRidePassTables();
    const userId = String(req.params.userId || '').trim();
    await expireOutdatedPasses(userId);
    const passes: any[] = await prismaAny.$queryRawUnsafe(
      `SELECT urp.*, rpp.name as planName
       FROM UserRidePass urp
       LEFT JOIN RidePassPlan rpp ON urp.planId = rpp.id
       WHERE urp.userId = ?
       ORDER BY urp.createdAt DESC;`,
      userId
    );
    res.json({ success: true, userId, passes });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── SUPER ADMIN READ-ONLY OVERVIEW (requireRole('SUPER_ADMIN')) ─────────────

router.get('/superadmin/overview', requireRole('SUPER_ADMIN'), async (_req: Request, res: Response) => {
  try {
    await ensureRidePassTables();
    await expireOutdatedPasses();
    const [plans, userPasses, auditLogs] = await Promise.all([
      prismaAny.$queryRawUnsafe(`SELECT * FROM RidePassPlan ORDER BY vehicleType ASC, validityDays ASC;`),
      prismaAny.$queryRawUnsafe(
        `SELECT urp.*, rpp.name as planName
         FROM UserRidePass urp
         LEFT JOIN RidePassPlan rpp ON urp.planId = rpp.id
         ORDER BY urp.createdAt DESC;`
      ),
      prismaAny.$queryRawUnsafe(`SELECT * FROM RidePassAuditLog ORDER BY createdAt DESC LIMIT 200;`),
    ]);

    res.json({
      success: true,
      plans: (plans as any[]).map((r) => ({ ...r, isActive: Boolean(r.isActive) })),
      userPasses,
      auditLogs,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
