import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { CAKE_PRODUCTS } from '../data/bakeryData';
import {
  AdminUserRecord,
  CakeProduct,
  InquiryRecord,
  InquiryStatus,
  OrderRecord,
  OrderStatus,
} from '../types/bakery';

function formatTimestamp(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toLocaleString('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }
  if (typeof ts === 'string' && ts) return ts;
  return 'เมื่อสักครู่';
}

function sanitizeId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `item-${Date.now()}`;
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// ---------------- PRODUCTS ----------------

export async function fetchProducts(): Promise<{
  products: CakeProduct[];
  seededInDb: boolean;
}> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) {
      return {
        products: CAKE_PRODUCTS.map((p) => ({
          ...p,
          isAvailable: true,
          isFromDatabase: false,
        })),
        seededInDb: false,
      };
    }
    const items: CakeProduct[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        englishName: String(data.englishName || ''),
        category: data.category === 'cupcake' ? 'cupcake' : 'layer-cake',
        categoryLabel: String(data.categoryLabel || 'เค้กปอนด์'),
        servingLabel: String(data.servingLabel || ''),
        price: Number(data.price || 0),
        description: String(data.description || ''),
        ingredients: Array.isArray(data.ingredients)
          ? data.ingredients.map(String).slice(0, 8)
          : ['วัตถุดิบคุณภาพ'],
        image: String(data.image || CAKE_PRODUCTS[0].image),
        accentTone:
          data.accentTone === 'cocoa' || data.accentTone === 'cream'
            ? data.accentTone
            : 'rose',
        featuredTag: data.featuredTag ? String(data.featuredTag) : undefined,
        isAvailable: data.isAvailable !== false,
        isFromDatabase: true,
      };
    });
    return { products: items, seededInDb: true };
  } catch (error) {
    // Public catalog fallback on transient error, or throw structured permission error if authenticated admin
    if (auth.currentUser) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
    return {
      products: CAKE_PRODUCTS.map((p) => ({
        ...p,
        isAvailable: true,
        isFromDatabase: false,
      })),
      seededInDb: false,
    };
  }
}

