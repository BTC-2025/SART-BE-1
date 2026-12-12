import mongoose, { Schema, Document } from 'mongoose';

export interface ISupportComplaint extends Document {
  complaintNumber: string;
  ticketId?: string;
  ticketNumber?: string;
  category: 'System Error' | 'Vendor/Driver Issue' | 'Payment Bug' | 'User Complaint' | 'Other';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  title: string;
  description: string;
  raisedBy: string;
  status: 'Submitted' | 'Under Review' | 'Resolved';
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SupportComplaintSchema = new Schema<ISupportComplaint>(
  {
    complaintNumber: { type: String, required: true, unique: true },
    ticketId: { type: String, default: '' },
    ticketNumber: { type: String, default: '' },
    category: {
      type: String,
      enum: ['System Error', 'Vendor/Driver Issue', 'Payment Bug', 'User Complaint', 'Other'],
      default: 'System Error',
    },
    severity: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    raisedBy: { type: String, default: 'Support Agent' },
    status: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Resolved'],
      default: 'Submitted',
    },
    adminNotes: { type: String, default: '' },
  },
  { timestamps: true, collection: 'supportComplaints' }
);

export const SupportComplaint =
  mongoose.models.SupportComplaint ||
  mongoose.model<ISupportComplaint>('SupportComplaint', SupportComplaintSchema);
