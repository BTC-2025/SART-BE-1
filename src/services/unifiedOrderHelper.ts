import { io } from '../server';

export type UnifiedServiceType =
  | 'RIDE'
  | 'CARRIER'
  | 'RENTAL'
  | 'PARKING'
  | 'VEHICLE_BUY'
  | 'DRIVER_HIRE';

export interface UnifiedOrder {
  id: string;
  orderNumber: string;
  serviceType: UnifiedServiceType;
  customerId: string;
  customerName: string;
  customerPhone: string;
  businessId: string;
  businessName: string;
  summaryLine: string;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  sourceTable: string;
  serviceDetails: Record<string, any>;
}

function safeJson(val: any): Record<string, any> {
  if (!val) return {};
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(String(val));
  } catch {
    return {};
  }
}

function mapBookingTypeToService(type: string = ''): UnifiedServiceType {
  const t = String(type).toLowerCase();
  if (t.includes('carrier') || t.includes('parcel') || t.includes('cargo')) return 'CARRIER';
  if (t.includes('rental')) return 'RENTAL';
  if (t.includes('parking')) return 'PARKING';
  if (t.includes('vehicle') || t.includes('buy') || t.includes('spare') || t.includes('store') || t.includes('cart')) {
    return 'VEHICLE_BUY';
  }
  if (t.includes('driver')) return 'DRIVER_HIRE';
  return 'RIDE';
}

function isPhoneLike(val: any): boolean {
  const s = String(val || '').trim();
  return /^\+?\d[\d\s-]{6,16}$/.test(s);
}

function pickCustomerName(...candidates: any[]): string {
  for (const c of candidates) {
    const s = String(c || '').trim();
    if (
      s &&
      !isPhoneLike(s) &&
      s.toLowerCase() !== 'customer' &&
      s.toLowerCase() !== 'alex carter'
    ) {
      return s;
    }
  }
  for (const c of candidates) {
    const s = String(c || '').trim();
    if (s && s.toLowerCase() !== 'alex carter') return s;
  }
  return 'Customer';
}

export function normalizeBookingToUnified(row: any): UnifiedOrder {
  const extra = safeJson(row.extraData);
  const serviceType = mapBookingTypeToService(row.type || extra.serviceType);
  const id = String(row.id);
  const captainLabel = extra.captainName
    ? `${extra.captainName} (Captain)`
    : extra.captain && !String(extra.captain).includes('Super Captain')
    ? extra.captain
    : '';
  const resolvedBusinessName =
    serviceType === 'RIDE'
      ? captainLabel || extra.businessName || extra.ownerName || extra.partnerName || 'Awaiting Captain'
      : extra.businessName || extra.ownerName || extra.partnerName || 'SART Partner';

  return {
    id,
    orderNumber: extra.orderNumber || `ORD-${id.slice(-8).toUpperCase()}`,
    serviceType,
    customerId: String(row.userId || extra.customerId || ''),
    customerName: pickCustomerName(extra.riderName, extra.customerName, row.user?.name),
    customerPhone: extra.riderPhone || extra.customerPhone || row.user?.phone || '',
    businessId: String(extra.businessId || extra.partnerId || row.businessId || 'platform'),
    businessName: resolvedBusinessName,
    summaryLine: row.title || `${row.pickupLoc || 'Origin'} → ${row.dropLoc || 'Destination'}`,
    totalAmount: Number(row.cost || 0),
    paymentMethod: extra.paymentMode || extra.paymentMethod || 'Online',
    status: String(row.status || 'Active').toUpperCase(),
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
    sourceTable: 'Booking',
    serviceDetails: {
      ...extra,
      pickupLocation: row.pickupLoc || extra.pickupAddress || '',
      dropLocation: row.dropLoc || extra.dropAddress || '',
      subType: row.subType || '',
      details: row.details || '',
    },
  };
}

export function normalizeCarrierToUnified(row: any): UnifiedOrder {
  const id = String(row.id);
  const pickup = row.pickup || row.pickupAddress || '';
  const drop = row.dropLoc || row.deliveryAddress || '';
  return {
    id,
    orderNumber: `CAR-${id.slice(-8).toUpperCase()}`,
    serviceType: 'CARRIER',
    customerId: String(row.customerId || row.senderEmail || row.customerPhone || ''),
    customerName: row.customerName || 'Customer',
    customerPhone: row.customerPhone || '',
    businessId: String(row.businessId || row.partnerId || 'platform'),
    businessName: row.businessName || row.vehicleName || 'Carrier Partner',
    summaryLine: `${row.goodsType || row.mode || 'Carrier'} (${pickup} → ${drop})`,
    totalAmount: Number(row.totalPrice || 0),
    paymentMethod: row.payMethod || 'Cash on Delivery',
    status: String(row.status || 'CONFIRMED').toUpperCase(),
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
    sourceTable: 'CarrierBooking',
    serviceDetails: {
      pickupLocation: pickup,
      dropLocation: drop,
      pickupAddress: row.pickupAddress || '',
      deliveryAddress: row.deliveryAddress || '',
      receiverName: row.receiverName || '',
      receiverPhone: row.receiverPhone || '',
      packageWeight: row.cargoWeight || (row.weightKg ? `${row.weightKg} kg` : ''),
      trackingId: row.ewayBillNumber || id,
      vehicleName: row.vehicleName || '',
      vehicleReg: row.vehicleReg || '',
      driverName: row.driverName || '',
      assignedBay: row.assignedBay || '',
    },
  };
}

