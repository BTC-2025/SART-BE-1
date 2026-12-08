export type BackendVehicleCategory =
  | 'Car'
  | 'Bike'
  | 'Van'
  | 'Bus'
  | 'Truck'
  | 'Tractor'
  | 'Auto';

export interface BrandCatalogEntry {
  name: string;
  category: string;
  logo: string;
  models: string[];
}

export interface BackendVehicleItem {
  id: string;
  vehicleCategory: BackendVehicleCategory;
  name: string;
  brand: string;
  brandLogo: string;
  model: string;
  year: number;
  variant: string;
  price: string;
  rawPrice: number;
  emi: string;
  kms: number;
  kmsDisplay: string;
  fuel: 'Petrol' | 'Diesel' | 'Electric' | 'CNG';
  transmission: 'Automatic' | 'Manual';
  rto: string;
  rtoState: string;
  bodyType: string;
  ownership: 'First owner' | 'Second owner' | 'Third owner or more';
  sellerType: 'Partner Cars' | 'Direct Owner Cars';
  partnerTag: string;
  saveAmount: string;
  discountNumber: number;
  seats: number;
  seatType: string;
  badges: string[];
  location: string;
  images: string[];
  sellerDetails: {
    name: string;
    phone: string;
    type: string;
    verified: boolean;
    rating: number;
    address: string;
    inspectionScore: string;
  };
  isCertified: boolean;
  isPriceDrop: boolean;
  isLuxury: boolean;
}

