import 'dotenv/config';
import bcrypt from 'bcryptjs';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Order from '../models/Order.js';

const products = [
  {
    name: 'Sonic Pro Wireless Headphones',
    brand: 'Sony',
    category: 'Audio',
    price: 2499,
    originalPrice: 3299,
    stock: 24,
    featured: true,
    badge: 'Bestseller',
    rating: 4.8,
    reviewCount: 142,
    salesCount: 86,
    description: 'Studio-tuned 40mm dynamic drivers with hybrid active noise cancellation, memory foam ear cushions, and 38-hour USB-C battery life for deep focus.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Driver Unit', value: '40mm Neodymium' },
      { label: 'Connectivity', value: 'Bluetooth 5.3 + 3.5mm Aux' },
      { label: 'Battery Life', value: 'Up to 38 Hours (ANC On)' },
      { label: 'Charging', value: 'USB-C Fast Charge (10m = 5h)' }
    ]
  },
  {
    name: 'Pulse Mini Bluetooth Speaker',
    brand: 'Anker',
    category: 'Audio',
    price: 1499,
    originalPrice: 1999,
    stock: 32,
    featured: true,
    badge: 'Trending',
    rating: 4.7,
    reviewCount: 94,
    salesCount: 64,
    description: 'Anodized aluminum acoustic chassis delivering 360-degree room-filling clarity, IPX7 waterproof protection, and 16 hours of playback.',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Output Power', value: '12W Full-Range' },
      { label: 'Water Resistance', value: 'IPX7 Submersible' },
      { label: 'Battery Life', value: '16 Hours Continuous' },
      { label: 'Weight', value: '310g' }
    ]
  },
  {
    name: 'Volt 30W GaN Fast Charger',
    brand: 'Anker',
    category: 'Chargers',
    price: 899,
    originalPrice: 1199,
    stock: 50,
    featured: true,
    badge: 'Bestseller',
    rating: 4.9,
    reviewCount: 218,
    salesCount: 150,
    description: 'Gallium Nitride (GaN II) ultra-compact wall adapter engineered for cool, high-efficiency PD 3.0 fast charging across phones, tablets, and ultrabooks.',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1622445275576-721325763afe?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Max Output', value: '30W USB-C PD 3.0 / PPS' },
      { label: 'Technology', value: 'GaN II Thermal Shield' },
      { label: 'Dimensions', value: '32 × 32 × 36 mm' },
      { label: 'Safety', value: 'Over-voltage & surge guard' }
    ]
  },
  {
    name: 'Flex Braided USB-C Cable 2m',
    brand: 'Belkin',
    category: 'Cables',
    price: 399,
    originalPrice: 549,
    stock: 80,
    featured: false,
    badge: 'Sale',
    rating: 4.6,
    reviewCount: 165,
    salesCount: 192,
    description: 'Double-braided nylon 100W E-Marker cable tested for 30,000+ bends with CNC-machined aluminum strain relief collars.',
    image: 'https://images.unsplash.com/photo-1615526675159-e248c3021d3f?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1615526675159-e248c3021d3f?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Power Rating', value: '100W (20V / 5A) PD' },
      { label: 'Length', value: '2.0 Metres' },
      { label: 'Data Speed', value: '480 Mbps USB 2.0' },
      { label: 'Jacket', value: 'Aramid-reinforced Nylon' }
    ]
  },
  {
    name: 'AirLite ANC Wireless Earbuds',
    brand: 'Nothing',
    category: 'Audio',
    price: 1899,
    originalPrice: 2499,
    stock: 28,
    featured: true,
    badge: 'New',
    rating: 4.8,
    reviewCount: 78,
    salesCount: 52,
    description: 'Featherweight 4.2g true wireless earbuds featuring custom 11mm ceramic drivers, clear voice pickup mics, and a pocketable wireless charging case.',
    image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Noise Control', value: '42dB Hybrid ANC + Transparency' },
      { label: 'Total Playback', value: '32 Hours with Case' },
      { label: 'Waterproof', value: 'IP54 Sweat & Splash' },
      { label: 'Latency', value: '65ms Low-Latency Mode' }
    ]
  },
  {
    name: 'Glide Precision Wireless Mouse',
    brand: 'Logitech',
    category: 'Computer',
    price: 699,
    originalPrice: 999,
    stock: 40,
    featured: false,
    badge: 'Bestseller',
    rating: 4.7,
    reviewCount: 112,
    salesCount: 95,
    description: 'Sculpted ergonomic mouse with silent micro-switches, magnetic precision scroll wheel, and multi-device Bluetooth switching across 3 systems.',
    image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Sensor DPI', value: '400 – 4000 DPI Adjustable' },
      { label: 'Multi-Host', value: 'Up to 3 Devices (BT + 2.4GHz)' },
      { label: 'Battery', value: 'USB-C Rechargeable (70 Days)' },
      { label: 'Clicks', value: 'Silent Tactile Switches' }
    ]
  },
  {
    name: 'Tactile Mechanical RGB Keyboard',
    brand: 'Keychron',
    category: 'Computer',
    price: 2799,
    originalPrice: 3499,
    stock: 8,
    featured: true,
    badge: 'Trending',
    rating: 4.9,
    reviewCount: 186,
    salesCount: 110,
    description: '75% hot-swappable aluminum mechanical keyboard with pre-lubed tactile switches, gasket mount acoustics, and Mac/Windows dual layout.',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Layout', value: '75% Compact (84 Keys)' },
      { label: 'Switches', value: 'Hot-Swappable Tactile Brown' },
      { label: 'Frame', value: 'CNC Anodized Aluminum' },
      { label: 'Mode', value: 'Wireless BT 5.1 / Wired USB-C' }
    ]
  },
  {
    name: 'PowerMax 10000mAh MagBank',
    brand: 'Anker',
    category: 'Power',
    price: 1299,
    originalPrice: 1699,
    stock: 35,
    featured: false,
    badge: 'Sale',
    rating: 4.6,
    reviewCount: 83,
    salesCount: 72,
    description: 'Slim high-density lithium-polymer power bank with 22.5W bi-directional USB-C PD, pass-through charging, and smart LED battery readout.',
    image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&h=675&q=85',
    images: [
      'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&h=675&q=85'
    ],
    specs: [
      { label: 'Capacity', value: '10,000 mAh / 37Wh (Flight Safe)' },
      { label: 'Output', value: '22.5W USB-C + 18W USB-A' },
      { label: 'Thickness', value: '14.5 mm Ultra-Slim' },
      { label: 'Protection', value: 'MultiProtect 10-point safety' }
    ]
  },
  {
    name: 'Adjustable Aluminium Laptop Stand',
    brand: 'Spigen',
    category: 'Computer',
    price: 999,
    originalPrice: 1399,
    stock: 22,
    featured: false,
    badge: '',
    rating: 4.5,
    reviewCount: 54,
    salesCount: 41,
    description: 'Precision CNC-milled aerospace aluminum riser with 6 ergonomic tilt angles, silicone anti-slip pads, and open airflow cooling.',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Compatibility', value: '11" to 16" Laptops & Tablets' },
      { label: 'Material', value: '4mm Sandblasted Aluminum' },
      { label: 'Load Capacity', value: 'Up to 8 kg' },
      { label: 'Folded Size', value: '240 × 45 × 12 mm' }
    ]
  },
  {
    name: 'AeroWeave Smart Watch Strap Set',
    brand: 'Spigen',
    category: 'Wearables',
    price: 549,
    originalPrice: 799,
    stock: 60,
    featured: false,
    badge: 'New',
    rating: 4.5,
    reviewCount: 47,
    salesCount: 38,
    description: 'Breathable fluoroelastomer and woven nylon dual strap bundle with quick-release titanium-finish lugs for all-day comfort.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Lug Width', value: '20mm / 22mm Quick-Release' },
      { label: 'Materials', value: 'Fluoroelastomer + Woven Nylon' },
      { label: 'Wrist Fit', value: '140mm – 215mm' },
      { label: 'Pack Contents', value: '2 Straps (Sport + Everyday)' }
    ]
  },
  {
    name: 'MagCharge 65W GaN Desktop Hub',
    brand: 'Belkin',
    category: 'Chargers',
    price: 2199,
    originalPrice: 2799,
    stock: 6,
    featured: false,
    badge: 'New',
    rating: 4.8,
    reviewCount: 39,
    salesCount: 34,
    description: '3-port 65W GaN desktop charging station capable of powering a MacBook Air, phone, and earbuds simultaneously from one sleek block.',
    image: 'https://images.unsplash.com/photo-1618410320928-25228d811631?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1618410320928-25228d811631?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Ports', value: '2× USB-C PD + 1× USB-A QC' },
      { label: 'Total Output', value: '65W Dynamic Power Sharing' },
      { label: 'Cord Length', value: '1.5m Detachable AC Cable' },
      { label: 'Warranty', value: '2 Years ElectroHub Care' }
    ]
  },
  {
    name: 'ThunderLink 7-in-1 USB-C Hub',
    brand: 'ElectroHub',
    category: 'Cables',
    price: 1699,
    originalPrice: 2199,
    stock: 19,
    featured: false,
    badge: 'Trending',
    rating: 4.7,
    reviewCount: 61,
    salesCount: 57,
    description: '4K 60Hz HDMI, 100W PD pass-through, Gigabit Ethernet, and dual USB 3.2 Gen 2 ports in a pocket-ready anodized aluminum shell.',
    image: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Video Output', value: 'HDMI 4K @ 60Hz HDR' },
      { label: 'Power Delivery', value: '100W USB-C Pass-Through' },
      { label: 'Card Reader', value: 'SD / microSD UHS-I' },
      { label: 'Network', value: 'RJ45 1000 Mbps Ethernet' }
    ]
  },
  {
    name: 'Orbit ANC Wireless Headphones',
    brand: 'Sony',
    category: 'Audio',
    price: 4299,
    originalPrice: 5499,
    stock: 18,
    featured: true,
    badge: 'New',
    rating: 4.8,
    reviewCount: 67,
    salesCount: 39,
    description: 'Comfort-fit over-ear headphones with adaptive noise cancellation, multipoint Bluetooth, and up to 40 hours of listening between charges.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Noise Control', value: 'Adaptive hybrid ANC' },
      { label: 'Connectivity', value: 'Bluetooth 5.3 multipoint' },
      { label: 'Battery Life', value: 'Up to 40 hours' },
      { label: 'Charging', value: 'USB-C quick charge' }
    ]
  },
  {
    name: 'EchoBeat Portable Bluetooth Speaker',
    brand: 'Anker',
    category: 'Audio',
    price: 2299,
    originalPrice: 2999,
    stock: 26,
    featured: false,
    badge: 'Trending',
    rating: 4.7,
    reviewCount: 58,
    salesCount: 46,
    description: 'Compact stereo speaker with punchy bass, clear vocals, IP67 dust and water resistance, and a detachable carry loop for travel.',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Output', value: '20W stereo sound' },
      { label: 'Water Resistance', value: 'IP67 dust and water resistant' },
      { label: 'Battery Life', value: 'Up to 18 hours' },
      { label: 'Connectivity', value: 'Bluetooth 5.3' }
    ]
  },
  {
    name: 'Streamline USB Podcast Microphone',
    brand: 'Maono',
    category: 'Audio',
    price: 3199,
    originalPrice: 3999,
    stock: 14,
    featured: false,
    badge: 'Bestseller',
    rating: 4.6,
    reviewCount: 42,
    salesCount: 31,
    description: 'Plug-and-play USB condenser microphone with a cardioid pickup pattern, onboard gain control, and a desktop stand for calls and recordings.',
    image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Pickup Pattern', value: 'Cardioid condenser' },
      { label: 'Connection', value: 'USB-C, plug and play' },
      { label: 'Monitoring', value: '3.5mm zero-latency output' },
      { label: 'Compatibility', value: 'Windows, macOS, and USB-C tablets' }
    ]
  },
  {
    name: 'VoltStation 100W GaN Charger',
    brand: 'ElectroHub',
    category: 'Chargers',
    price: 2799,
    originalPrice: 3499,
    stock: 21,
    featured: true,
    badge: 'New',
    rating: 4.8,
    reviewCount: 36,
    salesCount: 28,
    description: 'Four-port GaN wall charger with smart power sharing for laptops, phones, and accessories, replacing multiple adapters in your travel kit.',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=85',
      'https://images.unsplash.com/photo-1622445275576-721325763afe?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Maximum Output', value: '100W USB-C PD' },
      { label: 'Ports', value: '3× USB-C + 1× USB-A' },
      { label: 'Power Sharing', value: 'Automatic multi-device distribution' },
      { label: 'Safety', value: 'Over-temperature and surge protection' }
    ]
  },
  {
    name: 'FoldCharge 3-in-1 Wireless Stand',
    brand: 'Belkin',
    category: 'Chargers',
    price: 2499,
    originalPrice: 3199,
    stock: 17,
    featured: false,
    badge: 'Sale',
    rating: 4.6,
    reviewCount: 29,
    salesCount: 22,
    description: 'Foldable magnetic charging stand keeps a phone, earbuds, and smartwatch powered from one compact USB-C connection at home or away.',
    image: 'https://images.unsplash.com/photo-1618410320928-25228d811631?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1618410320928-25228d811631?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Charging Surface', value: 'Phone, earbuds, and smartwatch' },
      { label: 'Phone Output', value: 'Up to 15W wireless' },
      { label: 'Connection', value: 'USB-C input' },
      { label: 'Design', value: 'Fold-flat travel stand' }
    ]
  },
  {
    name: 'FlexCore 240W USB-C Cable 2m',
    brand: 'Belkin',
    category: 'Cables',
    price: 699,
    originalPrice: 899,
    stock: 54,
    featured: false,
    badge: 'Bestseller',
    rating: 4.7,
    reviewCount: 73,
    salesCount: 101,
    description: 'Durable 2-metre braided USB-C cable supports high-wattage laptop charging and dependable everyday data transfer.',
    image: 'https://images.unsplash.com/photo-1615526675159-e248c3021d3f?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1615526675159-e248c3021d3f?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Power', value: 'Up to 240W USB-C PD 3.1' },
      { label: 'Length', value: '2 metres' },
      { label: 'Jacket', value: 'Abrasion-resistant braided nylon' },
      { label: 'Compatibility', value: 'USB-C phones, tablets, and laptops' }
    ]
  },
  {
    name: 'Thunderbolt 4 12-in-1 Desk Dock',
    brand: 'ElectroHub',
    category: 'Cables',
    price: 5999,
    originalPrice: 7499,
    stock: 9,
    featured: true,
    badge: 'New',
    rating: 4.8,
    reviewCount: 24,
    salesCount: 16,
    description: 'Desktop docking station expands a single laptop connection into high-speed storage, wired networking, displays, and everyday USB accessories.',
    image: 'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Host Connection', value: 'Thunderbolt 4 USB-C' },
      { label: 'Video', value: 'Dual display support' },
      { label: 'Networking', value: 'Gigabit Ethernet' },
      { label: 'Power Delivery', value: 'Up to 90W to the host' }
    ]
  },
  {
    name: 'ClearView 4K USB Webcam',
    brand: 'Logitech',
    category: 'Computer',
    price: 3499,
    originalPrice: 4299,
    stock: 13,
    featured: false,
    badge: 'Trending',
    rating: 4.7,
    reviewCount: 45,
    salesCount: 33,
    description: '4K webcam with autofocus, dual noise-reducing microphones, and a privacy shutter for sharp video calls and remote presentations.',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Resolution', value: '4K Ultra HD' },
      { label: 'Focus', value: 'Autofocus with light correction' },
      { label: 'Microphones', value: 'Dual noise-reducing microphones' },
      { label: 'Privacy', value: 'Integrated lens shutter' }
    ]
  },
  {
    name: 'ErgoLift Dual Monitor Arm',
    brand: 'Spigen',
    category: 'Computer',
    price: 2899,
    originalPrice: 3599,
    stock: 11,
    featured: false,
    badge: 'Sale',
    rating: 4.5,
    reviewCount: 31,
    salesCount: 19,
    description: 'Adjustable dual-screen desk mount frees workspace and lets you set comfortable monitor height, tilt, and viewing angle.',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Screen Size', value: '17 to 32 inches per monitor' },
      { label: 'Mounting', value: 'Desk clamp or grommet' },
      { label: 'Movement', value: 'Tilt, swivel, and height adjustment' },
      { label: 'Load Capacity', value: 'Up to 9 kg per arm' }
    ]
  },
  {
    name: 'QuietFlow Ergonomic Wireless Mouse',
    brand: 'Logitech',
    category: 'Computer',
    price: 1199,
    originalPrice: 1599,
    stock: 34,
    featured: false,
    badge: 'Bestseller',
    rating: 4.7,
    reviewCount: 62,
    salesCount: 48,
    description: 'Comfort-contoured wireless mouse with quiet-click buttons, adjustable precision tracking, and Bluetooth plus USB receiver connectivity.',
    image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Connectivity', value: 'Bluetooth and 2.4GHz receiver' },
      { label: 'Sensor', value: 'Adjustable up to 4000 DPI' },
      { label: 'Buttons', value: 'Quiet-click switches' },
      { label: 'Battery', value: 'USB-C rechargeable' }
    ]
  },
  {
    name: 'PowerCore 20000 65W Power Bank',
    brand: 'Anker',
    category: 'Power',
    price: 3299,
    originalPrice: 3999,
    stock: 20,
    featured: true,
    badge: 'Bestseller',
    rating: 4.8,
    reviewCount: 51,
    salesCount: 37,
    description: 'High-capacity portable battery provides fast USB-C charging for phones, tablets, and compatible laptops, with a clear battery display.',
    image: 'https://images.unsplash.com/photo-1566554738544-d962991c3fee?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1566554738544-d962991c3fee?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Capacity', value: '20,000 mAh' },
      { label: 'USB-C Output', value: 'Up to 65W PD' },
      { label: 'Ports', value: '2× USB-C + 1× USB-A' },
      { label: 'Display', value: 'Live battery percentage' }
    ]
  },
  {
    name: 'AeroFit Quick-Release Watch Strap Set',
    brand: 'Spigen',
    category: 'Wearables',
    price: 799,
    originalPrice: 1099,
    stock: 42,
    featured: false,
    badge: 'New',
    rating: 4.5,
    reviewCount: 27,
    salesCount: 18,
    description: 'Two lightweight quick-release watch bands give you a breathable option for workouts and a comfortable finish for everyday wear.',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85'
    ],
    specs: [
      { label: 'Band Width', value: '20mm quick-release' },
      { label: 'Materials', value: 'Woven nylon and soft-touch silicone' },
      { label: 'Wrist Fit', value: '140mm to 215mm' },
      { label: 'Pack Contents', value: '2 interchangeable bands' }
    ]
  }
];

