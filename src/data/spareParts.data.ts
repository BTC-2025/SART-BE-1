export interface SparePartCatalogItem {
  id: string;
  vehicleType: 'car' | 'bike';
  categoryId: string;
  systemCategory: string;
  subSystem: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  rating: number;
  reviews: number;
  desc: string;
  compatible: string[];
  image: string;
  inStock: boolean;
}

export const SPARE_PARTS_BACKEND_CATALOG: SparePartCatalogItem[] = [
  // ==================== CAR / SUV SPARE PARTS ====================
  {
    id: 'car-eng-1',
    vehicleType: 'car',
    categoryId: 'engine',
    systemCategory: 'Engine & Internal Components',
    subSystem: 'Core Engine',
    name: 'GM Genuine Parts 12694768 Engine Coolant Air Bleed Pipe',
    brand: 'GM Genuine',
    price: 8020,
    originalPrice: 8900,
    rating: 4.8,
    reviews: 4,
    desc: 'Routes coolant air out of the engine block under high heat to maintain steady emission and thermal flow.',
    compatible: ['Cruze', 'Beat', 'Trailblazer', 'SUV', 'Sedan'],
    image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-eng-2',
    vehicleType: 'car',
    categoryId: 'engine',
    systemCategory: 'Engine & Internal Components',
    subSystem: 'Timing & Belts',
    name: 'Gates Timing Belt, Tensioner & Serpentine Drive Kit',
    brand: 'Gates',
    price: 4650,
    originalPrice: 5400,
    rating: 4.8,
    reviews: 312,
    desc: 'Complete timing belt/chain, tensioner, guide rails, crank pulley & serpentine accessory drive belt.',
    compatible: ['Creta', 'Seltos', 'Swift', 'Baleno', 'Nexon', 'Innova'],
    image: 'https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-eng-3',
    vehicleType: 'car',
    categoryId: 'engine',
    systemCategory: 'Engine & Internal Components',
    subSystem: 'Air, Fuel & Exhaust',
    name: 'Bosch Common-Rail Fuel Injector & O2 Sensor Assembly',
    brand: 'Bosch',
    price: 6890,
    originalPrice: 7990,
    rating: 4.7,
    reviews: 189,
    desc: 'High-precision fuel injectors, throttle body, EGR valve & oxygen (O2) sensor for BS6 emission compliance.',
    compatible: ['Creta', 'Scorpio', 'XUV700', 'Harrier', 'Verna'],
    image: 'https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-fil-1',
    vehicleType: 'car',
    categoryId: 'filters',
    systemCategory: 'Filters & Regular Service Parts',
    subSystem: 'Filters',
    name: 'Mahle OEM Engine Oil, Air, Cabin AC & Fuel Filter Kit',
    brand: 'Mahle',
    price: 1690,
    originalPrice: 2150,
    rating: 4.8,
    reviews: 640,
    desc: 'Complete 4-filter periodic service kit: engine oil filter, air filter, activated-carbon cabin filter & fuel filter.',
    compatible: ['Swift', 'i20', 'Baleno', 'Nexon', 'City', 'Venue'],
    image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-fil-2',
    vehicleType: 'car',
    categoryId: 'filters',
    systemCategory: 'Filters & Regular Service Parts',
    subSystem: 'Ignition',
    name: 'NGK Iridium Spark Plugs (Set of 4) & Ignition Coil Pack',
    brand: 'NGK',
    price: 2450,
    originalPrice: 2990,
    rating: 4.9,
    reviews: 410,
    desc: 'Laser iridium spark plugs & high-output ignition coils for instant cold starts and smoother throttle response.',
    compatible: ['City', 'Creta', 'Swift', 'Grand i10', 'Brezza'],
    image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-trn-1',
    vehicleType: 'car',
    categoryId: 'clutch',
    systemCategory: 'Transmission, Clutch & Drivetrain',
    subSystem: 'Clutch System',
    name: 'LuK Clutch Friction Plate, Pressure Plate & Release Bearing Kit',
    brand: 'LuK / Schaeffler',
    price: 7850,
    originalPrice: 9200,
    rating: 4.8,
    reviews: 275,
    desc: 'Complete clutch assembly with friction disc, pressure plate, release bearing & hydraulic slave cylinder.',
    compatible: ['Swift', 'Dzire', 'i20', 'Creta', 'Ertiga', 'Bolero'],
    image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-trn-2',
    vehicleType: 'car',
    categoryId: 'clutch',
    systemCategory: 'Transmission, Clutch & Drivetrain',
    subSystem: 'Gearbox & Axles',
    name: 'SKF Front Drive Axle Shaft, CV Joint & Wheel Hub Bearing',
    brand: 'SKF',
    price: 5490,
    originalPrice: 6400,
    rating: 4.7,
    reviews: 158,
    desc: 'Precision-balanced CV joint drive axle and sealed wheel hub bearing for Manual/AMT/CVT/DCT drivetrains.',
    compatible: ['Creta', 'Seltos', 'Nexon', 'Innova', 'XUV300'],
    image: 'https://images.unsplash.com/photo-1625047509168-a7026f36de04?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-brk-1',
    vehicleType: 'car',
    categoryId: 'brakes',
    systemCategory: 'Braking System',
    subSystem: 'Front & Rear Brakes',
    name: 'Carlson H5644Q Disc Brake Hardware Kit',
    brand: 'Carlson',
    price: 5190,
    originalPrice: 5290,
    rating: 4.3,
    reviews: 20,
    desc: 'Keeps front disc brake pads aligned and reduces squeal using PTFE-coated clips & caliper pins.',
    compatible: ['SUV', 'Sedan', 'Hatchback', 'MUV'],
    image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-brk-2',
    vehicleType: 'car',
    categoryId: 'brakes',
    systemCategory: 'Braking System',
    subSystem: 'Hydraulics & Safety',
    name: 'Bosch Ventilated Brake Rotors, Ceramic Pads & ABS Wheel Sensor',
    brand: 'Bosch',
    price: 4290,
    originalPrice: 5100,
    rating: 4.8,
    reviews: 520,
    desc: 'Complete front ventilated disc rotors, low-dust ceramic brake pads, master cylinder & ABS wheel speed sensor.',
    compatible: ['Creta', 'Seltos', 'City', 'Verna', 'Nexon', 'Swift'],
    image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-sus-1',
    vehicleType: 'car',
    categoryId: 'suspension',
    systemCategory: 'Suspension & Steering',
    subSystem: 'Suspension',
    name: 'SKF VKDA 35122 Top Strut Mount',
    brand: 'SKF',
    price: 3531,
    originalPrice: 4100,
    rating: 4.9,
    reviews: 16,
    desc: 'Secures the suspension strut to the car chassis while absorbing road vibration during turns.',
    compatible: ['Polo', 'Vento', 'Rapid', 'Creta', 'i20', 'Swift'],
    image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-sus-2',
    vehicleType: 'car',
    categoryId: 'suspension',
    systemCategory: 'Suspension & Steering',
    subSystem: 'Suspension',
    name: 'Febi Link/Coupling Rod (Stabilizer Bar Link 19518)',
    brand: 'Febi Bilstein',
    price: 2020,
    originalPrice: 2450,
    rating: 4.8,
    reviews: 163,
    desc: 'Febi Bilstein 19518 Stabilizer Link Rod connects the sway bar to the suspension to reduce body roll on corners.',
    compatible: ['Octavia', 'Superb', 'Polo', 'Creta', 'City'],
    image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-ac-1',
    vehicleType: 'car',
    categoryId: 'cooling',
    systemCategory: 'Cooling & Air Conditioning (AC)',
    subSystem: 'Engine Cooling & Cabin AC',
    name: 'Denso Car AC Compressor, Condenser & Radiator Cooling Fan',
    brand: 'Denso',
    price: 11400,
    originalPrice: 13200,
    rating: 4.8,
    reviews: 142,
    desc: 'OEM cooling & HVAC bundle: aluminum radiator, thermostat valve, AC compressor, condenser & evaporator coil.',
    compatible: ['Innova', 'Fortuner', 'Swift', 'Creta', 'City'],
    image: 'https://images.unsplash.com/photo-1615906655593-ad0386982a0f?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-el-1',
    vehicleType: 'car',
    categoryId: 'electrical',
    systemCategory: 'Electrical, Lighting & Dashboard',
    subSystem: 'Power, Lights & Cluster',
    name: 'Amaron 12V Battery, LED Projector Headlamp & Reverse Camera Kit',
    brand: 'Amaron / Philips',
    price: 6250,
    originalPrice: 7400,
    rating: 4.9,
    reviews: 890,
    desc: 'Maintenance-free 12V battery, alternator/starter relay kit, LED projector headlamps & HD parking sensors.',
    compatible: ['All Cars & SUVs'],
    image: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'car-body-1',
    vehicleType: 'car',
    categoryId: 'body',
    systemCategory: 'Exterior Body, Glass & Interior Cabin',
    subSystem: 'Outside Body & Inside Cabin',
    name: 'ORVM Power Side Mirror, Wiper Motor & Airbag/Seatbelt Trim Kit',
    brand: 'Minda / Uno Minda',
    price: 3890,
    originalPrice: 4600,
    rating: 4.7,
    reviews: 215,
    desc: 'Auto-fold ORVM side mirror, power window regulator motor, wiper blades & cabin floor mat/IRVM assembly.',
    compatible: ['Swift', 'Baleno', 'i20', 'Creta', 'Nexon'],
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },

  // ==================== BIKE / SCOOTER SPARE PARTS ====================
  {
    id: 'bike-eng-1',
    vehicleType: 'bike',
    categoryId: 'engine',
    systemCategory: 'Engine & Exhaust',
    subSystem: 'Engine Internals, Fuel & Exhaust',
    name: 'OEM Cylinder Block, Piston Rings, Fuel Injector & Exhaust Silencer Kit',
    brand: 'Bajaj / Honda Genuine',
    price: 3850,
    originalPrice: 4500,
    rating: 4.8,
    reviews: 310,
    desc: 'Complete 2-wheeler engine overhaul pack: cylinder block, piston rings, valves, camshaft, fuel pump & heat shield.',
    compatible: ['Pulsar', 'Apache', 'Activa', 'R15', 'Classic 350', 'Access 125'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'bike-trn-1',
    vehicleType: 'bike',
    categoryId: 'clutch',
    systemCategory: 'Transmission, Clutch & Final Drive',
    subSystem: 'Bikes (Geared)',
    name: 'Decathlon 9-Speed Bike Chain Drivetrain Replacement with Quick Release',
    brand: 'Decathlon',
    price: 1399,
    originalPrice: 1699,
    rating: 4.4,
    reviews: 222,
    desc: 'Replaces worn drivetrains with a 118-link chain and quick-release link for easy installation.',
    compatible: ['Bikes', 'Road & Hybrid Cycles'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'bike-trn-2',
    vehicleType: 'bike',
    categoryId: 'clutch',
    systemCategory: 'Transmission, Clutch & Final Drive',
    subSystem: 'Geared Clutch & Scooter CVT',
    name: 'FCC Wet Clutch Plate Kit & Scooter CVT Variator V-Belt Assembly',
    brand: 'FCC / Bando',
    price: 1650,
    originalPrice: 2050,
    rating: 4.8,
    reviews: 445,
    desc: 'Multi-plate wet clutch friction/steel plates, front & rear sprockets, or automatic scooter CVT roller & V-belt.',
    compatible: ['Activa 6G', 'Jupiter', 'Pulsar 150', 'Apache RTR', 'FZ'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'bike-brk-1',
    vehicleType: 'bike',
    categoryId: 'brakes',
    systemCategory: 'Braking System',
    subSystem: 'Front & Rear Brakes',
    name: 'Decathlon V-Brake Type Brake Levers Pair Cycling Accessories Brown',
    brand: 'Decathlon',
    price: 799,
    originalPrice: 999,
    rating: 4.7,
    reviews: 90,
    desc: 'Lightweight aluminum handlebar braking control for bikes equipped with V-brake calipers.',
    compatible: ['Bikes', '2-Wheelers'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'bike-brk-2',
    vehicleType: 'bike',
    categoryId: 'brakes',
    systemCategory: 'Braking System',
    subSystem: 'Disc, Drum & ABS',
    name: 'Bybre Hydraulic Disc Brake Caliper, Petal Rotor & ABS Ring Kit',
    brand: 'Bybre / Brembo',
    price: 2290,
    originalPrice: 2790,
    rating: 4.9,
    reviews: 365,
    desc: 'Front master cylinder, sintered disc pads, petal brake rotor, rear drum shoes & ABS wheel modulator.',
    compatible: ['Duke 390', 'R15 V4', 'Dominar', 'Apache RR310', 'Pulsar NS200'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'bike-sus-1',
    vehicleType: 'bike',
    categoryId: 'suspension',
    systemCategory: 'Suspension, Frame & Steering',
    subSystem: 'Chassis & Forks',
    name: 'Endurance USD / Telescopic Front Fork Seal, Cone-Set & Monoshock',
    brand: 'Endurance / Gabriel',
    price: 3250,
    originalPrice: 3900,
    rating: 4.8,
    reviews: 198,
    desc: 'Fork oil seals, triple clamp T-stem, steering cone-set bearings, rear swingarm & hydraulic monoshock.',
    compatible: ['MT-15', 'R15', 'Duke', 'Pulsar', 'Activa'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'bike-whl-1',
    vehicleType: 'bike',
    categoryId: 'wheels',
    systemCategory: 'Wheels, Tyres & Tubes',
    subSystem: 'Wheel Assembly',
    name: 'Vittoria Zaffiro Evo V 700c Folding Tire',
    brand: 'Vittoria',
    price: 3500,
    originalPrice: 3950,
    rating: 4.8,
    reviews: 57,
    desc: 'Uses a graphene-silica tread compound and reinforced bead shield for daily road durability and puncture resistance.',
    compatible: ['Road Bikes', '2-Wheelers'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'bike-whl-2',
    vehicleType: 'bike',
    categoryId: 'wheels',
    systemCategory: 'Wheels, Tyres & Tubes',
    subSystem: 'Tubes',
    name: '700x23/32 Presta Valve Inner Tube',
    brand: 'Decathlon',
    price: 399,
    originalPrice: 499,
    rating: 4.6,
    reviews: 112,
    desc: 'Fits 700c road wheel rims with a 48mm Presta valve for steady air retention.',
    compatible: ['Bikes', 'Road Cycles'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'bike-whl-3',
    vehicleType: 'bike',
    categoryId: 'wheels',
    systemCategory: 'Wheels, Tyres & Tubes',
    subSystem: 'Tubes',
    name: 'Vittoria Standard 48mm Tube (27.5x1.5/2.0 Mountain Tube)',
    brand: 'Vittoria',
    price: 800,
    originalPrice: 950,
    rating: 4.9,
    reviews: 74,
    desc: '0.9mm butyl wall thickness to resist punctures on rough off-road and urban rides.',
    compatible: ['Bikes', 'MTB & Off-Road'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'bike-el-1',
    vehicleType: 'bike',
    categoryId: 'electrical',
    systemCategory: 'Electricals, Lighting & Instrument Console',
    subSystem: 'Electrical, Lights & Meter',
    name: 'Exide 12V Bike Battery, RR Unit, Stator Coil & Digital TFT Cluster',
    brand: 'Exide / Minda',
    price: 2150,
    originalPrice: 2650,
    rating: 4.8,
    reviews: 340,
    desc: '12V battery, starter motor, stator/magneto coil, CDI/ECU, LED headlamp, indicators & side-stand cut-off sensor.',
    compatible: ['All Bikes & Scooters'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  },
  {
    id: 'bike-body-1',
    vehicleType: 'bike',
    categoryId: 'body',
    systemCategory: 'Exterior Body, Controls & Ergonomics',
    subSystem: 'Controls & Body',
    name: 'Handlebar Grips, Crash Guard, Mirrors, Seat & Saree Guard Kit',
    brand: 'Uno Minda / OEM',
    price: 1490,
    originalPrice: 1850,
    rating: 4.7,
    reviews: 280,
    desc: 'Handlebar, throttle cable, side-view mirrors, mudguards, windscreen visor, grab rail, footpegs & center stand.',
    compatible: ['All Bikes & Scooters'],
    image: 'https://images.unsplash.com/photo-1558981420-87aa9dad1c89?auto=format&fit=crop&w=400&q=80',
    inStock: true
  }
];

export interface BodyPartsFailureGuide {
  vehicleType: 'car' | 'bike';
  title: string;
  outsideSections: Array<{ group: string; items: string }>;
  insideSections: Array<{ group: string; items: string }>;
  failureRows: Array<{ issue: string; mainPart: string; extraParts: string }>;
}

export const BODY_PARTS_AND_FAILURE_GUIDES: BodyPartsFailureGuide[] = [
  {
    vehicleType: 'car',
    title: 'Car / SUV: Outside & Inside Body Parts + Failure Replacement Guide',
    outsideSections: [
      { group: 'Front & Rear', items: 'Front bumper, rear bumper, bumper mounting brackets, front grille, bonnet (hood), bonnet hinges & latch, boot lid / tailgate, and hydraulic gas struts.' },
      { group: 'Sides & Roof', items: 'Front fenders (wheel arches), inner fender liners, front & rear doors, outer door handles, door hinges, side cladding/mouldings, roof rails, and fuel filler flap.' },
      { group: 'Glass, Mirrors & Wipers', items: 'Front laminated windshield, rear glass, door window glasses, ORVMs (manual/electric/auto-fold side mirrors), mirror caps, and wiper blades/arms.' }
    ],
    insideSections: [
      { group: 'Dashboard & Console', items: 'Dashboard shell, glove box & latch, center console armrest, gear shifter knob & boot, handbrake grip, AC vents/louvers, and steering column cover.' },
      { group: 'Doors & Pillars', items: 'Inner door trim pads, inner door handles, power window switches, A/B/C-pillar plastic trims, roof headliner, sun visors, and grab handles.' },
      { group: 'Seats & Floor', items: 'Front bucket seats, rear 60:40 bench or captain seats, seat sliding rails, recliner levers, headrests, seatbelts, airbags, carpet flooring, and scuff plates.' }
    ],
    failureRows: [
      { issue: "Window glass stuck / won't move", mainPart: 'Power window regulator & motor', extraParts: 'Rubber glass run channel, master window switch, and door panel clips' },
      { issue: "Door won't lock / handle broken", mainPart: 'Door lock actuator & latch assembly', extraParts: 'Outer/inner door handle, handle pull cable, and rubber door weatherstrip seal' },
      { issue: 'Bonnet or boot lid falls down', mainPart: 'Hydraulic gas lift struts (pair)', extraParts: 'Bonnet/boot lock latch, release cable, and hinge bushes' },
      { issue: 'Bumper cracked, loose, or hanging', mainPart: 'Front or rear bumper shell', extraParts: 'Bumper side brackets, retainer push-clips, wheel arch fender liner, and underbody skid plate' },
      { issue: 'Side mirror broken / fold motor dead', mainPart: 'Electric ORVM assembly (or mirror glass)', extraParts: 'Blind-spot convex mirror, mirror turn-indicator strip, and painted mirror cap' },
      { issue: 'Wipers not moving or leaving streaks', mainPart: 'Wiper motor, linkage & wiper blades', extraParts: 'Windshield washer pump, washer spray nozzles, and washer fluid' },
      { issue: "Seat won't slide or recline", mainPart: 'Seat rail track / recliner lever assembly', extraParts: 'Seatbelt buckle pretensioner, lumbar cushion, and custom seat covers' },
      { issue: 'Dashboard rattle / broken AC vent', mainPart: 'AC vent louver / dashboard trim bezel', extraParts: 'Cabin AC filter, dashboard non-slip mat, and dual-channel dashcam' }
    ]
  },
  {
    vehicleType: 'bike',
    title: 'Bike / Scooter: Outside & Inside Body Parts + Failure Replacement Guide',
    outsideSections: [
      { group: 'Front & Steering Area', items: 'Front mudguard (fender), headlight visor/windscreen, headlamp housing, front fork covers/gaiters, handlebar, bar-end weights, and left/right side-view mirrors.' },
      { group: 'Center & Tank Area', items: 'Fuel tank, fuel tank cap, tank shrouds/cowls, side body panels (left & right), engine belly pan/cowl, and under-seat storage bucket (scooters).' },
      { group: 'Rear & Protection', items: 'Rear tail panel/cowl, rear mudguard (hugger), pillion grab rail, chain cover/guard, saree guard, leg/crash guard, main stand, and side stand.' }
    ],
    insideSections: [
      { group: 'Frame & Mounts', items: 'Main chassis tubular/perimeter frame, rear subframe, swingarm, steering T-stem (triple clamp), and rubber tank/panel grommets.' },
      { group: 'Controls & Locks', items: 'Ignition switch lock barrel, seat lock latch, fuel tap (petcock), rider & pillion footpegs, gear lever, rear brake pedal, and handlebar switchgear assemblies.' },
      { group: 'Seat & Wiring', items: 'Rider & pillion seat pan/foam/cover, battery box tray, fuse box holder, and main wiring harness clips.' }
    ],
    failureRows: [
      { issue: "Seat won't lock or open with key", mainPart: 'Seat lock latch & seat release cable', extraParts: 'Full lock set (ignition + fuel cap + seat lock) and seat rubber buffers' },
      { issue: 'Side panel / visor vibrating or cracked', mainPart: 'Side panel / headlight fairing cowl', extraParts: 'Rubber mounting grommets, panel clips, and stainless steel bolt kit' },
      { issue: 'Fuel tank leaking or rusted inside', mainPart: 'Fuel tank assembly', extraParts: 'Fuel tap (petcock), fuel level float sensor, fuel pipe, and tank pad protector' },
      { issue: 'Side mirror loose or glass cracked', mainPart: 'Left & right handlebar side mirrors', extraParts: 'Mirror adaptor mounts, handlebar rubber grips, and bar-end weights' },
      { issue: 'Speedometer needle dead / blank screen', mainPart: 'Speedometer console or speedo cable/sensor', extraParts: 'Front wheel speedo worm gear, cluster rubber dampers, and indicator bulbs' },
      { issue: 'Kick-start or gear lever bent / slipping', mainPart: 'Gear shift lever / kick-start lever', extraParts: 'Shifter shaft oil seal, footpeg rubber grips, and toe-shifter pad' },
      { issue: 'Chain noisy, loose, or jumping teeth', mainPart: 'Chain & sprocket kit (front + rear)', extraParts: 'Rear wheel rubber cush-drive dampers, chain slider pad, and chain lube' },
      { issue: 'Front fork leaking oil / bouncy ride', mainPart: 'Front fork oil seals & fork oil', extraParts: 'Fork dust seals, steering cone-set bearings, and fork gaiter boots' }
    ]
  }
];