export const CAR_BRANDS_BACKEND: Record<string, BrandCatalogEntry> = {
  'Maruti Suzuki': {
    name: 'Maruti Suzuki',
    category: 'popular',
    logo: 'https://www.marutisuzuki.com/adobe/assets/urn:aaid:aem:0798c08c-7f19-4a77-833f-1fa451ee6d44/as/Saber-navigation-car-model.png?width=750&id=1&preferwebp=true',
    models: ['Alto', 'Alto 800', 'Alto K10', 'S-Presso', 'Wagon R', 'Celerio', 'Ignis', 'Swift', 'Baleno', 'Dzire', 'Ciaz', 'Brezza', 'Fronx', 'Grand Vitara', 'Ertiga', 'XL6', 'Eeco', 'Jimny', 'Invicto', 'Omni', 'Ritz', 'SX4', 'Zen Estilo']
  },
  'Hyundai': {
    name: 'Hyundai',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=120&q=80',
    models: ['Santro', 'Eon', 'i10', 'Grand i10', 'Grand i10 Nios', 'i20', 'i20 Active', 'Xcent', 'Aura', 'Verna', 'Elantra', 'Exter', 'Venue', 'Creta', 'Alcazar', 'Tucson', 'Kona Electric', 'Ioniq 5']
  },
  'Tata Motors': {
    name: 'Tata Motors',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Nano', 'Indica', 'Indigo', 'Tiago', 'Tigor', 'Altroz', 'Punch', 'Nexon', 'Curvv', 'Harrier', 'Safari', 'Hexa', 'Zest', 'Bolt', 'Sumo']
  },
  'Mahindra': {
    name: 'Mahindra',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['KUV100', 'TUV300', 'Bolero', 'Bolero Neo', 'XUV300', 'XUV 3XO', 'XUV500', 'XUV700', 'XUV400 EV', 'Scorpio', 'Scorpio-N', 'Scorpio Classic', 'Thar', 'Thar Roxx', 'Marazzo', 'Xylo', 'Alturas G4', 'BE 6', 'XEV 9e']
  },
  'Honda': {
    name: 'Honda',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&w=120&q=80',
    models: ['Brio', 'Jazz', 'Amaze', 'City', 'Civic', 'Accord', 'WR-V', 'BR-V', 'Mobilio', 'Elevate', 'CR-V']
  },
  'Toyota': {
    name: 'Toyota',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1590362891988-f7780470208b?auto=format&fit=crop&w=120&q=80',
    models: ['Etios', 'Etios Liva', 'Glanza', 'Yaris', 'Corolla Altis', 'Camry', 'Urban Cruiser', 'Urban Cruiser Hyryder', 'Taisor', 'Rumion', 'Innova', 'Innova Crysta', 'Innova Hycross', 'Fortuner', 'Hilux', 'Vellfire']
  },
  'Kia': {
    name: 'Kia',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1617469767053-d3b523a0b982?auto=format&fit=crop&w=120&q=80',
    models: ['Sonet', 'Seltos', 'Syros', 'Carens', 'Carnival', 'EV6']
  },
  'Renault': {
    name: 'Renault',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1541348263662-e0c866659c88?auto=format&fit=crop&w=120&q=80',
    models: ['Kwid', 'Triber', 'Kiger', 'Duster', 'Lodgy', 'Pulse', 'Scala', 'Captur']
  },
  'Nissan': {
    name: 'Nissan',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=120&q=80',
    models: ['Micra', 'Sunny', 'Terrano', 'Kicks', 'Magnite', 'X-Trail']
  },
  'Volkswagen': {
    name: 'Volkswagen',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=120&q=80',
    models: ['Polo', 'Ameo', 'Vento', 'Virtus', 'Taigun', 'Tiguan', 'Jetta', 'Passat']
  },
  'Skoda': {
    name: 'Skoda',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1541348263662-e0c866659c88?auto=format&fit=crop&w=120&q=80',
    models: ['Fabia', 'Rapid', 'Slavia', 'Kushaq', 'Kylaq', 'Octavia', 'Superb', 'Kodiaq', 'Yeti']
  },
  'MG (Morris Garages)': {
    name: 'MG (Morris Garages)',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1619682817481-e994891cd1f5?auto=format&fit=crop&w=120&q=80',
    models: ['Comet EV', 'Astor', 'Hector', 'Hector Plus', 'ZS EV', 'Windsor EV', 'Gloster']
  },
  'Citroën': {
    name: 'Citroën',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=120&q=80',
    models: ['C3', 'eC3', 'C3 Aircross', 'Basalt', 'C5 Aircross']
  },
  'Jeep': {
    name: 'Jeep',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Compass', 'Meridian', 'Wrangler', 'Grand Cherokee']
  },
  'Ford': {
    name: 'Ford',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=120&q=80',
    models: ['Figo', 'Aspire', 'Freestyle', 'EcoSport', 'Fiesta', 'Endeavour', 'Ikon']
  },
  'Chevrolet': {
    name: 'Chevrolet',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=120&q=80',
    models: ['Spark', 'Beat', 'Sail', 'Aveo', 'Cruze', 'Enjoy', 'Tavera', 'Captiva']
  },
  'Fiat': {
    name: 'Fiat',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=120&q=80',
    models: ['Punto', 'Linea', 'Avventura']
  },
  'Datsun': {
    name: 'Datsun',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1541348263662-e0c866659c88?auto=format&fit=crop&w=120&q=80',
    models: ['Go', 'Go+', 'Redi-GO']
  },
  'Force Motors': {
    name: 'Force Motors',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Gurkha', 'Trax Cruiser']
  },
  'Isuzu': {
    name: 'Isuzu',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1590362891988-f7780470208b?auto=format&fit=crop&w=120&q=80',
    models: ['D-Max V-Cross', 'MU-X']
  },
  'BYD': {
    name: 'BYD',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1617469767053-d3b523a0b982?auto=format&fit=crop&w=120&q=80',
    models: ['Atto 3', 'Seal', 'eMAX 7 (e6)']
  },
  'Mercedes-Benz': {
    name: 'Mercedes-Benz',
    category: 'luxury',
    logo: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=120&q=80',
    models: ['A-Class', 'B-Class', 'C-Class', 'E-Class', 'S-Class', 'CLA', 'GLA', 'GLC', 'GLE', 'GLS', 'G-Class', 'EQA', 'EQB', 'EQE', 'EQS']
  },
  'BMW': {
    name: 'BMW',
    category: 'luxury',
    logo: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=120&q=80',
    models: ['1 Series', '2 Series', '3 Series', '5 Series', '6 Series GT', '7 Series', 'X1', 'X3', 'X4', 'X5', 'X7', 'Z4', 'iX1', 'i4', 'iX']
  },
  'Audi': {
    name: 'Audi',
    category: 'luxury',
    logo: 'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&w=120&q=80',
    models: ['A3', 'A4', 'A6', 'A8', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'e-tron']
  },
  'Volvo': {
    name: 'Volvo',
    category: 'luxury',
    logo: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=120&q=80',
    models: ['S60', 'S90', 'XC40', 'XC60', 'XC90', 'C40 Recharge']
  },
  'Jaguar': {
    name: 'Jaguar',
    category: 'luxury',
    logo: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=120&q=80',
    models: ['XE', 'XF', 'XJ', 'F-Pace', 'E-Pace', 'I-Pace', 'F-Type']
  },
  'Land Rover': {
    name: 'Land Rover',
    category: 'luxury',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Discovery Sport', 'Range Rover Evoque', 'Range Rover Velar', 'Range Rover Sport', 'Range Rover', 'Defender']
  },
  'Mini': {
    name: 'Mini',
    category: 'luxury',
    logo: 'https://images.unsplash.com/photo-1541348263662-e0c866659c88?auto=format&fit=crop&w=120&q=80',
    models: ['Cooper 3-Door', 'Cooper 5-Door', 'Countryman', 'Convertible']
  },
  'Porsche': {
    name: 'Porsche',
    category: 'luxury',
    logo: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=120&q=80',
    models: ['Macan', 'Cayenne', '911', 'Panamera', 'Taycan']
  },
  'Lexus': {
    name: 'Lexus',
    category: 'luxury',
    logo: 'https://images.unsplash.com/photo-1590362891988-f7780470208b?auto=format&fit=crop&w=120&q=80',
    models: ['ES', 'NX', 'RX', 'LX']
  },
  'Tesla': {
    name: 'Tesla',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1617469767053-d3b523a0b982?auto=format&fit=crop&w=120&q=80',
    models: ['Model 3', 'Model Y', 'Model S', 'Model X', 'Cybertruck']
  }
};

