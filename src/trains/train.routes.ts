import { Router } from 'express';
import { TrainController } from './train.controller';

const router = Router();
const controller = new TrainController();

// 1. GET /api/trains/search?origin=MAS&destination=SBC&date=2026-11-14
router.get('/search', (req, res) => controller.searchTrains(req, res));

// 1b. GET /api/trains/tatkal-status?classCode=CC|SL|3A...
router.get('/tatkal-status', (req, res) => {
  const classCode = String(req.query.classCode || 'SL').toUpperCase().trim();
  const isAcClass = ['1A', '2A', '3A', '3E', 'CC', 'EC', 'EA'].includes(classCode);
  const openHourIST = isAcClass ? 10 : 11;
  const now = new Date();
  const istNow = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const currentHour = istNow.getUTCHours();
  const currentMinute = istNow.getUTCMinutes();
  const isOpen = currentHour >= openHourIST;
  const opensAtLabel = isAcClass ? '10:00 AM IST' : '11:00 AM IST';

  res.json({
    success: true,
    classCode,
    classGroup: isAcClass ? 'AC' : 'SL',
    openHourIST,
    opensAtLabel,
    currentISTTime: `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')} IST`,
    isOpen,
    message: isOpen
      ? `Tatkal ${isAcClass ? 'AC' : 'Sleeper/Non-AC'} booking is OPEN (${opensAtLabel} onwards).`
      : `Tatkal ${isAcClass ? 'AC' : 'Sleeper/Non-AC'} booking opens at ${opensAtLabel}.`
  });
});

// 2. GET /api/trains/:trainNumber/schedule
router.get('/:trainNumber/schedule', (req, res) => controller.getTrainSchedule(req, res));

// 3. POST /api/trains/confirm-booking - Commits booking to SQLite DB, creates PNR
router.post('/confirm-booking', (req, res) => controller.confirmTrainBooking(req, res));

// 4. POST /api/trains/cancel-ticket - Cancels booking in DB, updates status to Cancelled & refunds
router.post('/cancel-ticket', (req, res) => controller.cancelTrainTicket(req, res));

// 5. GET /api/trains/live/:trainNumber - Live NTES GPS tracking
router.get('/live/:trainNumber', (req, res) => controller.getLiveStatus(req, res));

export default router;
