export interface ApiImage {
  url: string;
  publicId?: string;
}

export interface Facility {
  _id: string;
  name: string;
  zone: string;
  description: string;
  images: ApiImage[];
  equipment: string[];
  services: string[];
  isActive: boolean;
}

export interface MembershipPlan {
  _id: string;
  name: string;
  durationMonths: 1 | 3 | 12;
  price: number;
  description: string;
  benefits: string[];
  isActive: boolean;
}

export interface TrainerProfile {
  _id: string;
  name: string;
  image?: ApiImage;
  experienceYears: number;
  specialization: string;
  bio: string;
  isActive: boolean;
}

export interface PTPackage {
  _id: string;
  name: string;
  description: string;
  duration: string;
  price: number;
  trainerId?: {
    _id: string;
    name: string;
    specialization?: string;
  };
  isActive: boolean;
}

export interface SupplementProduct {
  _id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  discountPrice?: number;
  stock: number;
  SKU: string;
  images: ApiImage[];
  description: string;
  isActive: boolean;
}

export interface PublicSiteSettings {
  businessInfo: {
    gymName: string;
    tagline: string;
    address: string;
    phone: string;
    email: string;
    operatingHours: string;
    googleMapsUrl: string;
  };
  shippingConfig: {
    flatShippingFee: number;
    freeShippingThreshold: number;
    pickupAvailable: boolean;
  };
  policies: {
    cancellationPolicy?: string;
  };
  isPaymentEnabled: boolean;
}

export interface CartItem {
  product: SupplementProduct;
  quantity: number;
}