export const BIKE_BRANDS_BACKEND: Record<string, BrandCatalogEntry> = {
  'Hero': {
    name: 'Hero',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['Splendor+', 'Splendor+ XTEC', 'Super Splendor', 'HF Deluxe', 'HF 100', 'Passion+', 'Passion XTEC', 'Glamour', 'Glamour XTEC', 'Xtreme 125R', 'Xtreme 160R', 'Xtreme 200S', 'XPulse 200 4V', 'Karizma XMR', 'Mavrick 440', 'Pleasure+', 'Destini 125', 'Xoom', 'Maestro Edge']
  },
  'Honda': {
    name: 'Honda',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=120&q=80',
    models: ['Shine 100', 'Shine 125', 'SP 125', 'Unicorn', 'SP 160', 'Hornet 2.0', 'CB200X', 'CB300F', 'CB300R', "H'ness CB350", 'CB350RS', 'CB350', 'Activa 6G', 'Activa 125', 'Dio', 'Dio 125', 'Grazia', 'CD 110 Dream', 'Livo']
  },
  'Bajaj': {
    name: 'Bajaj',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=120&q=80',
    models: ['Platina 100', 'Platina 110', 'CT 110X', 'CT 125X', 'Freedom 125 (CNG)', 'Pulsar 125', 'Pulsar 150', 'Pulsar N150', 'Pulsar N160', 'Pulsar NS125', 'Pulsar NS160', 'Pulsar NS200', 'Pulsar RS200', 'Pulsar 220F', 'Pulsar N250', 'Pulsar NS400Z', 'Avenger Street 160', 'Avenger Cruise 220', 'Dominar 250', 'Dominar 400', 'Chetak (Electric)']
  },
  'TVS': {
    name: 'TVS',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=120&q=80',
    models: ['Sport', 'Star City+', 'Radeon', 'Raider 125', 'Apache RTR 160', 'Apache RTR 160 4V', 'Apache RTR 180', 'Apache RTR 200 4V', 'Apache RR 310', 'Apache RTR 310', 'Ronin', 'Jupiter', 'Jupiter 125', 'NTorq 125', 'Scooty Pep+', 'Zest 110', 'XL100', 'iQube (Electric)']
  },
  'Royal Enfield': {
    name: 'Royal Enfield',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=120&q=80',
    models: ['Hunter 350', 'Bullet 350', 'Classic 350', 'Meteor 350', 'Guerrilla 450', 'Himalayan 450', 'Himalayan 411', 'Scram 411', 'Interceptor 650', 'Continental GT 650', 'Super Meteor 650', 'Shotgun 650', 'Bear 650']
  },
  'Yamaha': {
    name: 'Yamaha',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1558980664-769d59546b3d?auto=format&fit=crop&w=120&q=80',
    models: ['FZ-S FI', 'FZ-FI', 'FZ-X', 'MT-15 V2', 'R15 V4', 'R15S', 'R15M', 'R3', 'MT-03', 'Fascino 125', 'RayZR 125', 'Aerox 155', 'Saluto', 'Fazer']
  },
  'Suzuki': {
    name: 'Suzuki',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1558981408-db0ecd8a1ee4?auto=format&fit=crop&w=120&q=80',
    models: ['Gixxer', 'Gixxer SF', 'Gixxer 250', 'Gixxer SF 250', 'V-Strom SX', 'Access 125', 'Burgman Street', 'Avenis 125', 'Hayabusa', 'Katana', 'V-Strom 800DE']
  },
  'KTM': {
    name: 'KTM',
    category: 'performance',
    logo: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=120&q=80',
    models: ['125 Duke', '200 Duke', '250 Duke', '390 Duke', 'RC 125', 'RC 200', 'RC 390', '250 Adventure', '390 Adventure']
  },
  'Kawasaki': {
    name: 'Kawasaki',
    category: 'performance',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['Ninja 300', 'Ninja 400', 'Ninja 500', 'Ninja 650', 'Ninja ZX-4R', 'Ninja ZX-6R', 'Ninja ZX-10R', 'Z650', 'Z900', 'Versys 650', 'Vulcan S', 'W175', 'Eliminator']
  },
  'Triumph': {
    name: 'Triumph',
    category: 'performance',
    logo: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=120&q=80',
    models: ['Speed 400', 'Speed T4', 'Scrambler 400 X', 'Trident 660', 'Street Triple R/RS', 'Tiger Sport 660', 'Tiger 900', 'Bonneville T100', 'Bonneville T120', 'Speed Twin 900', 'Rocket 3']
  },
  'Harley-Davidson': {
    name: 'Harley-Davidson',
    category: 'performance',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=120&q=80',
    models: ['X440', 'Nightster', 'Sportster S', 'Fat Boy', 'Heritage Classic', 'Pan America 1250', 'Street 750', 'Iron 883']
  },
  'BMW Motorrad': {
    name: 'BMW Motorrad',
    category: 'performance',
    logo: 'https://images.unsplash.com/photo-1558980664-769d59546b3d?auto=format&fit=crop&w=120&q=80',
    models: ['G 310 R', 'G 310 RR', 'G 310 GS', 'F 850 GS', 'F 900 R', 'S 1000 RR', 'R 1250 GS', 'R 1300 GS', 'C 400 GT']
  },
  'Ducati': {
    name: 'Ducati',
    category: 'performance',
    logo: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=120&q=80',
    models: ['Scrambler Icon', 'Monster', 'Panigale V2', 'Panigale V4', 'Streetfighter V2', 'Streetfighter V4', 'Multistrada V2', 'Multistrada V4', 'Diavel V4']
  },
  'Aprilia': {
    name: 'Aprilia',
    category: 'performance',
    logo: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=120&q=80',
    models: ['SR 125', 'SR 160', 'SXR 125', 'SXR 160', 'Storm 125', 'RS 457', 'Tuono 660', 'RS 660', 'RSV4']
  },
  'Benelli': {
    name: 'Benelli',
    category: 'performance',
    logo: 'https://images.unsplash.com/photo-1558981408-db0ecd8a1ee4?auto=format&fit=crop&w=120&q=80',
    models: ['Imperiale 400', 'Leoncino 500', 'TRK 502', 'TRK 502X', '502C', 'TNT 300', 'TNT 600i']
  },
  'Norton': {
    name: 'Norton',
    category: 'performance',
    logo: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=120&q=80',
    models: ['Commando 961', 'V4SV', 'V4CR']
  },
  'Jawa': {
    name: 'Jawa',
    category: 'retro',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['Jawa 42', 'Jawa 42 FJ', 'Jawa 42 Bobber', 'Jawa 350', 'Perak']
  },
  'Yezdi': {
    name: 'Yezdi',
    category: 'retro',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=120&q=80',
    models: ['Roadster', 'Scrambler', 'Adventure']
  },
  'BSA': {
    name: 'BSA',
    category: 'retro',
    logo: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=120&q=80',
    models: ['Gold Star 650']
  },
  'Husqvarna': {
    name: 'Husqvarna',
    category: 'retro',
    logo: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=120&q=80',
    models: ['Vitpilen 250', 'Svartpilen 250', 'Svartpilen 401']
  },
  'Vespa': {
    name: 'Vespa',
    category: 'retro',
    logo: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=120&q=80',
    models: ['ZX 125', 'VXL 125', 'VXL 150', 'SXL 125', 'SXL 150', 'Elegante']
  },
  'Keeway': {
    name: 'Keeway',
    category: 'retro',
    logo: 'https://images.unsplash.com/photo-1558980664-769d59546b3d?auto=format&fit=crop&w=120&q=80',
    models: ['SR125', 'SR250', 'K-Light 250V', 'V302C', 'Sixties 300i']
  },
  'Ola Electric': {
    name: 'Ola Electric',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981408-db0ecd8a1ee4?auto=format&fit=crop&w=120&q=80',
    models: ['S1 X', 'S1 Air', 'S1 Pro', 'Roadster X', 'Roadster']
  },
  'Ather Energy': {
    name: 'Ather Energy',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=120&q=80',
    models: ['450S', '450X', '450 Apex', 'Rizta']
  },
  'Vida (Hero)': {
    name: 'Vida (Hero)',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['V1 Plus', 'V1 Pro', 'V2']
  },
  'Revolt': {
    name: 'Revolt',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=120&q=80',
    models: ['RV400', 'RV400 BRZ', 'RV1']
  },
  'Ultraviolette': {
    name: 'Ultraviolette',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558980664-769d59546b3d?auto=format&fit=crop&w=120&q=80',
    models: ['F77 Mach 2']
  },
  'Simple Energy': {
    name: 'Simple Energy',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=120&q=80',
    models: ['Simple One', 'Simple Dot One']
  },
  'River': {
    name: 'River',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=120&q=80',
    models: ['Indie']
  },
  'Oben Electric': {
    name: 'Oben Electric',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981408-db0ecd8a1ee4?auto=format&fit=crop&w=120&q=80',
    models: ['Rorr', 'Rorr EZ']
  },
  'Ampere': {
    name: 'Ampere',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=120&q=80',
    models: ['Magnus EX', 'Primus', 'Nexus']
  },
  'Okinawa': {
    name: 'Okinawa',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['PraisePro', 'Ridge+', 'iPraise+']
  }
};

