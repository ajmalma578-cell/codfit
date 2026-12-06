export type MainDepartment = 'Clothing' | 'Sunglasses' | 'Accessories';

export interface ProductSpecs {
  fabricOrMaterial: string;
  origin: string;
  careInstructions: string;
  fitOrDimensions: string;
  // Sunglasses specific
  frameColour?: string;
  lensColour?: string;
  frameMaterial?: string;
  lensMaterial?: string;
  uvProtection?: string;
  polarization?: string;
  // Horology / Accessories specific
  movementOrHardware?: string;
  waterResistance?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  roleOrCity: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  department: MainDepartment;
  category: string;
  collection: 'New Arrivals' | 'Signature' | 'Atelier Limited' | 'Best Sellers' | 'Archive Sale';
  priceINR: number;
  discountPriceINR?: number;
  colors: { name: string; hex: string }[];
  sizes: string[];
  primaryImage: string;
  secondaryImage: string;
  gallery: string[];
  isNewArrival?: boolean;
  isFeatured?: boolean;
  is3DShowcaseAvailable?: boolean;
  threeDModelType?: 'sunglasses' | 'watch' | 'sculpture' | 'flacon';
  stock: number;
  description: string;
  editorialNote: string;
  specs: ProductSpecs;
  reviews: ProductReview[];
}

export interface CartItem {
  productId: string;
  size: string;
  color: string;
  quantity: number;
  savedForLater?: boolean;
}

export interface Coupon {
  code: string;
  description: string;
  discountPercent: number;
  minOrderINR: number;
  active: boolean;
}

export interface OrderItem {
  productId: string;
  name: string;
  priceINR: number;
  size: string;
  color: string;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    city: string;
    state: string;
    pinCode: string;
  };
  items: OrderItem[];
  subtotalINR: number;
  discountINR: number;
  shippingINR: number;
  totalINR: number;
  couponCode?: string;
  paymentMethod: 'Razorpay' | 'UPI' | 'Card' | 'NetBanking' | 'COD';
  status: 'Confirmed' | 'In Atelier' | 'Dispatched' | 'Delivered' | 'Return Requested' | 'Exchange Requested' | 'Cancelled';
  trackingNumber: string;
  createdAt: string;
  estimatedDelivery: string;
  returnReason?: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  tier: 'Private Client' | 'Atelier Member' | 'Founder Circle';
  savedAddresses: {
    id: string;
    label: string;
    line1: string;
    city: string;
    state: string;
    pinCode: string;
    isDefault: boolean;
  }[];
}

export interface PromotionalBanner {
  id: string;
  headline: string;
  subheadline: string;
  ctaText: string;
  targetDepartment: MainDepartment | 'All';
  active: boolean;
}
