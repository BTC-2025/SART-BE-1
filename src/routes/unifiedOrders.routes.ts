import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma';
import {
  UnifiedOrder,
  UnifiedServiceType,
  normalizeBookingToUnified,
  normalizeCarrierToUnified,
  normalizeRentalToUnified,
  normalizeParkingSpotToUnified,
  normalizeParkingBookingToUnified,
  normalizeUnifiedOrderRow,
  emitOrderEvent,
} from '../services/unifiedOrderHelper';

const router = Router();
const prismaAny = prisma as any;
const JWT_SECRET = process.env.JWT_SECRET || 'sart_super_secret_jwt_key_2026';

const ALL_SERVICE_TYPES: UnifiedServiceType[] = [
  'RIDE',
  'CARRIER',
  'RENTAL',
  'PARKING',
  'VEHICLE_BUY',
  'DRIVER_HIRE',
];

let tableReady = false;

export async function ensureUnifiedOrderTable() {
  if (tableReady) return;
  try {
    await prismaAny.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS UnifiedOrder (
        id TEXT PRIMARY KEY,
        orderNumber TEXT NOT NULL,
        serviceType TEXT NOT NULL,
        customerId TEXT,
        customerName TEXT,
        customerPhone TEXT,
        businessId TEXT,
        businessName TEXT,
        summaryLine TEXT,
        totalAmount REAL DEFAULT 0,
        paymentMethod TEXT DEFAULT 'Online',
        status TEXT DEFAULT 'CONFIRMED',
        serviceDetails TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
    tableReady = true;
  } catch (err) {
    console.error('Failed to ensure UnifiedOrder table:', err);
  }
}

function resolveRoleContext(req: Request): { role: string; userId: string } {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded) {
        return {
          role: String(decoded.role || '').toUpperCase(),
          userId: String(decoded.id || decoded._id || ''),
        };
      }
    } catch {
      // Fallback to explicit proxy headers/query if verified upstream
    }
  }

  const headerRole = String(req.headers['x-portal-role'] || req.query.role || '').toUpperCase();
  const headerBizId = String(req.headers['x-business-id'] || req.query.businessId || '');
  return { role: headerRole || 'ADMIN', userId: headerBizId };
}

async function fetchAllUnifiedOrders(): Promise<UnifiedOrder[]> {
  await ensureUnifiedOrderTable();

  const [
    unifiedRows,
    prismaBookings,
    carrierRows,
    rentalRows,
    parkingBookingRows,
    parkingSpotRows,
  ] = await Promise.all([
    prismaAny.$queryRawUnsafe(`SELECT * FROM UnifiedOrder ORDER BY createdAt DESC;`).catch(() => []),
    prisma.booking
      .findMany({ include: { user: { select: { name: true, phone: true } } }, orderBy: { createdAt: 'desc' } })
      .catch(() => []),
    prismaAny.$queryRawUnsafe(`SELECT * FROM CarrierBooking ORDER BY createdAt DESC;`).catch(() => []),
    prismaAny.$queryRawUnsafe(`SELECT * FROM RentalBooking ORDER BY createdAt DESC;`).catch(() => []),
    prismaAny.$queryRawUnsafe(`SELECT * FROM ParkingBooking ORDER BY createdAt DESC;`).catch(() => []),
    prismaAny.$queryRawUnsafe(`SELECT * FROM ParkingSpot WHERE bookingDetails IS NOT NULL;`).catch(() => []),
  ]);

  const combined: UnifiedOrder[] = [];
  const seenIds = new Set<string>();

  const pushUnique = (item: UnifiedOrder | null) => {
    if (!item || !item.id || seenIds.has(item.id)) return;
    seenIds.add(item.id);
    combined.push(item);
  };

  (unifiedRows as any[]).forEach((r) => pushUnique(normalizeUnifiedOrderRow(r)));
  (prismaBookings as any[]).forEach((r) => pushUnique(normalizeBookingToUnified(r)));
  (carrierRows as any[]).forEach((r) => pushUnique(normalizeCarrierToUnified(r)));
  (rentalRows as any[]).forEach((r) => pushUnique(normalizeRentalToUnified(r)));
  (parkingBookingRows as any[]).forEach((r) => pushUnique(normalizeParkingBookingToUnified(r)));
  (parkingSpotRows as any[]).forEach((r) => pushUnique(normalizeParkingSpotToUnified(r)));

  combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return combined;
}