export async function seedDefaultProducts(): Promise<void> {
  for (const item of CAKE_PRODUCTS) {
    const productId = sanitizeId(item.id);
    const path = `products/${productId}`;
    try {
      const payload: Record<string, unknown> = {
        name: item.name.slice(0, 80),
        englishName: item.englishName.slice(0, 100),
        category: item.category,
        categoryLabel: item.categoryLabel.slice(0, 40),
        servingLabel: item.servingLabel.slice(0, 80),
        price: Number(item.price),
        description: item.description.slice(0, 500),
        ingredients: item.ingredients.slice(0, 8).map((s) => s.slice(0, 100)),
        image: item.image.slice(0, 300),
        accentTone: item.accentTone,
        isAvailable: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (item.featuredTag) {
        payload.featuredTag = item.featuredTag.slice(0, 40);
      }
      await setDoc(doc(db, 'products', productId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export interface SaveProductInput {
  id: string;
  name: string;
  englishName: string;
  category: 'layer-cake' | 'cupcake';
  categoryLabel: string;
  servingLabel: string;
  price: number;
  description: string;
  ingredients: string[];
  image: string;
  accentTone: 'rose' | 'cocoa' | 'cream';
  featuredTag?: string;
  isAvailable: boolean;
}

export async function saveProduct(
  input: SaveProductInput,
  isNew: boolean
): Promise<void> {
  const productId = sanitizeId(input.id);
  const path = `products/${productId}`;
  const cleanIngredients = input.ingredients
    .map((s) => s.trim().slice(0, 100))
    .filter(Boolean)
    .slice(0, 8);

  if (cleanIngredients.length === 0) {
    cleanIngredients.push('วัตถุดิบโฮมเมดคัดพิเศษ');
  }

  const priceNum = Math.max(1, Math.min(100000, Math.round(Number(input.price) || 0)));

  try {
    if (isNew) {
      const payload: Record<string, unknown> = {
        name: input.name.trim().slice(0, 80),
        englishName: input.englishName.trim().slice(0, 100) || input.name.trim().slice(0, 100),
        category: input.category,
        categoryLabel: input.categoryLabel.trim().slice(0, 40),
        servingLabel: input.servingLabel.trim().slice(0, 80),
        price: priceNum,
        description: input.description.trim().slice(0, 500),
        ingredients: cleanIngredients,
        image: input.image.trim().slice(0, 300),
        accentTone: input.accentTone,
        isAvailable: input.isAvailable,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (input.featuredTag && input.featuredTag.trim()) {
        payload.featuredTag = input.featuredTag.trim().slice(0, 40);
      }
      await setDoc(doc(db, 'products', productId), payload);
    } else {
      const updates: Record<string, unknown> = {
        name: input.name.trim().slice(0, 80),
        englishName: input.englishName.trim().slice(0, 100) || input.name.trim().slice(0, 100),
        category: input.category,
        categoryLabel: input.categoryLabel.trim().slice(0, 40),
        servingLabel: input.servingLabel.trim().slice(0, 80),
        price: priceNum,
        description: input.description.trim().slice(0, 500),
        ingredients: cleanIngredients,
        image: input.image.trim().slice(0, 300),
        accentTone: input.accentTone,
        isAvailable: input.isAvailable,
        updatedAt: serverTimestamp(),
      };
      if (input.featuredTag && input.featuredTag.trim()) {
        updates.featuredTag = input.featuredTag.trim().slice(0, 40);
      }
      await updateDoc(doc(db, 'products', productId), updates);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const cleanId = sanitizeId(productId);
  const path = `products/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'products', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------- ORDERS ----------------

export interface CreateOrderInput {
  product: CakeProduct;
  quantity: number;
  customerName: string;
  phone: string;
  pickupDate: string;
  notes: string;
}

export async function createOrder(input: CreateOrderInput): Promise<OrderRecord> {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const timeSuffix = Date.now().toString(36).toUpperCase().slice(-4);
  const orderCode = `VCC-${randomDigits}${timeSuffix}`.slice(0, 24);
  const docId = sanitizeId(`ord-${Date.now()}-${randomDigits}`);
  const path = `orders/${docId}`;

  const quantity = Math.max(1, Math.min(50, Math.floor(input.quantity)));
  const unitPrice = Number(input.product.price);
  const totalPrice = unitPrice * quantity;
  const currentUser = auth.currentUser;
  const customerUid =
    currentUser && currentUser.emailVerified ? currentUser.uid : '';

  const payload = {
    orderCode,
    productId: sanitizeId(input.product.id),
    productName: input.product.name.trim().slice(0, 100),
    unitPrice,
    quantity,
    totalPrice,
    customerName: input.customerName.trim().slice(0, 100),
    phone: input.phone.trim().slice(0, 20),
    pickupDate: (input.pickupDate.trim() || 'นัดรับตามเวลาเปิดร้าน').slice(0, 40),
    notes: (input.notes.trim() || 'ไม่มีรายละเอียดเพิ่มเติม').slice(0, 500),
    status: 'pending' as OrderStatus,
    customerUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', docId), payload);
    return {
      id: docId,
      orderCode: payload.orderCode,
      productId: payload.productId,
      productName: payload.productName,
      unitPrice: payload.unitPrice,
      quantity: payload.quantity,
      totalPrice: payload.totalPrice,
      customerName: payload.customerName,
      phone: payload.phone,
      pickupDate: payload.pickupDate,
      notes: payload.notes,
      status: 'pending',
      customerUid,
      createdAt: new Date().toLocaleString('th-TH', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchOrdersForAdmin(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        orderCode: String(data.orderCode || d.id),
        productId: String(data.productId || ''),
        productName: String(data.productName || ''),
        unitPrice: Number(data.unitPrice || 0),
        quantity: Number(data.quantity || 1),
        totalPrice: Number(data.totalPrice || 0),
        customerName: String(data.customerName || ''),
        phone: String(data.phone || ''),
        pickupDate: String(data.pickupDate || ''),
        notes: String(data.notes || ''),
        status: (data.status as OrderStatus) || 'pending',
        customerUid: String(data.customerUid || ''),
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyOrders(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('customerUid', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        orderCode: String(data.orderCode || d.id),
        productId: String(data.productId || ''),
        productName: String(data.productName || ''),
        unitPrice: Number(data.unitPrice || 0),
        quantity: Number(data.quantity || 1),
        totalPrice: Number(data.totalPrice || 0),
        customerName: String(data.customerName || ''),
        phone: String(data.phone || ''),
        pickupDate: String(data.pickupDate || ''),
        notes: String(data.notes || ''),
        status: (data.status as OrderStatus) || 'pending',
        customerUid: String(data.customerUid || ''),
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  notes?: string,
  pickupDate?: string
): Promise<void> {
  const cleanId = sanitizeId(orderId);
  const path = `orders/${cleanId}`;
  const updates: Record<string, unknown> = {
    status,
    updatedAt: serverTimestamp(),
  };
  if (notes !== undefined) {
    updates.notes = notes.trim().slice(0, 500);
  }
  if (pickupDate !== undefined) {
    updates.pickupDate = pickupDate.trim().slice(0, 40);
  }
  try {
    await updateDoc(doc(db, 'orders', cleanId), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const cleanId = sanitizeId(orderId);
  const path = `orders/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'orders', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------- INQUIRIES ----------------

export async function createInquiry(input: {
  senderName: string;
  senderContact: string;
  messageText: string;
}): Promise<void> {
  const docId = sanitizeId(`inq-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`);
  const path = `inquiries/${docId}`;
  const currentUser = auth.currentUser;
  const senderUid =
    currentUser && currentUser.emailVerified ? currentUser.uid : '';

  try {
    await setDoc(doc(db, 'inquiries', docId), {
      senderName: input.senderName.trim().slice(0, 100),
      senderContact: input.senderContact.trim().slice(0, 100),
      messageText: input.messageText.trim().slice(0, 800),
      status: 'unread' as InquiryStatus,
      senderUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchInquiriesForAdmin(): Promise<InquiryRecord[]> {
  const path = 'inquiries';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        senderName: String(data.senderName || ''),
        senderContact: String(data.senderContact || ''),
        messageText: String(data.messageText || ''),
        status: data.status === 'replied' ? 'replied' : 'unread',
        senderUid: String(data.senderUid || ''),
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: InquiryStatus
): Promise<void> {
  const cleanId = sanitizeId(inquiryId);
  const path = `inquiries/${cleanId}`;
  try {
    await updateDoc(doc(db, 'inquiries', cleanId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(inquiryId: string): Promise<void> {
  const cleanId = sanitizeId(inquiryId);
  const path = `inquiries/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------- ADMINS ----------------

export async function fetchAdminsList(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        email: String(data.email || ''),
        displayName: String(data.displayName || ''),
        role: data.role === 'owner' ? 'owner' : 'staff',
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminUser(input: {
  uid: string;
  email: string;
  displayName: string;
  role: 'owner' | 'staff';
}): Promise<void> {
  const cleanUid = sanitizeId(input.uid);
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: input.email.trim().slice(0, 120),
      displayName: input.displayName.trim().slice(0, 100),
      role: input.role,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeAdminUser(uid: string): Promise<void> {
  const cleanUid = sanitizeId(uid);
  const path = `admins/${cleanUid}`;
  try {
    await deleteDoc(doc(db, 'admins', cleanUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
