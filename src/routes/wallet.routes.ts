import { Router, Response } from 'express';
import { prisma } from '../prisma';
import { AuthenticatedRequest } from '../middleware/auth';

const router = Router();

// GET /api/wallet - Get wallet details and recent transactions
router.get('/', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId!;
    let wallet = await prisma.wallet.findUnique({
      where: { userId }
    });

    if (!wallet) {
      wallet = await prisma.wallet.create({
        data: {
          userId,
          balance: 15000.0,
          points: 2450,
          cashback: 350.0
        }
      });
    }

    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 20
    });

    res.json({
      success: true,
      data: {
        wallet,
        transactions
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/wallet/topup - Deposit/add funds to wallet
router.post('/topup', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { amount, title = 'Wallet Top-up' } = req.body;

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    const updatedWallet = await prisma.wallet.upsert({
      where: { userId },
      update: { balance: { increment: numAmount } },
      create: { userId, balance: numAmount }
    });

    const tx = await prisma.transaction.create({
      data: {
        userId,
        title,
        amount: numAmount,
        isCredit: true,
        category: 'Deposit',
        status: 'Success'
      }
    });

    res.json({
      success: true,
      data: {
        wallet: updatedWallet,
        transaction: tx
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});


// POST /api/wallet/withdraw - Captain withdraws earnings to bank / UPI
router.post('/withdraw', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      amount,
      phone,
      captainId,
      name,
      paymentMethod = 'UPI',
      upiId,
      bankAccountNumber,
      accountNumber,
      ifscCode,
      ifsc,
    } = req.body;
    const resolvedAccount = String(bankAccountNumber || accountNumber || '').trim();
    const resolvedIfsc = String(ifscCode || ifsc || '').trim().toUpperCase();
    const numAmount = Number(amount);

    if (!numAmount || numAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Please enter a valid withdrawal amount greater than 0.' });
    }

    // Resolve captain user
    let user = null;
    const cleanPhone = phone ? String(phone).replace(/\D/g, '') : '';
    if (captainId) {
      user = await prisma.user.findUnique({ where: { id: String(captainId) } });
    }
    if (!user && cleanPhone) {
      user = await prisma.user.findFirst({
        where: {
          phone: { contains: cleanPhone }
        }
      });
    }
    if (!user && captainId) {
      user = await prisma.user.create({
        data: {
          id: String(captainId),
          name: name || 'SART Captain',
          role: 'driver',
          wallet: { create: { balance: 0, points: 0, cashback: 0 } },
        },
      });
    }
    if (!user && req.userId) {
      user = await prisma.user.findUnique({ where: { id: req.userId } });
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'Captain account not found for withdrawal.' });
    }

    // Get current wallet
    let wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet || wallet.balance < numAmount) {
      return res.status(400).json({
        success: false,
        message: `Insufficient wallet balance. Available: ₹${wallet ? wallet.balance : 0}, requested: ₹${numAmount}`
      });
    }

    // Deduct balance from wallet
    const updatedWallet = await prisma.wallet.update({
      where: { userId: user.id },
      data: {
        balance: wallet.balance - numAmount
      }
    });

    // Record withdrawal transaction
    const destinationDesc =
      paymentMethod === 'UPI'
        ? `UPI (${upiId || 'Linked UPI'})`
        : `Bank A/C (XXXX${resolvedAccount ? resolvedAccount.slice(-4) : '0000'}${resolvedIfsc ? ` • ${resolvedIfsc}` : ''})`;
    const tx = await prisma.transaction.create({
      data: {
        userId: user.id,
        title: `Withdrawal to ${destinationDesc}`,
        amount: numAmount,
        isCredit: false,
        category: 'Withdrawal',
        status: 'Success'
      }
    });

    res.json({
      success: true,
      message: `₹${numAmount} successfully withdrawn to ${destinationDesc}!`,
      data: {
        wallet: updatedWallet,
        transaction: { ...tx, captainId: user.id }
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/wallet/captain - Get dedicated captain wallet & transaction history
router.get('/captain', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const queryPhone = req.query.phone ? String(req.query.phone).replace(/\D/g, '') : '';
    const queryCaptainId = req.query.captainId ? String(req.query.captainId) : '';
    const queryName = req.query.name ? String(req.query.name).trim().toLowerCase() : '';

    let user = null;
    if (queryCaptainId) {
      user = await prisma.user.findUnique({ where: { id: queryCaptainId } });
    }
    if (!user && queryPhone) {
      user = await prisma.user.findFirst({
        where: {
          phone: { contains: queryPhone }
        }
      });
    }
    if (!user && queryCaptainId) {
      user = await prisma.user.create({
        data: {
          id: queryCaptainId,
          name: req.query.name ? String(req.query.name) : 'SART Captain',
          role: 'driver',
          wallet: { create: { balance: 0, points: 0, cashback: 0 } },
        },
      });
    }
    if (!user && req.userId) {
      user = await prisma.user.findUnique({ where: { id: req.userId } });
    }

    if (!user) {
      return res.json({
        success: true,
        data: {
          wallet: { balance: 0, points: 0, cashback: 0 },
          transactions: []
        }
      });
    }

    let wallet = await prisma.wallet.findUnique({ where: { userId: user.id } });
    if (!wallet) {
      wallet = await prisma.wallet.create({
        data: {
          userId: user.id,
          balance: 0,
          points: 0,
          cashback: 0
        }
      });
    }

    const transactions = await prisma.transaction.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
      take: 50
    });

    // Sync wallet balance from completed ride earnings if wallet is empty with no prior withdrawals
    if (wallet.balance === 0 && transactions.length === 0 && (queryPhone || queryCaptainId || queryName)) {
      const completed = await prisma.booking.findMany({
        where: { type: 'ride', status: 'Completed' },
      });
      let earnedTotal = 0;
      for (const b of completed) {
        let extra: any = {};
        try {
          if (b.extraData) extra = JSON.parse(b.extraData);
        } catch {
          /* ignore */
        }
        const bPhone = extra.captainPhone ? String(extra.captainPhone).replace(/\D/g, '') : '';
        const bId = extra.captainId ? String(extra.captainId) : '';
        const bName = extra.captainName ? String(extra.captainName).trim().toLowerCase() : '';
        const matches =
          (queryPhone && bPhone && (bPhone.includes(queryPhone) || queryPhone.includes(bPhone))) ||
          (queryCaptainId && bId && bId === queryCaptainId) ||
          (queryName && bName && bName.includes(queryName));
        if (matches) {
          earnedTotal += Number(extra.earnedAmount || (b.cost + (extra.bonus || 10)));
        }
      }
      if (earnedTotal > 0) {
        wallet = await prisma.wallet.update({
          where: { userId: user.id },
          data: { balance: earnedTotal },
        });
      }
    }

    res.json({
      success: true,
      data: {
        wallet,
        transactions
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;