export function normalizeRentalToUnified(row: any): UnifiedOrder {
  const id = String(row.id || row.bookingId);
  return {
    id,
    orderNumber: row.bookingId || `RNT-${id.slice(-8).toUpperCase()}`,
    serviceType: 'RENTAL',
    customerId: String(row.customerId || row.customerPhone || ''),
    customerName: row.customerName || 'Customer',
    customerPhone: row.customerPhone || '',
    businessId: String(row.businessId || row.partnerId || 'platform'),
    businessName: row.ownerName || 'Rental Fleet Partner',
    summaryLine: `${row.vehicleName || 'Rental Vehicle'} (${row.durationPlan || `${row.days || 1} Days`})`,
    totalAmount: Number(row.totalAmount || 0),
    paymentMethod: row.paymentStatus || 'Paid',
    status: String(row.status || 'CONFIRMED').toUpperCase(),
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
    sourceTable: 'RentalBooking',
    serviceDetails: {
      vehicleName: row.vehicleName || '',
      vehicleSpecs: row.vehicleSpecs || '',
      pickupLocation: row.pickupLocation || '',
      dropLocation: row.returnLocation || row.pickupLocation || '',
      pickupDate: row.pickupDate || '',
      pickupTime: row.pickupTime || '',
      returnDate: row.returnDate || '',
      returnTime: row.returnTime || '',
      durationPlan: row.durationPlan || '',
    },
  };
}

export function normalizeParkingSpotToUnified(spot: any): UnifiedOrder | null {
  const details = safeJson(spot.bookingDetails);
  if (!details || Object.keys(details).length === 0) return null;
  const id = String(details.bookingId || `PRK-${spot.id}`);
  return {
    id,
    orderNumber: details.bookingId || `PRK-${String(spot.id).slice(-6).toUpperCase()}`,
    serviceType: 'PARKING',
    customerId: String(details.customerId || details.customerPhone || ''),
    customerName: details.customerName || 'Customer',
    customerPhone: details.customerPhone || '',
    businessId: String(spot.businessId || spot.partnerId || 'platform'),
    businessName: spot.ownerName || spot.spotName || 'Parking Partner',
    summaryLine: `${spot.spotName || 'Parking Spot'} — ${spot.city || ''}`,
    totalAmount: Number(details.totalAmount || spot.dailyRate || spot.minHourlyRate || 0),
    paymentMethod: details.paymentMethod || 'Online',
    status: String(details.status || 'CONFIRMED').toUpperCase(),
    createdAt: details.createdAt || spot.updatedAt || new Date().toISOString(),
    sourceTable: 'ParkingSpot',
    serviceDetails: {
      spotId: spot.id,
      spotName: spot.spotName || '',
      slotNumber: details.slotNumber || details.bay || 'Slot A1',
      entryTime: details.checkInTime || details.entryTime || '',
      exitTime: details.checkOutTime || details.exitTime || '',
      checkInDate: details.checkInDate || '',
      vehicleNumber: details.vehicleNumber || '',
      vehicleType: details.vehicleType || '',
    },
  };
}

export function normalizeParkingBookingToUnified(row: any): UnifiedOrder {
  const id = String(row.id || row.bookingId);
  return {
    id,
    orderNumber: row.bookingId || `PRK-${id.slice(-8).toUpperCase()}`,
    serviceType: 'PARKING',
    customerId: String(row.customerId || row.customerPhone || ''),
    customerName: row.customerName || 'Customer',
    customerPhone: row.customerPhone || '',
    businessId: String(row.businessId || row.partnerId || 'platform'),
    businessName: row.spotName || 'Parking Partner',
    summaryLine: `${row.spotName || 'Parking'} (${row.city || ''})`,
    totalAmount: Number(row.totalAmount || 0),
    paymentMethod: 'Online',
    status: String(row.status || 'CONFIRMED').toUpperCase(),
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
    sourceTable: 'ParkingBooking',
    serviceDetails: {
      spotId: row.spotId || '',
      spotName: row.spotName || '',
      slotNumber: row.slotNumber || 'Assigned',
      entryTime: `${row.checkInDate || ''} ${row.checkInTime || ''}`.trim(),
      exitTime: `${row.durationHours || 1} hr(s)`,
      vehicleNumber: row.vehicleNumber || '',
      vehicleType: row.vehicleType || '',
    },
  };
}

export function normalizeUnifiedOrderRow(row: any): UnifiedOrder {
  return {
    id: String(row.id),
    orderNumber: String(row.orderNumber),
    serviceType: (row.serviceType || 'RIDE') as UnifiedServiceType,
    customerId: String(row.customerId || ''),
    customerName: row.customerName || 'Customer',
    customerPhone: row.customerPhone || '',
    businessId: String(row.businessId || 'platform'),
    businessName: row.businessName || 'SART Partner',
    summaryLine: row.summaryLine || '',
    totalAmount: Number(row.totalAmount || 0),
    paymentMethod: row.paymentMethod || 'Online',
    status: String(row.status || 'CONFIRMED').toUpperCase(),
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
    sourceTable: 'UnifiedOrder',
    serviceDetails: safeJson(row.serviceDetails),
  };
}

export function emitOrderEvent(
  eventName: 'order:created' | 'order:updated' | 'order:deleted',
  order: Pick<UnifiedOrder, 'id'> & Partial<UnifiedOrder>,
) {
  try {
    if (!io) return;
    io.to('admins_all').emit(eventName, order);
    if (order.businessId) {
      io.to(`business_${order.businessId}`).emit(eventName, order);
    }
  } catch (err) {
    console.warn(`[Socket.io] Failed to emit ${eventName}:`, err);
  }
}

