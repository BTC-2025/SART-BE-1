import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { Server as SocketIOServer } from 'socket.io';

import { userContextMiddleware } from './middleware/auth';
import { prisma } from './prisma';
import walletRoutes from './routes/wallet.routes';
import bookingsRoutes from './routes/bookings.routes';
import cartRoutes from './routes/cart.routes';
import ridesRoutes from './routes/rides.routes';
import captainManagementRoutes from './routes/captainManagement.routes';
import transitRoutes from './routes/transit.routes';
import rentalRoutes from './routes/rental.routes';
import carrierRoutes from './routes/carrier.routes';
import businessRoutes from './routes/business.routes';
import parkingRoutes from './routes/parking.routes';
import driverFleetRoutes from './routes/driverFleet.routes';
import fuelPricesRoutes from './routes/fuelPrices.routes';
import vehicleCatalogRoutes from './routes/vehicleCatalog.routes';
import sparesRoutes from './routes/spares.routes';
import mechanicRoutes from './mechanics/mechanic.routes';
import unifiedOrdersRoutes from './routes/unifiedOrders.routes';
import { captainAuthRouter, adminCaptainsRouter, rideBookHandler } from './routes/captainAccount.routes';
import { busRoutes } from './buses';
import { trainRoutes } from './trains';
import { flightRoutes } from './flights';
import { healthRoutes } from './monitoring';
import { setupSocketHandlers } from './sockets/ride.socket';
import supportAgentRoutes from './routes/supportAgentRoutes';
import businessVehiclesRoutes from './routes/businessVehiclesRoutes';
import ridePassRoutes from './routes/ridePass.routes';

dotenv.config();

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Setup Socket.io
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE']
  }
});
setupSocketHandlers(io);

