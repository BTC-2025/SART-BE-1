import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { SupportTicket } from '../models/SupportTicket';
import { SupportComplaint } from '../models/SupportComplaint';

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'sart-support-secret-key';

export interface SupportAuthRequest extends Request {
  supportUser?: { id: string; name: string; email: string; role: string };
}

export const requireSupportAgent = (
  req: SupportAuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const role = String(decoded?.role || '').toLowerCase();
    if (!['support_agent', 'admin', 'superadmin'].includes(role)) {
      return res.status(403).json({ success: false, message: 'Support Agent access required' });
    }
    req.supportUser = {
      id: decoded.id || 'support-1',
      name: decoded.name || 'Support Agent',
      email: decoded.email || 'support@sart.com',
      role,
    };
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

const emitSupportEvent = (req: Request, event: string, payload: any) => {
  const io = req.app.get('io');
  if (io) {
    io.emit(event, payload);
  }
};

// Support Agent login (issues JWT with role: 'support_agent')
router.post('/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }
  // Default support agent credentials or any @sart.com support account
  if (
    (cleanEmail === 'support@sart.com' && password === 'Support@2026') ||
    (cleanEmail === 'agent@sart.com' && password === 'Agent@2026')
  ) {
    const user = {
      id: 'support-agent-1',
      name: cleanEmail === 'support@sart.com' ? 'SART Support Agent' : 'Support Specialist',
      email: cleanEmail,
      role: 'support_agent',
    };
    const token = jwt.sign(user, JWT_SECRET, { expiresIn: '1d' });
    return res.json({ success: true, token, user });
  }
  return res.status(401).json({ success: false, message: 'Invalid support agent credentials' });
});

// Public / Customer / Business endpoint to create a new support ticket
router.post('/tickets', async (req: Request, res: Response) => {
  try {
    const {
      requesterType = 'customer',
      requesterName,
      requesterEmail = '',
      requesterPhone = '',
      serviceCategory = 'General',
      referenceId = '',
      subject,
      message,
      priority = 'Medium',
    } = req.body || {};

    if (!requesterName || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'requesterName, subject, and message are required',
      });
    }

    const ticketNumber = `TKT-${Date.now().toString().slice(-6)}`;
    const ticket = await SupportTicket.create({
      ticketNumber,
      requesterType: requesterType === 'business' ? 'business' : 'customer',
      requesterName,
      requesterEmail,
      requesterPhone,
      serviceCategory,
      referenceId,
      subject,
      priority,
      status: 'New',
      messages: [
        {
          senderRole: requesterType === 'business' ? 'business' : 'customer',
          senderName: requesterName,
          text: message,
          isInternalNote: false,
          createdAt: new Date(),
        },
      ],
    });

    emitSupportEvent(req, 'support:ticket_created', ticket);
    return res.status(201).json({ success: true, ticket });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// List & filter tickets
router.get('/tickets', requireSupportAgent, async (req: SupportAuthRequest, res: Response) => {
  try {
    const { requesterType, status, serviceCategory, search } = req.query as Record<string, string>;
    const filter: any = {};
    if (requesterType && requesterType !== 'all') filter.requesterType = requesterType;
    if (status && status !== 'All') filter.status = status;
    if (serviceCategory && serviceCategory !== 'All') filter.serviceCategory = serviceCategory;
    if (search && search.trim()) {
      const rx = new RegExp(search.trim(), 'i');
      filter.$or = [
        { ticketNumber: rx },
        { requesterName: rx },
        { subject: rx },
        { referenceId: rx },
      ];
    }

    const tickets = await SupportTicket.find(filter).sort({ updatedAt: -1 }).lean();
    return res.json({ success: true, tickets });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Reply or add internal note to a ticket
router.post('/tickets/:id/reply', requireSupportAgent, async (req: SupportAuthRequest, res: Response) => {
  try {
    const { text, isInternalNote = false, senderRole } = req.body || {};
    if (!text || !String(text).trim()) {
      return res.status(400).json({ success: false, message: 'Message text is required' });
    }

    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    const msg = {
      senderRole: senderRole || 'support_agent',
      senderName: req.supportUser?.name || 'Support Agent',
      text: String(text).trim(),
      isInternalNote: Boolean(isInternalNote),
      createdAt: new Date(),
    };

    ticket.messages.push(msg as any);
    if (!isInternalNote && ticket.status === 'New') {
      ticket.status = 'In Progress';
    }
    await ticket.save();

    emitSupportEvent(req, 'support:message', {
      ticketId: ticket._id,
      message: msg,
      status: ticket.status,
    });

    return res.json({ success: true, ticket, message: msg });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Update ticket status / priority
router.patch('/tickets/:id', requireSupportAgent, async (req: SupportAuthRequest, res: Response) => {
  try {
    const { status, priority } = req.body || {};
    const update: any = {};
    if (status) update.status = status;
    if (priority) update.priority = priority;

    const ticket = await SupportTicket.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }

    emitSupportEvent(req, 'support:ticket_updated', ticket);
    return res.json({ success: true, ticket });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// List complaints raised by support agents
router.get('/complaints', requireSupportAgent, async (_req: SupportAuthRequest, res: Response) => {
  try {
    const complaints = await SupportComplaint.find().sort({ createdAt: -1 }).lean();
    return res.json({ success: true, complaints });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Create a formal complaint / escalation
router.post('/complaints', requireSupportAgent, async (req: SupportAuthRequest, res: Response) => {
  try {
    const {
      ticketId = '',
      ticketNumber = '',
      category = 'System Error',
      severity = 'Medium',
      title,
      description,
    } = req.body || {};

    if (!title || !description) {
      return res.status(400).json({ success: false, message: 'Title and description are required' });
    }

    const complaintNumber = `CMP-${Date.now().toString().slice(-6)}`;
    const complaint = await SupportComplaint.create({
      complaintNumber,
      ticketId,
      ticketNumber,
      category,
      severity,
      title,
      description,
      raisedBy: req.supportUser?.name || 'Support Agent',
      status: 'Submitted',
    });

    emitSupportEvent(req, 'support:complaint_created', complaint);
    return res.status(201).json({ success: true, complaint });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
