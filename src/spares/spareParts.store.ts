import fs from 'fs';
import path from 'path';

export interface SparePartItem {
  id: string;
  name: string;
  brand: string;
  vehicleType: 'car' | 'bike';
  compatible: string[];
  categoryId: string;
  systemCategory: string;
  subSystem: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  desc: string;
  image?: string;
  merchantName?: string;
  dispatchType?: string;
  createdAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'spare-parts.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

export function readSpareParts(): SparePartItem[] {
  try {
    ensureDataFile();
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeSpareParts(items: SparePartItem[]): void {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

export function addSparePart(input: Omit<SparePartItem, 'id' | 'createdAt' | 'rating' | 'reviews'> & Partial<Pick<SparePartItem, 'rating' | 'reviews'>>): SparePartItem {
  const items = readSpareParts();
  const newItem: SparePartItem = {
    ...input,
    id: `spare-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    rating: typeof input.rating === 'number' ? input.rating : 4.8,
    reviews: typeof input.reviews === 'number' ? input.reviews : 1,
    createdAt: new Date().toISOString()
  };
  items.unshift(newItem);
  writeSpareParts(items);
  return newItem;
}

export function deleteSparePart(id: string): boolean {
  const items = readSpareParts();
  const filtered = items.filter((item) => item.id !== id);
  if (filtered.length === items.length) return false;
  writeSpareParts(filtered);
  return true;
}

export function updateSparePart(id: string, updates: Partial<SparePartItem>): SparePartItem | null {
  const items = readSpareParts();
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  const updated: SparePartItem = {
    ...items[idx],
    ...updates,
    id: items[idx].id,
    createdAt: items[idx].createdAt
  };
  items[idx] = updated;
  writeSpareParts(items);
  return updated;
}