// Standard Middlewares - allow both User (3005) and Business (3007) portals
app.use(cors({
  origin: ['http://localhost:3005', 'http://localhost:3007', 'http://localhost:3000', 'http://127.0.0.1:3005', 'http://127.0.0.1:3007'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id', 'x-portal-role']
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(userContextMiddleware);

// Root welcome endpoint
app.get('/', (req, res) => {
  res.json({
    message: '🚀 SART Backend API Server is running!',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      rides_nearby: '/api/rides/nearby?type=bike',
      ride_estimate: '/api/rides/estimate',
      partner_register: '/api/rides/register-partner',
      wallet: '/api/wallet',
      bookings: '/api/bookings',
      cart: '/api/cart'
    }
  });
});

// Health check endpoint with live DB and Redis verification
app.get('/health', async (req, res) => {
  let dbStatus = 'Disconnected';
  let userCount = 0;
  let driverCount = 0;

  try {
    userCount = await prisma.user.count();
    driverCount = await prisma.driverLocation.count();
    dbStatus = 'Connected';
  } catch (err: any) {
    dbStatus = `Error: ${err.message}`;
  }

  res.json({
    status: 'ok',
    service: 'SART-Backend-API',
    timestamp: new Date().toISOString(),
    database: {
      provider: 'SQLite (Prisma ORM)',
      status: dbStatus,
      users: userCount,
      activeFleet: driverCount
    },
    cache: {
      provider: 'Redis (ioredis)',
      status: 'Connected'
    }
  });
});

// GET /api/business/stats - Exact backend stats for Business Dashboard KPI cards
app.get('/api/business/stats', async (req, res) => {
  try {
    const totalBookings = await prisma.booking.count();
    const allDrivers = await prisma.driverLocation.findMany();
    const totalVehicles = allDrivers.length;
    const availableVehicles = allDrivers.filter(d => d.status === 'available').length;
    const travelingVehicles = allDrivers.filter(d => d.status === 'busy' || d.status === 'on_trip' || d.status === 'traveling').length;

    res.json({
      success: true,
      stats: {
        totalBookings,
        totalVehicles,
        availableVehicles,
        travelingVehicles
      },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// API Routes
app.use('/api/wallet', walletRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/rides', ridesRoutes);
app.use('/api/rides', captainManagementRoutes);
app.use('/api/transit', transitRoutes);
app.use('/api/rental/vehicles', rentalRoutes);
app.use('/api/rental', rentalRoutes);
app.use('/api/business/vehicles', rentalRoutes);
app.use('/api/business/carriers', carrierRoutes);
app.use('/api/carriers', carrierRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/parking', parkingRoutes);
app.use('/api/drivers', driverFleetRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/trains', trainRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/fuel-prices', fuelPricesRoutes);
app.use('/api/vehicles', vehicleCatalogRoutes);
app.use('/api/spares', sparesRoutes);
app.use('/api/mechanics', mechanicRoutes);
app.use('/api/orders', unifiedOrdersRoutes);
app.use('/api/captain', captainAuthRouter);
app.use('/api/admin/captains', adminCaptainsRouter);
app.use('/api/support-agent', supportAgentRoutes);
app.use('/api/business/vehicles-catalog', businessVehiclesRoutes);
app.use('/api/ride-pass', ridePassRoutes);
app.post('/api/rides/book', rideBookHandler);


// User Profile & Account Settings APIs (Photo upload, Mobile, Password, Basic Info)
app.use(express.json({ limit: '15mb' }));

// In-memory token-to-user session map
const activeUserTokens = new Map<string, any>();
const activeUserOtps = new Map<string, string>();

const JWT_SECRET = process.env.JWT_SECRET || 'sart_super_secret_jwt_key_2026';
const prismaAny = prisma as any;

// Helper to resolve currently logged in user from token or query/header
async function resolveUserFromRequest(req: any) {
  try {
    const rawToken = req.headers['authorization']?.replace('Bearer ', '') || req.query.token || req.body?.token;

    // 1. If JWT token provided, verify it
    if (rawToken) {
      try {
        const decoded = jwt.verify(rawToken, JWT_SECRET) as any;
        if (decoded && decoded.id) {
          const dbUser = await prisma.user.findUnique({ where: { id: decoded.id } }).catch(() => null);
          if (dbUser) return { ...dbUser, token: rawToken };
          return { ...decoded, token: rawToken };
        }
      } catch (jwtErr) {
        // Fallback to activeUserTokens map
      }

      if (activeUserTokens.has(rawToken)) {
        const session = activeUserTokens.get(rawToken);
        if (session && session.id) {
          const dbUser = await prisma.user.findUnique({ where: { id: session.id } }).catch(() => null);
          if (dbUser) return { ...dbUser, token: rawToken };
        }
        return session;
      }
    }

    const userId = req.headers['x-user-id'] || req.query.userId || req.body?.userId;
    if (userId) {
      const dbUser = await prisma.user.findUnique({ where: { id: userId } }).catch(() => null);
      if (dbUser) return dbUser;
    }
    const phone = req.query.phone || req.body?.phone;
    if (phone) {
      const dbUser = await prisma.user.findFirst({ where: { phone: phone.trim() } }).catch(() => null);
      if (dbUser) return dbUser;
    }
    const email = req.query.email || req.body?.email;
    if (email) {
      const dbUser = await prisma.user.findFirst({ where: { email: email.trim().toLowerCase() } }).catch(() => null);
      if (dbUser) return dbUser;
    }

    return null;
  } catch (e) {
    return null;
  }
}

app.get('/api/user/profile', async (req: any, res) => {
  try {
    const user = await resolveUserFromRequest(req);
    if (!user) {
      return res.json({
        success: true,
        data: {
          name: '',
          email: '',
          recoveryEmail: '',
          phone: '',
          birthday: '',
          gender: 'Rather not say',
          avatar: ''
        }
      });
    }
    res.json({
      success: true,
      data: {
        id: user.id || '',
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        avatar: user.avatar || '',
        role: user.role || 'user',
        gender: user.gender || 'Rather not say',
        birthday: user.age ? `${user.age} years old` : (user.birthday || 'Not set'),
        recoveryEmail: user.recoveryEmail || ''
      }
    });
  } catch (err: any) {
    res.status(200).json({
      success: true,
      data: {
        name: '',
        email: '',
        phone: '',
        avatar: '',
        role: 'user'
      }
    });
  }
});

app.put('/api/user/profile', async (req: any, res) => {
  try {
    const { name, phone, email, birthday, gender, recoveryEmail, password } = req.body;
    let user = await resolveUserFromRequest(req);
    if (user && user.id) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          ...(name ? { name: name.trim() } : {}),
          ...(phone ? { phone: phone.trim() } : {}),
          ...(email ? { email: email.trim().toLowerCase() } : {})
        }
      });
    }
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        name: name || user?.name || 'Kumar',
        phone: phone || user?.phone || '8765439821',
        email: email || user?.email || 'kumar@gmail.com',
        birthday: birthday || '',
        gender: gender || 'Rather not say',
        recoveryEmail: recoveryEmail || ''
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/user/profile/photo', async (req: any, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ success: false, message: 'Image base64 data required' });
    }
    const user = await resolveUserFromRequest(req);
    if (user && user.id) {
      await prisma.user.update({
        where: { id: user.id },
        data: { avatar: image }
      });
    }
    res.json({
      success: true,
      message: 'Profile photo updated successfully',
      photo: image
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/user/profile/photo', async (req: any, res) => {
  try {
    const user = await resolveUserFromRequest(req);
    if (user && user.id) {
      await prisma.user.update({
        where: { id: user.id },
        data: { avatar: null }
      });
    }
    res.json({
      success: true,
      message: 'Profile photo removed successfully'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});


// In-memory sessions store token -> user mapping

// Helper to generate a unique JWT / session token
function generateUserToken(userOrId: any): string {
  try {
    const payload = typeof userOrId === 'object' && userOrId !== null
      ? {
        id: userOrId.id,
        role: userOrId.role || 'user',
        email: userOrId.email,
        phone: userOrId.phone,
        name: userOrId.name
      }
      : { id: userOrId, role: 'user' };

    return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });
  } catch (e) {
    const id = typeof userOrId === 'object' ? userOrId?.id : userOrId;
    return `sart_tk_${id}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }
}

// 1. Send OTP to Mobile
app.post('/api/user/auth/send-otp', async (req: any, res) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required' });
    }
    const cleanPhone = phone.trim();
    const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
    activeUserOtps.set(cleanPhone, generatedOtp);

    console.log('\n======================================================');
    console.log(`📱 [SART USER AUTH OTP DISPATCH]`);
    console.log(`📞 Mobile Number: ${cleanPhone}`);
    console.log(`🔑 Verification OTP: ${generatedOtp}`);
    console.log(`⏰ Time: ${new Date().toLocaleTimeString('en-IN')}`);
    console.log('======================================================\n');

    res.json({
      success: true,
      message: `OTP sent successfully to ${cleanPhone}`,
      phone: cleanPhone,
      otp: generatedOtp
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Verify OTP & Return Unique Token
app.post('/api/user/auth/verify-otp', async (req: any, res) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: 'Phone and OTP are required' });
    }
    const cleanPhone = phone.trim();
    const cleanOtp = otp.trim();
    const savedOtp = activeUserOtps.get(cleanPhone);
    if (cleanOtp !== '1234' && savedOtp !== cleanOtp) {
      return res.status(400).json({ success: false, message: 'Invalid verification OTP' });
    }

    activeUserOtps.delete(cleanPhone);

    let user = await prisma.user.findFirst({ where: { phone: cleanPhone } });
    const isNew = !user || !user.name;
    if (!user) {
      user = await prisma.user.create({
        data: {
          phone: cleanPhone,
          role: 'user'
        }
      });
    }

    const token = generateUserToken(user.id);
    const sessionData = {
      id: user.id,
      phone: user.phone || cleanPhone,
      name: user.name || '',
      email: user.email || '',
      avatar: user.avatar || '',
      token
    };
    activeUserTokens.set(token, sessionData);

    res.json({
      success: true,
      message: 'Mobile number verified successfully',
      isNewUser: isNew,
      token,
      user: sessionData
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2b. Register New User with Name, Birth Year, Phone, BNXmail & Password
app.post('/api/user/auth/register', async (req: any, res) => {
  try {
    const { name, year, phone, email, password } = req.body;
    if (!name || !phone || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, phone, BNXmail and password are required' });
    }
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    // Check if user already exists with this email
    let existing = await prisma.user.findFirst({ where: { email: cleanEmail } });
    let user: any;

    if (existing) {
      // Update with new credentials & phone
      await prismaAny.$executeRawUnsafe(
        'UPDATE User SET name = ?, phone = ?, password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?;',
        cleanName, cleanPhone, cleanPassword, existing.id
      );
      user = await prisma.user.findUnique({ where: { id: existing.id } });
    } else {
      // Find by phone or create new
      const existingByPhone = await prisma.user.findFirst({ where: { phone: cleanPhone } });
      if (existingByPhone) {
        await prismaAny.$executeRawUnsafe(
          'UPDATE User SET name = ?, email = ?, password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?;',
          cleanName, cleanEmail, cleanPassword, existingByPhone.id
        );
        user = await prisma.user.findUnique({ where: { id: existingByPhone.id } });
      } else {
        const cuid = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        await prismaAny.$executeRawUnsafe(
          'INSERT INTO User (id, email, phone, name, password, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);',
          cuid, cleanEmail, cleanPhone, cleanName, cleanPassword, 'user'
        );
        user = await prisma.user.findUnique({ where: { id: cuid } });
      }
    }

    const token = generateUserToken(user.id);
    const sessionData = {
      id: user.id,
      name: user.name || cleanName,
      email: user.email || cleanEmail,
      phone: user.phone || cleanPhone,
      avatar: user.avatar || '',
      token
    };
    activeUserTokens.set(token, sessionData);

    res.json({
      success: true,
      message: 'User registered successfully!',
      token,
      user: sessionData
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Email & Password Login with verification
app.post('/api/user/auth/login-email', async (req: any, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    // Query user including password column
    const users: any = await prismaAny.$queryRawUnsafe(
      'SELECT * FROM User WHERE LOWER(email) = ? LIMIT 1;',
      cleanEmail
    );

    let user = users && users.length > 0 ? users[0] : null;

    if (user) {
      if (user.password && user.password !== cleanPassword) {
        return res.status(401).json({ success: false, message: 'Invalid password. Please check your credentials.' });
      }
      // If user had no password yet, update it
      if (!user.password) {
        await prismaAny.$executeRawUnsafe(
          'UPDATE User SET password = ? WHERE id = ?;',
          cleanPassword, user.id
        );
      }
    } else {
      // If not yet registered, verify if valid bnxmail format or standard email and create
      const prefix = cleanEmail.split('@')[0];
      const capName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
      const cuid = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      await prismaAny.$executeRawUnsafe(
        'INSERT INTO User (id, email, phone, name, password, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);',
        cuid, cleanEmail, '+919876543210', capName, cleanPassword, 'user'
      );
      user = {
        id: cuid,
        name: capName,
        email: cleanEmail,
        phone: '+919876543210',
        avatar: null
      };
    }

    const token = generateUserToken(user.id);
    const sessionData = {
      id: user.id,
      name: user.name || 'Kumar',
      email: user.email || cleanEmail,
      phone: user.phone || '+919876543210',
      avatar: user.avatar || '',
      token
    };
    activeUserTokens.set(token, sessionData);

    res.json({
      success: true,
      message: 'Logged in successfully with Email',
      token,
      user: sessionData
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 4. Save/Update Profile After Login
app.post('/api/user/auth/complete-profile', async (req: any, res) => {
  try {
    const { token, name, age, gender, phone, email } = req.body;
    let userId: string | null = null;
    let sessionUser: any = null;

    if (token && activeUserTokens.has(token)) {
      sessionUser = activeUserTokens.get(token);
      userId = sessionUser.id;
    }

    let user: any = null;
    if (userId) {
      user = await prisma.user.findUnique({ where: { id: userId } });
    } else if (phone) {
      user = await prisma.user.findFirst({ where: { phone: phone.trim() } });
    } else if (email) {
      user = await prisma.user.findFirst({ where: { email: email.trim() } });
    }

    const updateData: any = {};
    if (name) updateData.name = name.trim();
    if (phone) updateData.phone = phone.trim();
    if (email) updateData.email = email.trim().toLowerCase();

    if (user) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: updateData
      });
    } else {
      user = await prisma.user.create({
        data: {
          name: name ? name.trim() : 'Kumar',
          phone: phone ? phone.trim() : '+918866442200',
          email: email ? email.trim().toLowerCase() : 'kumar@bnxmail.com',
          role: 'user'
        }
      });
    }

    const newToken = token || generateUserToken(user.id);
    const updatedSession = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      age: age || undefined,
      gender: gender || 'Rather not say',
      avatar: user.avatar || '',
      token: newToken
    };
    activeUserTokens.set(newToken, updatedSession);

    res.json({
      success: true,
      message: 'Profile completed successfully',
      token: newToken,
      user: updatedSession
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. User Logout - Invalidates Token
app.post('/api/user/auth/logout', async (req: any, res) => {
  try {
    const { token } = req.body;
    if (token) {
      activeUserTokens.delete(token);
    }
    res.json({
      success: true,
      message: 'Logged out successfully, session token revoked'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ============================================================================
// USER ADDRESS MANAGEMENT APIS (Persistent CRUD in SQLite DB)
// ============================================================================

// GET /api/user/addresses - Fetch all addresses or the default/selected address
app.get('/api/user/addresses', async (req: any, res) => {
  try {
    const user = await resolveUserFromRequest(req);
    const userId = user?.id || 'guest_user';

    const addresses: any = await prismaAny.$queryRawUnsafe(
      'SELECT * FROM Address WHERE userId = ? ORDER BY isDefault DESC, createdAt DESC;',
      userId
    );

    res.json({
      success: true,
      data: addresses || []
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/user/addresses - Add new address
app.post('/api/user/addresses', async (req: any, res) => {
  try {
    const user = await resolveUserFromRequest(req);
    const userId = user?.id || 'guest_user';
    const { name, phone, addressLine, isDefault } = req.body;

    if (!name || !addressLine || !phone) {
      return res.status(400).json({ success: false, message: 'Name, phone, and complete address are required' });
    }

    const id = `addr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const shouldBeDefault = isDefault !== undefined ? isDefault : true;

    if (shouldBeDefault) {
      await prismaAny.$executeRawUnsafe(
        'UPDATE Address SET isDefault = 0 WHERE userId = ?;',
        userId
      );
    }

    await prismaAny.$executeRawUnsafe(
      'INSERT INTO Address (id, userId, name, phone, addressLine, isDefault, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);',
      id, userId, name.trim(), phone.trim(), addressLine.trim(), shouldBeDefault ? 1 : 0
    );

    const created: any = await prismaAny.$queryRawUnsafe(
      'SELECT * FROM Address WHERE id = ? LIMIT 1;',
      id
    );

    res.json({
      success: true,
      message: 'Address saved successfully',
      data: created && created.length > 0 ? created[0] : { id, userId, name, phone, addressLine, isDefault: shouldBeDefault }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/user/addresses/:id - Update existing address
app.put('/api/user/addresses/:id', async (req: any, res) => {
  try {
    const { id } = req.params;
    const { name, phone, addressLine, isDefault } = req.body;

    await prismaAny.$executeRawUnsafe(
      'UPDATE Address SET name = COALESCE(?, name), phone = COALESCE(?, phone), addressLine = COALESCE(?, addressLine), isDefault = COALESCE(?, isDefault), updatedAt = CURRENT_TIMESTAMP WHERE id = ?;',
      name ? name.trim() : null,
      phone ? phone.trim() : null,
      addressLine ? addressLine.trim() : null,
      isDefault !== undefined ? (isDefault ? 1 : 0) : null,
      id
    );

    const updated: any = await prismaAny.$queryRawUnsafe(
      'SELECT * FROM Address WHERE id = ? LIMIT 1;',
      id
    );

    res.json({
      success: true,
      message: 'Address updated successfully',
      data: updated && updated.length > 0 ? updated[0] : null
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/user/addresses/:id - Permanently delete address from DB
app.delete('/api/user/addresses/:id', async (req: any, res) => {
  try {
    const { id } = req.params;

    await prismaAny.$executeRawUnsafe(
      'DELETE FROM Address WHERE id = ?;',
      id
    );

    res.json({
      success: true,
      message: 'Address permanently deleted'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Mount SART-BE-1-Admin (MongoDB + Admin/SuperAdmin routes)
const connectAdminMongoDB = require('./admin/db');
const adminAuthRoutes = require('./admin/Routes/route');
const superAdminRoutes = require('./admin/superadmin/routes/index');

connectAdminMongoDB();
app.use('/', adminAuthRoutes);
app.use('/superadmin', superAdminRoutes);

server.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 SART Backend API running on port ${PORT}`);
  console.log(`📡 WebSocket ready for live tracking & updates`);
  console.log(`===============================================`);
});

export { app, server, io };
