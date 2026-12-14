export type PageId = 'home' | 'products' | 'about' | 'order' | 'contact' | 'admin';

export type ProductCategory = 'all' | 'layer-cake' | 'cupcake';

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export type InquiryStatus = 'unread' | 'replied';

export interface CakeProduct {
  id: string;
  name: string;
  englishName: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  servingLabel: string;
  price: number;
  description: string;
  ingredients: string[];
  image: string;
  accentTone: 'rose' | 'cocoa' | 'cream';
  featuredTag?: string;
  isAvailable?: boolean;
  isFromDatabase?: boolean;
}

export interface OrderRecord {
  id?: string;
  orderCode: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  customerName: string;
  phone: string;
  pickupDate: string;
  notes: string;
  status: OrderStatus;
  customerUid: string;
  createdAt: string;
}

export interface InquiryRecord {
  id: string;
  senderName: string;
  senderContact: string;
  messageText: string;
  status: InquiryStatus;
  senderUid: string;
  createdAt: string;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'staff';
  createdAt: string;
}
