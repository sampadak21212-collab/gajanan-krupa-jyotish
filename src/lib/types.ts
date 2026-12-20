export type Locale = "mr" | "hi" | "en";

export interface LocalizedText {
  mr: string;
  hi: string;
  en: string;
}

export interface LocalizedList {
  mr: string[];
  hi: string[];
  en: string[];
}

export type PaymentStatus =
  | "Pending"
  | "Paid"
  | "Failed"
  | "Refunded"
  | "Payment Verification Required";

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled"
  | "Rejected";

export type EnrolmentStatus = "Pending" | "Confirmed" | "Completed" | "Cancelled";

export type OrderStatus =
  | "Order Requested"
  | "Confirmed"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export type FeedbackStatus = "Pending Review" | "Approved" | "Hidden";

export type ConsultationMode = "online" | "offline";

export interface SiteSettings {
  businessName: LocalizedText;
  tagline: LocalizedText;
  heroTitle: LocalizedText;
  heroSubtitle: LocalizedText;
  heroBannerUrl: string;
  logoUrl: string; // empty string = show animated placeholder emblem
  logoIsPlaceholder: boolean;
  astrologerName: LocalizedText;
  astrologerRole: LocalizedText;
  astrologerPhotoUrl: string;
  aboutIntro: LocalizedText;
  aboutApproach: LocalizedText;
  experienceYears: number;
  consultationsCount: number;
  studentsCount: number;
  qualifications: LocalizedList;
  expertiseAreas: LocalizedList;
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    address: LocalizedText;
    mapUrl: string;
    openingHours: LocalizedText;
    visitInstructions: LocalizedText;
    onlinePlatformNote: LocalizedText;
    isPlaceholder: boolean;
  };
  social: {
    youtube: string;
    instagram: string;
    facebook: string;
    telegram: string;
  };
  languages: {
    defaultLocale: Locale;
    enabled: Locale[];
  };
  shippingCharge: number;
  freeShippingAbove: number;
  onlinePaymentDiscountNote: LocalizedText;
}

export interface ServiceType {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  durationMinutes: number;
  onlineFee: number;
  offlineFee: number;
  existingCustomerFree?: boolean;
  active: boolean;
  icon: string;
}

export interface Course {
  id: string;
  slug: string;
  title: LocalizedText;
  shortDescription: LocalizedText;
  level: LocalizedText;
  duration: LocalizedText;
  mode: "online" | "offline" | "hybrid";
  syllabus: LocalizedList;
  startDate: string;
  batchDetails: LocalizedText;
  totalSeats: number;
  enrolledSeats: number;
  fee: number;
  imageUrl: string;
  published: boolean;
  createdAt: string;
}

export interface CourseEnrolment {
  id: string;
  reference: string;
  courseId: string;
  courseTitle: string;
  studentName: string;
  phone: string;
  email?: string;
  preferredLanguage: Locale;
  notes?: string;
  amount: number;
  paymentMethod: "razorpay_mock" | "upi_manual";
  paymentStatus: PaymentStatus;
  enrolmentStatus: EnrolmentStatus;
  paymentRef?: string;
  createdAt: string;
}

export interface GemstoneVariant {
  id: string;
  weight: number;
  unit: "ratti" | "carat" | "gram";
  price: number;
  stockQty: number;
}

export interface GemstoneProduct {
  id: string;
  name: LocalizedText;
  planet: LocalizedText;
  description: LocalizedText;
  images: string[];
  origin: LocalizedText;
  quality: LocalizedText;
  certification: LocalizedText;
  orderInstructions: LocalizedText;
  variants: GemstoneVariant[];
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
  published: boolean;
  createdAt: string;
}

export interface GemstoneOrder {
  id: string;
  reference: string;
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
  subtotal: number;
  shipping: number;
  total: number;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  pincode: string;
  notes?: string;
  preferredLanguage: Locale;
  paymentMethod: "razorpay_mock" | "upi_manual" | "order_request";
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  paymentRef?: string;
  createdAt: string;
}

export interface AvailabilityConfig {
  workingDays: number[]; // 0=Sun..6=Sat
  startTime: string; // "09:30"
  endTime: string; // "19:30"
  slotDurationMinutes: number;
  blockedDates: string[]; // "YYYY-MM-DD"
  bufferMinutes: number;
}

export interface Appointment {
  id: string;
  reference: string;
  serviceId: string;
  serviceName: string;
  mode: ConsultationMode;
  date: string; // YYYY-MM-DD
  slot: string; // "10:00"
  customerName: string;
  phone: string;
  email?: string;
  preferredLanguage: Locale;
  purpose?: string;
  birthDetails?: string;
  fee: number;
  paymentMethod: "razorpay_mock" | "upi_manual";
  paymentStatus: PaymentStatus;
  bookingStatus: AppointmentStatus;
  meetingLink?: string;
  visitInstructions?: string;
  paymentRef?: string;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  internalRef: string;
  providerRef: string;
  method: "razorpay_mock" | "upi_manual" | "order_request";
  entityType: "appointment" | "course" | "gemstone";
  entityId: string;
  entityRef: string;
  customerName: string;
  amount: number;
  currency: "INR";
  status: PaymentStatus;
  verifiedServerSide: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Feedback {
  id: string;
  name: string;
  rating: number;
  message: string;
  language: Locale;
  status: FeedbackStatus;
  createdAt: string;
}

export interface YouTubeVideo {
  id: string;
  videoId: string;
  url: string;
  title: LocalizedText;
  description: LocalizedText;
  order: number;
  active: boolean;
}

export interface GalleryItem {
  id: string;
  type: "image" | "video";
  url: string;
  category: string;
  caption: LocalizedText;
  order: number;
  active: boolean;
  createdAt: string;
}

export type PoojaPriceType = "fixed" | "range";

export interface PoojaService {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number; // Numeric base price (for fixed, the exact price; for range, equals minPrice)
  minPrice?: number | null;
  maxPrice?: number | null;
  priceType: PoojaPriceType;
  category: string;
  image: string;
  gallery: string[];
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type PoojaBookingStatus =
  | "New"
  | "Contacted"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export interface PoojaBooking {
  id: string;
  reference: string;
  poojaId: string;
  poojaName: string;
  poojaPriceLabel: string;
  customerName: string;
  phone: string;
  email?: string;
  preferredDate: string; // YYYY-MM-DD
  location: string;
  requirements?: string;
  status: PoojaBookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // salt:scryptHash
  role: "owner" | "staff";
  active: boolean;
}

export interface StoreData {
  admins: AdminUser[];
  settings: SiteSettings;
  services: ServiceType[];
  courses: Course[];
  enrolments: CourseEnrolment[];
  gemstones: GemstoneProduct[];
  orders: GemstoneOrder[];
  availability: AvailabilityConfig;
  appointments: Appointment[];
  payments: PaymentRecord[];
  feedback: Feedback[];
  youtubeVideos: YouTubeVideo[];
  gallery: GalleryItem[];
  poojaServices: PoojaService[];
  poojaBookings: PoojaBooking[];
}