export const TRUCK_BRANDS_BACKEND: Record<string, BrandCatalogEntry> = {
  'Ashok Leyland': {
    name: 'Ashok Leyland',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=120&q=80',
    models: ['Dost+', 'Bada Dost', 'Saathi', 'Partner', 'Boss', 'Ecomet 1215 HE', 'AVTR 2820', 'Captain']
  },
  'Tata Motors': {
    name: 'Tata Motors',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Ace Gold', 'Ace EV', 'Intra V50', 'Yodha Pickup', '407 Gold', '709g', 'LPT 1618', 'Ultra T.7', 'Signa 2823', 'Prima 5530']
  },
  'Eicher Motors': {
    name: 'Eicher Motors',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=120&q=80',
    models: ['Pro 2049', 'Pro 2059', 'Pro 2095XP', 'Pro 2110', 'Pro 3015', 'Pro 3019', 'Pro 6028', 'Pro 6048', 'Pro 8035XM']
  },
  'BharatBenz': {
    name: 'BharatBenz',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?auto=format&fit=crop&w=120&q=80',
    models: ['1015R', '1217C', '1415R', '1617R', '1923C', '2823C', '3528C', '4228R', '5532T']
  },
  'Mahindra': {
    name: 'Mahindra',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Jeeto Plus', 'Supro Profit Truck', 'Bolero Pik-Up', 'Bolero Maxitruck', 'Bolero Camper', 'Furio 14', 'Blazo X 35']
  },
  'SML Mahindra': {
    name: 'SML Mahindra',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=120&q=80',
    models: ['Sartaj', 'Samrat', 'Prestige', 'Supreme', 'Super GS']
  },
  'Force Motors': {
    name: 'Force Motors',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=120&q=80',
    models: ['Traveller Delivery Van', 'Urbania', 'Shaktiman']
  },
  'Maruti Suzuki Commercial': {
    name: 'Maruti Suzuki Commercial',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=120&q=80',
    models: ['Super Carry', 'Eeco Cargo']
  },
  'Isuzu': {
    name: 'Isuzu',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=120&q=80',
    models: ['D-Max', 'S-CAB', 'Hi-Lander']
  },
  'Volvo Trucks': {
    name: 'Volvo Trucks',
    category: 'heavy',
    logo: 'https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=120&q=80',
    models: ['FM', 'FMX 460', 'FH']
  },
  'Scania': {
    name: 'Scania',
    category: 'heavy',
    logo: 'https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?auto=format&fit=crop&w=120&q=80',
    models: ['G 500', 'R-Series', 'P-Series']
  },
  'Euler Motors': {
    name: 'Euler Motors',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['HiLoad EV', 'Turbo EV 1000', 'Storm EV T1500']
  },
  'Switch Mobility': {
    name: 'Switch Mobility',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['IeV3', 'IeV4']
  },
  'Montra Electric': {
    name: 'Montra Electric',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['Eviator']
  }
};

