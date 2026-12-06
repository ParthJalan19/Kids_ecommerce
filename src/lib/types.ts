export type CategorySlug =
  | "clothing"
  | "toys"
  | "nursery"
  | "feeding"
  | "gear"
  | "bath-care";

export interface Category {
  slug: CategorySlug;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  image: string;
  accentBg: string;
  itemCountLabel: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  category: CategorySlug;
  price: number; // INR
  compareAtPrice?: number; // INR
  badge?: "Best Seller" | "New" | "Organic" | "Limited" | "-15%";
  rating: number;
  reviewCount: number;
  image: string;
  gallery: string[];
  colors: ProductColor[];
  sizes: string[];
  fabric: string;
  craftOrigin: string;
  care: string[];
  description: string;
  highlights: string[];
  inStock: boolean;
  codEligible: boolean;
  featured?: boolean;
  newArrival?: boolean;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

export type PaymentMethod =
  | "razorpay"
  | "upi"
  | "card"
  | "bank_transfer"
  | "cod";

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: "paid" | "pending_verification" | "cod_confirmed";
  paymentReference: string;
  promoCode?: string;
  giftWrap: boolean;
  giftNote?: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  giftWrapFee: number;
  codFee: number;
  gstAmount: number;
  total: number;
  status:
    | "Order Placed"
    | "Quality Checked"
    | "Packed in Keepsake Box"
    | "Shipped"
    | "Delivered";
  estimatedDelivery: string;
}
