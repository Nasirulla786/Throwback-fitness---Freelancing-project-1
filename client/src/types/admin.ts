export type UserRole = "USER" | "ADMIN";
export type AccountStatus = "ACTIVE" | "SUSPENDED";
export type MembershipStatus = "PENDING_PAYMENT" | "ACTIVE" | "EXPIRED" | "CANCELLED";
export type OrderStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";
export type PaymentStatus =
  | "PENDING"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "REJECTED"
  | "REFUNDED";
export type PTApplicationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";

export interface AdminMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  accountStatus: AccountStatus;
  authProvider: "EMAIL" | "GOOGLE";
  city: string;
  createdAt: string;
}

export interface AdminMembershipPlan {
  id: string;
  name: string;
  durationMonths: 1 | 3 | 12;
  price: number;
  benefits: string[];
  description: string;
  isActive: boolean;
  updatedAt: string;
}

export interface AdminMembershipRecord {
  id: string;
  userId: string;
  memberName: string;
  memberEmail: string;
  planId: string;
  planName: string;
  durationMonths: 1 | 3 | 12;
  amount: number;
  startDate: string | null;
  expiryDate: string | null;
  status: MembershipStatus;
  paymentId: string;
  createdAt: string;
}

export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  category: "Protein" | "Pre-Workout" | "Creatine" | "Recovery";
  price: number;
  discountPrice?: number;
  stock: number;
  description: string;
  image: string;
  isActive: boolean;
  updatedAt: string;
}

export interface AdminOrderItem {
  productId: string;
  name: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  items: AdminOrderItem[];
  subtotal: number;
  shippingCharges: number;
  totalAmount: number;
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    postalCode: string;
  };
  orderStatus: OrderStatus;
  paymentId: string;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface PaymentStatusEvent {
  status: PaymentStatus;
  changedBy: string;
  reason?: string;
  changedAt: string;
}

export interface AdminPayment {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  purchaseType: "MEMBERSHIP" | "ORDER";
  purchaseId: string;
  purchaseReference: string;
  amount: number;
  utrNumber: string;
  screenshotUrl: string;
  status: PaymentStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  statusHistory: PaymentStatusEvent[];
  createdAt: string;
}

export interface AdminTrainer {
  id: string;
  name: string;
  specialization: string;
  experienceYears: number;
  bio: string;
  image: string;
  isActive: boolean;
}

export interface AdminPTPackage {
  id: string;
  name: string;
  duration: string;
  price: number;
  trainerId: string;
  trainerName: string;
  description: string;
  isActive: boolean;
}

export interface AdminPTApplication {
  id: string;
  userId: string;
  memberName: string;
  memberEmail: string;
  packageId: string;
  packageName: string;
  preferredTime: string;
  message: string;
  status: PTApplicationStatus;
  adminNotes: string;
  createdAt: string;
}

export interface AdminFacility {
  id: string;
  name: string;
  zone: string;
  description: string;
  image: string;
  equipment: string[];
  services: string[];
  isActive: boolean;
}

export interface AdminSiteSettings {
  gymName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  operatingHours: string;
  googleMapsUrl: string;
  flatShippingFee: number;
  freeShippingThreshold: number;
  pickupAvailable: boolean;
  cancellationPolicy: string;
  upiId: string;
  activeQrImage: string;
  paymentInstructions: string;
  isPaymentEnabled: boolean;
}

export interface AdminAuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  reason: string;
  createdAt: string;
}

export interface AdminNotification {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  route: string;
  unread: boolean;
}