try {
  await connectDB();
  const seededProducts = [];
  let addedProducts = 0;
  for (const product of products) {
    let storedProduct = await Product.findOne({ name: product.name });
    if (!storedProduct) {
      storedProduct = await Product.create(product);
      addedProducts += 1;
    }
    seededProducts.push(storedProduct);
  }

  const demoAccounts = [
    {
      name: 'Alex Mercer (Admin)',
      email: 'admin@electrohub.dev',
      passwordPlain: 'Admin@1234',
      role: 'admin',
      phone: '+91 98765 00001'
    },
    {
      name: 'Priya Nair (Operations Staff)',
      email: 'staff@electrohub.dev',
      passwordPlain: 'Staff@1234',
      role: 'admin',
      phone: '+91 98765 00002'
    },
    {
      name: 'Rohan Sharma (Customer)',
      email: 'customer@electrohub.dev',
      passwordPlain: 'Customer@1234',
      role: 'user',
      phone: '+91 98765 43210',
      addresses: [
        {
          label: 'Home',
          fullName: 'Rohan Sharma',
          phone: '+91 98765 43210',
          address: '402 Titanium Residency, SG Highway',
          city: 'Ahmedabad',
          postalCode: '380054',
          isDefault: true
        }
      ],
    }
  ];

  let customerUser = null;
  let addedAccounts = 0;
  for (const acc of demoAccounts) {
    const existing = await User.findOne({ email: acc.email });
    if (existing) {
      if (acc.role === 'user' && existing.role === 'user') customerUser = existing;
      continue;
    }

    const hashed = await bcrypt.hash(acc.passwordPlain, 12);
    const created = await User.create({
      name: acc.name,
      email: acc.email,
      password: hashed,
      role: acc.role,
      phone: acc.phone,
      addresses: acc.addresses || [],
      wishlist: acc.role === 'user'
        ? [seededProducts[0]._id, seededProducts[4]._id]
        : []
    });
    addedAccounts += 1;
    if (acc.role === 'user') customerUser = created;
  }

  const existingOrdersCount = await Order.countDocuments();
  let addedOrders = 0;
  if (existingOrdersCount === 0 && customerUser) {
    const p1 = seededProducts[0];
    const p2 = seededProducts[2];
    const p3 = seededProducts[6];

    const now = Date.now();
    const seededOrders = await Order.insertMany([
      {
        user: customerUser._id,
        items: [
          { product: p1._id, name: p1.name, image: p1.image, price: p1.price, quantity: 1 },
          { product: p2._id, name: p2.name, image: p2.image, price: p2.price, quantity: 2 }
        ],
        shippingAddress: customerUser.addresses[0],
        subtotal: p1.price + p2.price * 2,
        shippingFee: 0,
        deliveryMethod: 'standard',
        paymentMethod: 'cod',
        total: p1.price + p2.price * 2,
        status: 'Delivered',
        statusHistory: [
          { status: 'Placed', note: 'Order confirmed', at: new Date(now - 5 * 86400000) },
          { status: 'Processing', note: 'Packed at hub', at: new Date(now - 4 * 86400000) },
          { status: 'Shipped', note: 'Out via ElectroExpress', at: new Date(now - 2 * 86400000) },
          { status: 'Delivered', note: 'Delivered to customer', at: new Date(now - 1 * 86400000) }
        ],
        createdAt: new Date(now - 5 * 86400000)
      },
      {
        user: customerUser._id,
        items: [
          { product: p3._id, name: p3.name, image: p3.image, price: p3.price, quantity: 1 }
        ],
        shippingAddress: customerUser.addresses[0],
        subtotal: p3.price,
        shippingFee: 99,
        deliveryMethod: 'express',
        paymentMethod: 'cod',
        total: p3.price + 99,
        status: 'Shipped',
        statusHistory: [
          { status: 'Placed', note: 'Order confirmed', at: new Date(now - 2 * 86400000) },
          { status: 'Processing', note: 'Quality checked', at: new Date(now - 1 * 86400000) },
          { status: 'Shipped', note: 'In transit via Express', at: new Date(now - 12 * 3600000) }
        ],
        createdAt: new Date(now - 2 * 86400000)
      }
    ]);
    addedOrders = seededOrders.length;
  }

  console.log(
    `Added ${addedProducts} products, ${addedAccounts} demo accounts, and ${addedOrders} sample orders. Existing records were preserved.`
  );
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