export const AUTO_BRANDS_BACKEND: Record<string, BrandCatalogEntry> = {
  'Bajaj': {
    name: 'Bajaj',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['RE', 'Maxima Z', 'Maxima C', 'Maxima X Wide', 'Maxima XL Cargo E-TEC', 'Qute', 'Riki E-Rickshaw']
  },
  'Piaggio': {
    name: 'Piaggio',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=120&q=80',
    models: ['Ape City+', 'Ape Auto DX', 'Ape Xtra LDX', 'Ape E-City', 'Ape E-Xtra FX']
  },
  'Mahindra': {
    name: 'Mahindra',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Alfa', 'Treo', 'Treo Zor', 'Zor Grand', 'e-Alfa Mini']
  },
  'TVS': {
    name: 'TVS',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=120&q=80',
    models: ['King Deluxe', 'King Duramax', 'King Kargo']
  },
  'Atul Auto': {
    name: 'Atul Auto',
    category: 'popular',
    logo: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=120&q=80',
    models: ['Gem Paxx', 'Gem Cargo', 'Shakti', 'Elite', 'RIK']
  },
  'Altigreen': {
    name: 'Altigreen',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['neEV Tez', 'neEV High Deck', 'neEV Low Deck']
  },
  'Omega Seiki Mobility (OSM)': {
    name: 'Omega Seiki Mobility (OSM)',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['Rage+', 'Stream', 'Swayamgati']
  }
};

export const BUS_BRANDS_BACKEND: Record<string, BrandCatalogEntry> = {
  'Tata Motors': {
    name: 'Tata Motors',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Starbus', 'Magic', 'Winger', 'Magna', 'Ultra Urban']
  },
  'Ashok Leyland': {
    name: 'Ashok Leyland',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=120&q=80',
    models: ['Viking', 'Cheetah', 'Lynx', 'Oyster', 'Sunshine', 'Falcon']
  },
  'Eicher': {
    name: 'Eicher',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=120&q=80',
    models: ['Skyline Pro', 'Starline']
  },
  'Force Motors': {
    name: 'Force Motors',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=120&q=80',
    models: ['Traveller 3350', 'Trax Cruiser', 'Urbania']
  },
  'BharatBenz': {
    name: 'BharatBenz',
    category: 'commercial',
    logo: 'https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?auto=format&fit=crop&w=120&q=80',
    models: ['1017', '1624', '1824']
  },
  'Volvo Buses': {
    name: 'Volvo Buses',
    category: 'luxury',
    logo: 'https://images.unsplash.com/photo-1508974239320-0a029497e820?auto=format&fit=crop&w=120&q=80',
    models: ['9400', '9600']
  },
  'Olectra': {
    name: 'Olectra',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['K6', 'K7', 'K9', 'CX2']
  },
  'JBM': {
    name: 'JBM',
    category: 'electric',
    logo: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=120&q=80',
    models: ['Eco-Life', 'Galaxy']
  }
};

export const TRACTOR_BRANDS_BACKEND: Record<string, BrandCatalogEntry> = {
  'Mahindra': {
    name: 'Mahindra',
    category: 'agri',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Arjun Novo', 'Yuvo Tech+', 'Jivo', 'XP Plus 575', 'OJA']
  },
  'Swaraj': {
    name: 'Swaraj',
    category: 'agri',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['735 FE', '744 FE', '855 FE', '963 FE']
  },
  'John Deere': {
    name: 'John Deere',
    category: 'agri',
    logo: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=120&q=80',
    models: ['5050 D', '5105', '5210 GearPro', '5310']
  },
  'Sonalika': {
    name: 'Sonalika',
    category: 'agri',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['DI 35', 'DI 745 III', 'DI 750 III', 'Tiger 50']
  },
  'Massey Ferguson': {
    name: 'Massey Ferguson (TAFE)',
    category: 'agri',
    logo: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=120&q=80',
    models: ['1035 DI', '241 DI', '245 DI', '7250 DI']
  },
  'Escorts': {
    name: 'Escorts (Farmtrac / Powertrac)',
    category: 'agri',
    logo: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=120&q=80',
    models: ['Farmtrac 45', 'Farmtrac 60', 'Powertrac Euro 50']
  },
  'New Holland': {
    name: 'New Holland',
    category: 'agri',
    logo: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=120&q=80',
    models: ['3630 TX', '3230 NX', 'Excel 4710']
  },
  'Kubota': {
    name: 'Kubota',
    category: 'agri',
    logo: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=120&q=80',
    models: ['MU4501', 'MU5502', 'NeoStar']
  },
  'JCB': {
    name: 'JCB (Earthmovers)',
    category: 'construction',
    logo: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=120&q=80',
    models: ['3DX', '3DX Plus', '4DX', 'NXT 205 Excavator']
  }
};

