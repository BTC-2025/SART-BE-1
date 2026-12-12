import mongoose, { Schema, Document } from 'mongoose';

export interface ISupportMessage {
  senderRole: 'customer' | 'business' | 'support_agent' | 'admin';
  senderName: string;
  text: string;
  isInternalNote: boolean;
  createdAt: Date;
}

export interface ISupportTicket extends Document {
  ticketNumber: string;
  requesterType: 'customer' | 'business';
  requesterName: string;
  requesterEmail?: string;
  requesterPhone?: string;
  serviceCategory: string;
  referenceId?: string;
  subject: string;
  status: 'New' | 'Open' | 'In Progress' | 'Waiting for Reply' | 'Resolved';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  messages: ISupportMessage[];
  assignedAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SupportMessageSchema = new Schema<ISupportMessage>(
  {
    senderRole: {
      type: String,
      enum: ['customer', 'business', 'support_agent', 'admin'],
      required: true,
    },
    senderName: { type: String, required: true },
    text: { type: String, required: true },
    isInternalNote: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const SupportTicketSchema = new Schema<ISupportTicket>(
  {
    ticketNumber: { type: String, required: true, unique: true },
    requesterType: {
      type: String,
      enum: ['customer', 'business'],
      required: true,
      index: true,
    },
    requesterName: { type: String, required: true },
    requesterEmail: { type: String, default: '' },
    requesterPhone: { type: String, default: '' },
    serviceCategory: { type: String, default: 'General' },
    referenceId: { type: String, default: '' },
    subject: { type: String, required: true },
    status: {
      type: String,
      enum: ['New', 'Open', 'In Progress', 'Waiting for Reply', 'Resolved'],
      default: 'New',
      index: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    messages: { type: [SupportMessageSchema], default: [] },
    assignedAgent: { type: String, default: '' },
  },
  { timestamps: true, collection: 'supportTickets' }
);

export const SupportTicket =
  mongoose.models.SupportTicket ||
  mongoose.model<ISupportTicket>('SupportTicket', SupportTicketSchema);
