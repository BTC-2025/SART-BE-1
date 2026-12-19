import { Router, Response } from 'express';
import { prisma } from '../prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { io } from '../server';
import { emitOrderEvent, normalizeBookingToUnified } from '../services/unifiedOrderHelper';
import { applyRidePassDiscount, recordRidePassAudit } from './ridePass.routes';

const router = Router();

// GET /api/bookings - Get all bookings for the active user
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { type, status } = req.query;

    const whereClause: any = { userId };
    if (type) whereClause.type = String(type);
    if (status) whereClause.status = String(status);

    const bookings = await prisma.booking.findMany({
      where: whereClause,
      orderBy: { dateTime: 'desc' }
    });

    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/bookings/:id - Get a specific booking
router.get('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const booking = await prisma.booking.findUnique({
      where: { id }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    res.json({ success: true, data: booking });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/bookings - Create a booking (Ride, Rental, Driver, Parking, Carrier, etc.)
router.post('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const {
      title,
      type,
      subType,
      dateTime,
      details,
      cost,
      pickupLoc,
      dropLoc,
      extraData,
      deductWallet = false
    } = req.body;

    if (!title || !type || cost === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: title, type, cost'
      });
    }

    let bookingExtraObj: any = {};
    try {
      if (typeof extraData === 'object' && extraData !== null) {
        bookingExtraObj = { ...extraData };
      } else if (typeof extraData === 'string' && extraData.trim()) {
        bookingExtraObj = JSON.parse(extraData);
      }
    } catch (e) { }

    const baseCost = Number(cost);
    const rideVehicleType = String(subType || bookingExtraObj?.vehicleType || 'BIKE').toUpperCase();
    const passDiscount =
      String(type).toLowerCase() === 'ride' && !bookingExtraObj?.ridePassApplied
        ? await applyRidePassDiscount(userId, rideVehicleType, baseCost)
        : { finalFare: baseCost, originalFare: baseCost, discountApplied: 0, passUsedId: null, discountPercentSnapshot: 0 };
    const numCost = passDiscount.finalFare;

    // If payment via wallet is chosen, verify and deduct balance
    if (deductWallet) {
      const wallet = await prisma.wallet.findUnique({ where: { userId } });
      if (!wallet || wallet.balance < numCost) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient wallet balance for this booking'
        });
      }

      await prisma.wallet.update({
        where: { userId },
        data: { balance: { decrement: numCost } }
      });

      await prisma.transaction.create({
        data: {
          userId,
          title: `Booking: ${title}`,
          amount: numCost,
          isCredit: false,
          category: type.charAt(0).toUpperCase() + type.slice(1),
          status: 'Success'
        }
      });
    }

    // Ensure 100% sync: use the rider's generated OTP if sent, or generate one
    const generatedRideOtp = bookingExtraObj.otp || Math.floor(1000 + Math.random() * 9000).toString();
    bookingExtraObj.otp = generatedRideOtp;
    bookingExtraObj.rideStage = 'pickup';

    const booking = await prisma.booking.create({
      data: {
        userId,
        title,
        type,
        subType,
        dateTime: dateTime ? new Date(dateTime) : new Date(),
        details,
        cost: numCost,
        pickupLoc,
        dropLoc,
        extraData: JSON.stringify(bookingExtraObj),
        status: 'Active'
      }
    });

    if (passDiscount.passUsedId) {
      await recordRidePassAudit({
        rideBookingId: booking.id,
        userId,
        vehicleType: rideVehicleType,
        passUsedId: passDiscount.passUsedId,
        discountPercentSnapshot: passDiscount.discountPercentSnapshot,
        originalFare: passDiscount.originalFare,
        discountApplied: passDiscount.discountApplied,
        finalFare: numCost,
      });
    }

    console.log('[Ride Booking] Generated OTP for customer:', generatedRideOtp, 'Booking ID:', booking.id);

    // Broadcast new ride booking via Socket.io to business captains portal
    try {
      let parsedExtra: any = {};
      try {
        if (booking.extraData) parsedExtra = JSON.parse(booking.extraData);
      } catch (e) { }

      const cat = (booking.subType || parsedExtra.vehicleType || 'Bike');
      const formattedCat = cat.charAt(0).toUpperCase() + cat.slice(1);

      const ridePayload = {
        id: booking.id,
        rideId: booking.id,
        vehicleType: String(cat).toLowerCase(),
        category: formattedCat,
        fare: booking.cost,
        finalFare: booking.cost,
        bonus: parsedExtra.bonus || 10,
        pickupDist: parsedExtra.pickupDist || '0.8 km',
        pickupTime: parsedExtra.pickupTime || '3 mins',
        pickupLoc: booking.pickupLoc || 'Current User GPS Location',
        pickup: booking.pickupLoc || 'Current User GPS Location',
        pickupAddress: parsedExtra.pickupAddress || booking.pickupLoc || 'Pickup Location',
        dropDist: parsedExtra.distanceKm ? `${parsedExtra.distanceKm} km` : '3.8 km',
        dropLoc: booking.dropLoc || 'Selected Destination',
        drop: booking.dropLoc || 'Selected Destination',
        dropAddress: parsedExtra.dropAddress || booking.dropLoc || 'Destination Location',
        extraBadge: parsedExtra.extraBadge || 'Live: User Booking',
        customerName: parsedExtra.riderName || parsedExtra.customerName || 'Sai',
        customerPhone: parsedExtra.riderPhone || parsedExtra.customerPhone || '+91 98765 43210',
        paymentMode: parsedExtra.paymentMode || 'Online / UPI',
        userLat: parsedExtra.userLat || 13.0827,
        userLng: parsedExtra.userLng || 80.2755,
        dropLat: parsedExtra.dropLat || 13.0600,
        dropLng: parsedExtra.dropLng || 80.2200,
        stops: parsedExtra.stops || [],
        otp: bookingExtraObj.otp || generatedRideOtp,
        rideStage: 'pickup',
        status: booking.status,
        isLiveDbBooking: true
      };
      io.emit('new_incoming_ride', ridePayload);
      io.to(`captains_${String(cat).toLowerCase()}`).emit('new_ride_request', ridePayload);
    } catch (sockErr) {
      console.warn('[Socket.io] New booking broadcast warning:', sockErr);
    }

    emitOrderEvent('order:created', normalizeBookingToUnified(booking));

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });

  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PATCH /api/bookings/:id/status - Update booking status
router.patch('/:id/status', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    if (!['Active', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status }
    });

    emitOrderEvent('order:updated', normalizeBookingToUnified(updated));

    res.json({ success: true, data: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/bookings/:id - Permanently delete a booking
router.delete('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    await prisma.booking.delete({
      where: { id }
    });

    res.json({ success: true, message: 'Booking permanently deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/bookings/:id - Update booking details
router.put('/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const updateData = { ...req.body };
    delete updateData.id;
    delete updateData.createdAt;

    const updated = await prisma.booking.update({
      where: { id },
      data: updateData
    });

    res.json({ success: true, data: updated });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;


