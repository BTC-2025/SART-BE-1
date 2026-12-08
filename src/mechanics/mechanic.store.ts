import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface MechanicVendor {
  id: string;
  shopName: string;
  ownerName: string;
  location: string;
  mobile: string;
  alternateMobile?: string;
  establishedYear: string;
  gstNumber?: string;
  noGst: boolean;
  otp?: string;
  otpExpiresAt?: number;
  token?: string;
  verified: boolean;
  createdAt: string;
}

export interface MechanicServiceItem {
  id: string;
  vendorId: string;
  shopName: string;
  serviceName: string;
  vehicleType: string;
  price: number;
  duration: string;
  description: string;
  createdAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const VENDORS_FILE = path.join(DATA_DIR, 'mechanics.json');
const SERVICES_FILE = path.join(DATA_DIR, 'mechanic-services.json');

function ensureFile(filePath: string) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify([], null, 2), 'utf-8');
}

export function readMechanicVendors(): MechanicVendor[] {
  try {
    ensureFile(VENDORS_FILE);
    const parsed = JSON.parse(fs.readFileSync(VENDORS_FILE, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeMechanicVendors(vendors: MechanicVendor[]): void {
  ensureFile(VENDORS_FILE);
  fs.writeFileSync(VENDORS_FILE, JSON.stringify(vendors, null, 2), 'utf-8');
}

export function readMechanicServices(): MechanicServiceItem[] {
  try {
    ensureFile(SERVICES_FILE);
    const parsed = JSON.parse(fs.readFileSync(SERVICES_FILE, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeMechanicServices(services: MechanicServiceItem[]): void {
  ensureFile(SERVICES_FILE);
  fs.writeFileSync(SERVICES_FILE, JSON.stringify(services, null, 2), 'utf-8');
}

export function generateSixDigitOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function generateAuthToken(): string {
  return `mech_${crypto.randomBytes(24).toString('hex')}`;
}

export function findVendorByToken(token: string): MechanicVendor | undefined {
  if (!token) return undefined;
  return readMechanicVendors().find((v) => v.token === token && v.verified);
}