function buildManageResponse(
  allOrders: UnifiedOrder[],
  query: { serviceType?: string; status?: string; search?: string },
) {
  const counts: Record<string, number> = { ALL: allOrders.length };
  for (const st of ALL_SERVICE_TYPES) counts[st] = 0;
  for (const o of allOrders) {
    counts[o.serviceType] = (counts[o.serviceType] || 0) + 1;
  }

  let filtered = allOrders;
  if (query.serviceType && query.serviceType !== 'ALL') {
    const target = String(query.serviceType).toUpperCase();
    filtered = filtered.filter((o) => o.serviceType === target);
  }
  if (query.status && query.status !== 'ALL' && query.status !== 'All') {
    const targetStatus = String(query.status).toUpperCase();
    filtered = filtered.filter((o) => o.status.toUpperCase() === targetStatus);
  }
  if (query.search && query.search.trim()) {
    const q = query.search.trim().toLowerCase();
    filtered = filtered.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.businessName.toLowerCase().includes(q) ||
        o.summaryLine.toLowerCase().includes(q) ||
        String(o.serviceDetails?.trackingId || '').toLowerCase().includes(q),
    );
  }

  const totalRevenue = allOrders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
  const deliveredCount = allOrders.filter((o) =>
    ['DELIVERED', 'COMPLETED'].includes(o.status.toUpperCase()),
  ).length;
  const pendingCount = allOrders.filter((o) =>
    ['PENDING', 'ACTIVE', 'CONFIRMED', 'BOOKED / ADVANCE PAID'].includes(o.status.toUpperCase()),
  ).length;

  return {
    success: true,
    orders: filtered,
    counts,
    salesSummary: {
      totalRevenue,
      totalOrders: allOrders.length,
      deliveredCount,
      pendingCount,
    },
  };
}