export const VAN_BRANDS_BACKEND: Record<string, BrandCatalogEntry> = {
  'Tata Motors': {
    name: 'Tata Motors',
    category: 'van',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Winger', 'Magic', 'Intra V50', 'Ace Gold']
  },
  'Force Motors': {
    name: 'Force Motors',
    category: 'van',
    logo: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=120&q=80',
    models: ['Traveller Delivery Van', 'Urbania', 'Trax Cruiser']
  },
  'Maruti Suzuki Commercial': {
    name: 'Maruti Suzuki Commercial',
    category: 'van',
    logo: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=120&q=80',
    models: ['Super Carry', 'Eeco Cargo']
  },
  'Mahindra': {
    name: 'Mahindra',
    category: 'van',
    logo: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=120&q=80',
    models: ['Supro Profit Truck', 'Bolero Camper', 'Bolero Maxitruck']
  },
  'Ashok Leyland': {
    name: 'Ashok Leyland',
    category: 'van',
    logo: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=120&q=80',
    models: ['Bada Dost', 'Dost+', 'Partner']
  }
};

const CITIES_POOL = [
  { city: 'Chennai', fullCity: 'Anna Nagar, Chennai', rto: 'TN02', state: 'Tamil Nadu' },
  { city: 'Chennai', fullCity: 'Velachery, Chennai', rto: 'TN09', state: 'Tamil Nadu' },
  { city: 'Vellore', fullCity: 'Katpadi, Vellore', rto: 'TN23', state: 'Tamil Nadu' },
  { city: 'Coimbatore', fullCity: 'RS Puram, Coimbatore', rto: 'TN37', state: 'Tamil Nadu' },
  { city: 'Bengaluru', fullCity: 'Indiranagar, Bengaluru', rto: 'KA03', state: 'Karnataka' },
  { city: 'Mumbai', fullCity: 'Andheri West, Mumbai', rto: 'MH02', state: 'Maharashtra' },
  { city: 'Pune', fullCity: 'Kothrud, Pune', rto: 'MH12', state: 'Maharashtra' },
  { city: 'Hyderabad', fullCity: 'Jubilee Hills, Hyderabad', rto: 'TS09', state: 'Telangana' },
  { city: 'Delhi', fullCity: 'Dwarka, New Delhi', rto: 'DL09', state: 'Delhi' }
];

function hashNumber(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function formatLakhsOrRupees(rawPrice: number): string {
  if (rawPrice >= 10000000) {
    return `₹${(rawPrice / 10000000).toFixed(2)} Cr`;
  }
  if (rawPrice >= 100000) {
    return `₹${(rawPrice / 100000).toFixed(2)} Lakh`;
  }
  return `₹${rawPrice.toLocaleString('en-IN')}`;
}

function buildImageUrl(brand: string, model: string, cat: BackendVehicleCategory): string {
  const params = new URLSearchParams({ brand, model, type: cat });
  return `/api/vehicle-image?${params.toString()}`;
}

function getMetadata(
  brand: string,
  model: string,
  brandInfo: BrandCatalogEntry,
  cat: BackendVehicleCategory,
  seed: number
): {
  rawPrice: number;
  fuel: 'Petrol' | 'Diesel' | 'Electric' | 'CNG';
  transmission: 'Automatic' | 'Manual';
  bodyType: string;
  seats: number;
  seatType: string;
} {
  const mLower = model.toLowerCase();
  const isEv =
    brandInfo.category === 'electric' ||
    mLower.includes('ev') ||
    mLower.includes('electric') ||
    mLower.includes('e-city') ||
    mLower.includes('treo') ||
    mLower.includes('chetak') ||
    mLower.includes('iqube') ||
    mLower.includes('kona') ||
    mLower.includes('ioniq') ||
    mLower.includes('atto') ||
    mLower.includes('e-tron') ||
    mLower.includes('taycan') ||
    mLower.includes('windsor') ||
    mLower.includes('comet') ||
    mLower.includes('olectra') ||
    mLower.includes('rizta') ||
    mLower.includes('s1');

  const isLuxury = brandInfo.category === 'luxury' || brand === 'Volvo' || brand === 'Lexus';
  const isCng = mLower.includes('cng');

  if (cat === 'Bike') {
    const base = brandInfo.category === 'performance' ? 420000 : isEv ? 125000 : 92000;
    const rawPrice = base + (seed % 12) * 18000;
    const isScooter = mLower.includes('activa') || mLower.includes('jupiter') || mLower.includes('dio') || mLower.includes('access') || mLower.includes('chetak') || mLower.includes('iqube') || mLower.includes('s1') || mLower.includes('450') || mLower.includes('vespa') || mLower.includes('ntorq');
    const isCruiser = mLower.includes('classic') || mLower.includes('meteor') || mLower.includes('bullet') || mLower.includes('jawa') || mLower.includes('harley') || mLower.includes('cruiser');
    return {
      rawPrice,
      fuel: isEv ? 'Electric' : isCng ? 'CNG' : 'Petrol',
      transmission: isScooter || isEv ? 'Automatic' : 'Manual',
      bodyType: isEv ? 'Electric' : isScooter ? 'Scooter' : isCruiser ? 'Cruiser' : brandInfo.category === 'performance' ? 'Sports' : 'Commuter',
      seats: 2,
      seatType: isScooter ? '2-Seater Wide Cushioned Scooter Seat' : isCruiser ? '2-Seater Dual-Split Touring Seat' : '2-Seater Ergonomic Sport Saddle'
    };
  }

  if (cat === 'Truck') {
    const rawPrice = (brandInfo.category === 'heavy' ? 3200000 : 750000) + (seed % 15) * 140000;
    return {
      rawPrice,
      fuel: isEv ? 'Electric' : isCng ? 'CNG' : 'Diesel',
      transmission: isEv ? 'Automatic' : 'Manual',
      bodyType: mLower.includes('tipper') || mLower.includes('282') || mLower.includes('352') ? 'Tipper Truck' : mLower.includes('pik') || mLower.includes('hilux') || mLower.includes('d-max') ? 'Pickup Truck' : 'Mini Truck',
      seats: 2,
      seatType: '2-Seater Heavy-Duty Air-Suspended Driver Cabin'
    };
  }

  if (cat === 'Bus') {
    const rawPrice = (isLuxury || isEv ? 6500000 : 2100000) + (seed % 10) * 280000;
    return {
      rawPrice,
      fuel: isEv ? 'Electric' : 'Diesel',
      transmission: isEv || isLuxury ? 'Automatic' : 'Manual',
      bodyType: 'Passenger Bus',
      seats: 40,
      seatType: isLuxury ? '45-Seater Reclining Sleeper & Pushback Coach' : '32-Seater High-Back Ergonomic Bus Cabin'
    };
  }

  if (cat === 'Van') {
    const rawPrice = 680000 + (seed % 12) * 85000;
    return {
      rawPrice,
      fuel: isEv ? 'Electric' : isCng ? 'CNG' : seed % 2 === 0 ? 'Diesel' : 'Petrol',
      transmission: isEv ? 'Automatic' : 'Manual',
      bodyType: 'Commercial Van',
      seats: 7,
      seatType: '7-Seater / Cargo Configurable Utility Cabin'
    };
  }

  if (cat === 'Tractor') {
    const rawPrice = (brand === 'JCB' ? 2450000 : 590000) + (seed % 14) * 65000;
    return {
      rawPrice,
      fuel: 'Diesel',
      transmission: 'Manual',
      bodyType: brand === 'JCB' ? 'Earthmover / Backhoe' : 'Agri Tractor',
      seats: 1,
      seatType: 'Heavy-Duty Hydraulic Cushioned Operator Seat'
    };
  }

  if (cat === 'Auto') {
    const rawPrice = (isEv ? 310000 : 215000) + (seed % 10) * 18000;
    return {
      rawPrice,
      fuel: isEv ? 'Electric' : isCng ? 'CNG' : 'Diesel',
      transmission: isEv ? 'Automatic' : 'Manual',
      bodyType: '3-Wheeler Auto',
      seats: 4,
      seatType: '3+1 Passenger Cushioned Bench + Canopy'
    };
  }

  // Car
  const rawPrice = (isLuxury ? 4200000 : isEv ? 1350000 : 540000) + (seed % 18) * 115000;
  const isSuv =
    mLower.includes('creta') || mLower.includes('seltos') || mLower.includes('nexon') ||
    mLower.includes('harrier') || mLower.includes('safari') || mLower.includes('scorpio') ||
    mLower.includes('thar') || mLower.includes('xuv') || mLower.includes('fortuner') ||
    mLower.includes('brezza') || mLower.includes('vitara') || mLower.includes('x1') ||
    mLower.includes('x3') || mLower.includes('x5') || mLower.includes('q3') ||
    mLower.includes('q5') || mLower.includes('q7') || mLower.includes('gla') ||
    mLower.includes('glc') || mLower.includes('defender') || mLower.includes('hector') ||
    mLower.includes('punch') || mLower.includes('venue') || mLower.includes('sonet') ||
    mLower.includes('elevate') || mLower.includes('kushaq') || mLower.includes('taigun');
  const isSedan = mLower.includes('city') || mLower.includes('verna') || mLower.includes('dzire') || mLower.includes('ciaz') || mLower.includes('amaze') || mLower.includes('slavia') || mLower.includes('virtus') || mLower.includes('aura') || mLower.includes('class') || mLower.includes('series');
  const seats = isSuv && seed % 3 === 0 ? 7 : 5;
  const bodyType = isSuv ? 'SUV' : isSedan ? 'Sedan' : 'Hatchback';

  return {
    rawPrice,
    fuel: isEv ? 'Electric' : seed % 3 === 0 ? 'Diesel' : 'Petrol',
    transmission: isLuxury || isEv || seed % 2 === 0 ? 'Automatic' : 'Manual',
    bodyType,
    seats,
    seatType: isLuxury
      ? `${seats}-Seater Ventilated Nappa Leather Lounge`
      : isSuv
        ? `${seats}-Seater Dual-tone Fabric / Leatherette`
        : `${seats}-Seater Comfort Fabric Ergonomic Cabin`
  };
}

function generateCategoryItems(
  map: Record<string, BrandCatalogEntry>,
  cat: BackendVehicleCategory,
  prefix: string
): BackendVehicleItem[] {
  const items: BackendVehicleItem[] = [];
  Object.entries(map).forEach(([brandKey, brandInfo]) => {
    brandInfo.models.forEach((modelName, idx) => {
      const seed = hashNumber(`${cat}|${brandKey}|${modelName}`);
      const year = 2020 + (seed % 6);
      const kms = 4200 + (seed % 46) * 1100;
      const loc = CITIES_POOL[seed % CITIES_POOL.length];
      const meta = getMetadata(brandKey, modelName, brandInfo, cat, seed);
      const emiAmt = Math.round(meta.rawPrice / 48);
      const saveAmt = meta.rawPrice > 1000000 ? 35000 : meta.rawPrice > 300000 ? 18000 : 8000;

      items.push({
        id: `${prefix}-${brandKey.toLowerCase().replace(/[^a-z0-9]/g, '')}-${idx}`,
        vehicleCategory: cat,
        name: `${year} ${brandKey} ${modelName}`,
        brand: brandKey,
        brandLogo: brandInfo.logo,
        model: modelName,
        year,
        variant: meta.fuel === 'Electric' ? 'EV Top Variant' : `${meta.transmission} Verified Edition`,
        price: formatLakhsOrRupees(meta.rawPrice),
        rawPrice: meta.rawPrice,
        emi: `₹${emiAmt.toLocaleString('en-IN')}/m`,
        kms,
        kmsDisplay: `${kms.toLocaleString('en-IN')} km`,
        fuel: meta.fuel,
        transmission: meta.transmission,
        rto: loc.rto,
        rtoState: loc.state,
        bodyType: meta.bodyType,
        ownership: seed % 3 === 0 ? 'Second owner' : 'First owner',
        sellerType: seed % 2 === 0 ? 'Partner Cars' : 'Direct Owner Cars',
        partnerTag: brandInfo.category === 'electric' ? 'EV Verified' : 'Partner',
        saveAmount: `Save ₹${Math.round(saveAmt / 1000)}k`,
        discountNumber: saveAmt,
        seats: meta.seats,
        seatType: meta.seatType,
        badges: ['Certified', 'Warranty', 'RC transfer'],
        location: loc.fullCity,
        images: [buildImageUrl(brandKey, modelName, cat)],
        sellerDetails: {
          name: `${brandKey} Certified Hub - ${loc.city}`,
          phone: '+91 98401 23456',
          type: '',
          verified: true,
          rating: 4.8,
          address: `${loc.fullCity}, India`,
          inspectionScore: '200-Point Inspected • Verified Documents'
        },
        isCertified: true,
        isPriceDrop: seed % 4 === 0,
        isLuxury: brandInfo.category === 'luxury'
      });
    });
  });
  return items;
}

export const BACKEND_BY_CATEGORY: Record<BackendVehicleCategory, BackendVehicleItem[]> = {
  Car: generateCategoryItems(CAR_BRANDS_BACKEND, 'Car', 'be-car'),
  Bike: generateCategoryItems(BIKE_BRANDS_BACKEND, 'Bike', 'be-bike'),
  Van: generateCategoryItems(VAN_BRANDS_BACKEND, 'Van', 'be-van'),
  Bus: generateCategoryItems(BUS_BRANDS_BACKEND, 'Bus', 'be-bus'),
  Truck: generateCategoryItems(TRUCK_BRANDS_BACKEND, 'Truck', 'be-truck'),
  Tractor: generateCategoryItems(TRACTOR_BRANDS_BACKEND, 'Tractor', 'be-tractor'),
  Auto: generateCategoryItems(AUTO_BRANDS_BACKEND, 'Auto', 'be-auto')
};

export const ALL_BACKEND_VEHICLES: BackendVehicleItem[] = [
  ...BACKEND_BY_CATEGORY.Car,
  ...BACKEND_BY_CATEGORY.Bike,
  ...BACKEND_BY_CATEGORY.Van,
  ...BACKEND_BY_CATEGORY.Bus,
  ...BACKEND_BY_CATEGORY.Truck,
  ...BACKEND_BY_CATEGORY.Tractor,
  ...BACKEND_BY_CATEGORY.Auto
];

export const BRAND_MAPS_BY_CATEGORY: Record<BackendVehicleCategory, Record<string, BrandCatalogEntry>> = {
  Car: CAR_BRANDS_BACKEND,
  Bike: BIKE_BRANDS_BACKEND,
  Van: VAN_BRANDS_BACKEND,
  Bus: BUS_BRANDS_BACKEND,
  Truck: TRUCK_BRANDS_BACKEND,
  Tractor: TRACTOR_BRANDS_BACKEND,
  Auto: AUTO_BRANDS_BACKEND
};