// GET /api/orders/manage (and GET /api/orders)
const handleListOrders = async (req: Request, res: Response) => {
  try {
    const { role, userId } = resolveRoleContext(req);
    let orders = await fetchAllUnifiedOrders();

    if (role === 'BUSINESS' && userId) {
      orders = orders.filter((o) => o.businessId === userId);
    }

    const result = buildManageResponse(orders, {
      serviceType: req.query.serviceType as string,
      status: req.query.status as string,
      search: req.query.search as string,
    });

    res.json(result);
  } catch (err: any) {
    console.error('[unifiedOrders] list error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

router.get('/manage', handleListOrders);
router.get('/', handleListOrders);

// POST /api/orders - Create a unified multi-service order & broadcast via Socket.io
router.post('/', async (req: Request, res: Response) => {
  await ensureUnifiedOrderTable();
  try {
    const body = req.body || {};
    const id = body.id || `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const serviceType = (String(body.serviceType || 'RIDE').toUpperCase()) as UnifiedServiceType;
    const orderNumber =
      body.orderNumber ||
      `${serviceType.slice(0, 3)}-${String(Date.now()).slice(-6)}`;
    const customerId = String(body.customerId || body.userId || '');
    const customerName = String(body.customerName || 'Customer');
    const customerPhone = String(body.customerPhone || '');
    const businessId = String(body.businessId || body.partnerId || 'platform');
    const businessName = String(body.businessName || 'SART Partner');
    const summaryLine = String(body.summaryLine || `${serviceType} Booking`);
    const totalAmount = Number(body.totalAmount || body.cost || 0);
    const paymentMethod = String(body.paymentMethod || 'Online');
    const status = String(body.status || 'CONFIRMED').toUpperCase();
    const serviceDetails = body.serviceDetails || {};

    await prismaAny.$executeRawUnsafe(
      `INSERT INTO UnifiedOrder (
        id, orderNumber, serviceType, customerId, customerName, customerPhone,
        businessId, businessName, summaryLine, totalAmount, paymentMethod, status, serviceDetails
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      orderNumber,
      serviceType,
      customerId,
      customerName,
      customerPhone,
      businessId,
      businessName,
      summaryLine,
      totalAmount,
      paymentMethod,
      status,
      JSON.stringify(serviceDetails),
    );

    const rows: any[] = await prismaAny.$queryRawUnsafe(
      `SELECT * FROM UnifiedOrder WHERE id = ? LIMIT 1;`,
      id,
    );
    const created = rows[0]
      ? normalizeUnifiedOrderRow(rows[0])
      : normalizeUnifiedOrderRow({
          id,
          orderNumber,
          serviceType,
          customerId,
          customerName,
          customerPhone,
          businessId,
          businessName,
          summaryLine,
          totalAmount,
          paymentMethod,
          status,
          serviceDetails,
          createdAt: new Date().toISOString(),
        });

    emitOrderEvent('order:created', created);
    res.status(201).json({ success: true, order: created });
  } catch (err: any) {
    console.error('[unifiedOrders] create error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/orders/:id/status - Update status in whichever source table holds the order
router.patch('/:id/status', async (req: Request, res: Response) => {
  await ensureUnifiedOrderTable();
  try {
    const id = String(req.params.id);
    const nextStatus = String(req.body?.status || '').toUpperCase();
    if (!nextStatus) {
      return res.status(400).json({ success: false, message: 'status is required' });
    }

    let updatedOrder: UnifiedOrder | null = null;

    // 1. UnifiedOrder
    const unifiedHit: any[] = await prismaAny
      .$queryRawUnsafe(`SELECT * FROM UnifiedOrder WHERE id = ? LIMIT 1;`, id)
      .catch(() => []);
    if (unifiedHit.length > 0) {
      await prismaAny.$executeRawUnsafe(
        `UPDATE UnifiedOrder SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?;`,
        nextStatus,
        id,
      );
      updatedOrder = normalizeUnifiedOrderRow({ ...unifiedHit[0], status: nextStatus });
    }

    // 2. Prisma Booking
    if (!updatedOrder) {
      const bookingHit = await prisma.booking.findUnique({ where: { id } }).catch(() => null);
      if (bookingHit) {
        const updated = await prisma.booking.update({
          where: { id },
          data: { status: nextStatus },
        });
        updatedOrder = normalizeBookingToUnified(updated);
      }
    }

    // 3. CarrierBooking
    if (!updatedOrder) {
      const carrierHit: any[] = await prismaAny
        .$queryRawUnsafe(`SELECT * FROM CarrierBooking WHERE id = ? LIMIT 1;`, id)
        .catch(() => []);
      if (carrierHit.length > 0) {
        await prismaAny.$executeRawUnsafe(
          `UPDATE CarrierBooking SET status = ? WHERE id = ?;`,
          nextStatus,
          id,
        );
        updatedOrder = normalizeCarrierToUnified({ ...carrierHit[0], status: nextStatus });
      }
    }

    // 4. RentalBooking
    if (!updatedOrder) {
      const rentalHit: any[] = await prismaAny
        .$queryRawUnsafe(`SELECT * FROM RentalBooking WHERE id = ? OR bookingId = ? LIMIT 1;`, id, id)
        .catch(() => []);
      if (rentalHit.length > 0) {
        await prismaAny.$executeRawUnsafe(
          `UPDATE RentalBooking SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ? OR bookingId = ?;`,
          nextStatus,
          id,
          id,
        );
        updatedOrder = normalizeRentalToUnified({ ...rentalHit[0], status: nextStatus });
      }
    }

    // 5. ParkingBooking
    if (!updatedOrder) {
      const parkingHit: any[] = await prismaAny
        .$queryRawUnsafe(`SELECT * FROM ParkingBooking WHERE id = ? OR bookingId = ? LIMIT 1;`, id, id)
        .catch(() => []);
      if (parkingHit.length > 0) {
        await prismaAny.$executeRawUnsafe(
          `UPDATE ParkingBooking SET status = ? WHERE id = ? OR bookingId = ?;`,
          nextStatus,
          id,
          id,
        );
        updatedOrder = normalizeParkingBookingToUnified({ ...parkingHit[0], status: nextStatus });
      }
    }

    if (!updatedOrder) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    emitOrderEvent('order:updated', updatedOrder);
    res.json({ success: true, order: updatedOrder });
  } catch (err: any) {
    console.error('[unifiedOrders] status update error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/orders/:id - Permanently delete an order across whichever table holds it
router.delete('/:id', async (req: Request, res: Response) => {
  await ensureUnifiedOrderTable();
  try {
    const id = String(req.params.id);
    let deletedOrder: Partial<UnifiedOrder> | null = null;

    // 1. UnifiedOrder
    const unifiedHit: any[] = await prismaAny
      .$queryRawUnsafe(`SELECT * FROM UnifiedOrder WHERE id = ? LIMIT 1;`, id)
      .catch(() => []);
    if (unifiedHit.length > 0) {
      deletedOrder = normalizeUnifiedOrderRow(unifiedHit[0]);
      await prismaAny.$executeRawUnsafe(`DELETE FROM UnifiedOrder WHERE id = ?;`, id);
    }

    // 2. Prisma Booking
    if (!deletedOrder) {
      const bookingHit = await prisma.booking.findUnique({ where: { id } }).catch(() => null);
      if (bookingHit) {
        deletedOrder = normalizeBookingToUnified(bookingHit);
        await prisma.booking.delete({ where: { id } });
      }
    }

    // 3. CarrierBooking
    if (!deletedOrder) {
      const carrierHit: any[] = await prismaAny
        .$queryRawUnsafe(`SELECT * FROM CarrierBooking WHERE id = ? LIMIT 1;`, id)
        .catch(() => []);
      if (carrierHit.length > 0) {
        deletedOrder = normalizeCarrierToUnified(carrierHit[0]);
        await prismaAny.$executeRawUnsafe(`DELETE FROM CarrierBooking WHERE id = ?;`, id);
      }
    }

    // 4. RentalBooking
    if (!deletedOrder) {
      const rentalHit: any[] = await prismaAny
        .$queryRawUnsafe(`SELECT * FROM RentalBooking WHERE id = ? OR bookingId = ? LIMIT 1;`, id, id)
        .catch(() => []);
      if (rentalHit.length > 0) {
        deletedOrder = normalizeRentalToUnified(rentalHit[0]);
        await prismaAny.$executeRawUnsafe(
          `DELETE FROM RentalBooking WHERE id = ? OR bookingId = ?;`,
          id,
          id,
        );
      }
    }

    // 5. ParkingBooking
    if (!deletedOrder) {
      const parkingHit: any[] = await prismaAny
        .$queryRawUnsafe(`SELECT * FROM ParkingBooking WHERE id = ? OR bookingId = ? LIMIT 1;`, id, id)
        .catch(() => []);
      if (parkingHit.length > 0) {
        deletedOrder = normalizeParkingBookingToUnified(parkingHit[0]);
        await prismaAny.$executeRawUnsafe(
          `DELETE FROM ParkingBooking WHERE id = ? OR bookingId = ?;`,
          id,
          id,
        );
      }
    }

    if (!deletedOrder) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    emitOrderEvent('order:deleted', { id, businessId: deletedOrder.businessId });
    res.json({ success: true, message: 'Order permanently deleted', id });
  } catch (err: any) {
    console.error('[unifiedOrders] delete error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;

