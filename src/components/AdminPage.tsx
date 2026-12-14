import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  Cake,
  Check,
  Database,
  Download,
  Edit3,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider } from '../firebase';
import {
  addAdminUser,
  deleteInquiry,
  deleteOrder,
  deleteProduct,
  fetchAdminsList,
  fetchInquiriesForAdmin,
  fetchOrdersForAdmin,
  removeAdminUser,
  saveProduct,
  seedDefaultProducts,
  updateInquiryStatus,
  updateOrderStatus,
} from '../services/bakeryService';
import { CAKE_PRODUCTS } from '../data/bakeryData';
import {
  AdminUserRecord,
  CakeProduct,
  InquiryRecord,
  OrderRecord,
  OrderStatus,
  PageId,
} from '../types/bakery';
import {
  downloadInquiriesCsv,
  downloadJson,
  downloadOrdersCsv,
  downloadProductsCsv,
} from '../utils/downloadHelpers';
import { CakeImage } from './CakeImage';

interface AdminPageProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  products: CakeProduct[];
  productsSeeded: boolean;
  onRefreshProducts: () => Promise<void>;
  onNavigate: (page: PageId) => void;
}

type AdminTab = 'overview' | 'orders' | 'products' | 'inquiries' | 'admins';

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'รอดำเนินการ',
  preparing: 'กำลังทำเค้ก',
  ready: 'พร้อมรับ / จัดส่ง',
  completed: 'เสร็จสิ้น',
  cancelled: 'ยกเลิก',
};

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  pending: 'text-amber-700 bg-amber-50 border-amber-200',
  preparing: 'text-rose-600 bg-rose-50 border-rose-200',
  ready: 'text-sky-700 bg-sky-50 border-sky-200',
  completed: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  cancelled: 'text-cocoa-500 bg-cream-100 border-cream-200',
};

const PRESET_3D_IMAGES = [
  {
    label: 'เค้กสตรอว์เบอร์รี 3D',
    url: '/src/assets/images/cake_strawberry_3d_1797214684215.jpg',
  },
  {
    label: 'เค้กช็อกโกแลต 3D',
    url: '/src/assets/images/cake_chocolate_3d_1797214683112.jpg',
  },
  {
    label: 'เค้กวานิลลา 3D',
    url: '/src/assets/images/cake_vanilla_3d_1797214684368.jpg',
  },
  {
    label: 'คัพเค้ก 3D',
    url: '/src/assets/images/cake_cupcakes_3d_1797214684151.jpg',
  },
  {
    label: 'เค้กฉลองหน้าร้าน 3D',
    url: '/src/assets/images/hero_veer_cake_3d_1797214682258.jpg',
  },
];

export function AdminPage({
  user,
  authReady,
  isAdmin,
  products,
  productsSeeded,
  onRefreshProducts,
  onNavigate,
}: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string>('');
  const [errorNotice, setErrorNotice] = useState<string>('');

  // Order filters & inline confirm
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);

  // Product modal state
  const [editingProduct, setEditingProduct] = useState<{
    isNew: boolean;
    id: string;
    name: string;
    englishName: string;
    category: 'layer-cake' | 'cupcake';
    categoryLabel: string;
    servingLabel: string;
    price: string;
    description: string;
    ingredientsText: string;
    image: string;
    accentTone: 'rose' | 'cocoa' | 'cream';
    featuredTag: string;
    isAvailable: boolean;
  } | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);

  // Add admin form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'staff' | 'owner'>('staff');

  const showSuccess = (msg: string) => {
    setStatusNotice(msg);
    setErrorNotice('');
    setTimeout(() => setStatusNotice(''), 3000);
  };

  const loadBackendData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    setErrorNotice('');
    try {
      const [ordersData, inquiriesData, adminsData] = await Promise.all([
        fetchOrdersForAdmin(),
        fetchInquiriesForAdmin(),
        fetchAdminsList(),
      ]);
      setOrders(ordersData);
      setInquiries(inquiriesData);
      setAdmins(adminsData);
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลหลังบ้านได้'
      );
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadBackendData();
    }
  }, [authReady, isAdmin, loadBackendData]);

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setErrorNotice('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorNotice(
        err instanceof Error ? err.message : 'การเข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSeedProducts = async () => {
    setLoadingData(true);
    try {
      await seedDefaultProducts();
      await onRefreshProducts();
      showSuccess('นำเข้าเมนูเริ่มต้น 4 รายการลงฐานข้อมูลเรียบร้อยแล้ว');
    } finally {
      setLoadingData(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    await updateOrderStatus(orderId, nextStatus);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    showSuccess(`อัปเดตสถานะเป็น "${ORDER_STATUS_LABELS[nextStatus]}" แล้ว`);
  };

  const handleDeleteOrder = async (orderId: string) => {
    await deleteOrder(orderId);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    setConfirmDeleteOrderId(null);
    showSuccess('ลบคำสั่งซื้อเรียบร้อยแล้ว');
  };

  const handleOpenNewProduct = () => {
    setEditingProduct({
      isNew: true,
      id: `cake-${Date.now()}`,
      name: '',
      englishName: '',
      category: 'layer-cake',
      categoryLabel: 'เค้กปอนด์',
      servingLabel: 'ขนาด 1 ปอนด์ (6–8 ชิ้น)',
      price: '690',
      description: '',
      ingredientsText: 'เนยสดแท้, วิปปิ้งครีมนมสด, วัตถุดิบคัดพิเศษ',
      image: CAKE_PRODUCTS[0].image,
      accentTone: 'rose',
      featuredTag: '',
      isAvailable: true,
    });
  };

  const handleOpenEditProduct = (p: CakeProduct) => {
    setEditingProduct({
      isNew: false,
      id: p.id,
      name: p.name,
      englishName: p.englishName,
      category: p.category,
      categoryLabel: p.categoryLabel,
      servingLabel: p.servingLabel,
      price: String(p.price),
      description: p.description,
      ingredientsText: p.ingredients.join(', '),
      image: p.image,
      accentTone: p.accentTone,
      featuredTag: p.featuredTag || '',
      isAvailable: p.isAvailable !== false,
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (!editingProduct.name.trim() || !editingProduct.description.trim()) {
      setErrorNotice('กรุณากรอกชื่อเมนูและคำอธิบายให้ครบถ้วน');
      return;
    }
    setSavingProduct(true);
    try {
      await saveProduct(
        {
          id: editingProduct.id,
          name: editingProduct.name,
          englishName: editingProduct.englishName || editingProduct.name,
          category: editingProduct.category,
          categoryLabel:
            editingProduct.category === 'cupcake' ? 'คัพเค้ก' : 'เค้กปอนด์',
          servingLabel: editingProduct.servingLabel,
          price: Number(editingProduct.price) || 100,
          description: editingProduct.description,
          ingredients: editingProduct.ingredientsText.split(','),
          image: editingProduct.image,
          accentTone: editingProduct.accentTone,
          featuredTag: editingProduct.featuredTag,
          isAvailable: editingProduct.isAvailable,
        },
        editingProduct.isNew
      );
      await onRefreshProducts();
      setEditingProduct(null);
      showSuccess('บันทึกข้อมูลเมนูสินค้าลงฐานข้อมูลเรียบร้อย');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleProductAvailability = async (p: CakeProduct) => {
    if (!productsSeeded) {
      await seedDefaultProducts();
    }
    await saveProduct(
      {
        id: p.id,
        name: p.name,
        englishName: p.englishName,
        category: p.category,
        categoryLabel: p.categoryLabel,
        servingLabel: p.servingLabel,
        price: p.price,
        description: p.description,
        ingredients: p.ingredients,
        image: p.image,
        accentTone: p.accentTone,
        featuredTag: p.featuredTag,
        isAvailable: p.isAvailable === false,
      },
      false
    );
    await onRefreshProducts();
    showSuccess(
      p.isAvailable === false
        ? `เปิดขาย "${p.name}" แล้ว`
        : `ตั้งค่า "${p.name}" เป็นหมดชั่วคราวแล้ว`
    );
  };

  const handleDeleteProduct = async (productId: string) => {
    await deleteProduct(productId);
    await onRefreshProducts();
    setConfirmDeleteProductId(null);
    showSuccess('ลบเมนูสินค้าออกจากฐานข้อมูลแล้ว');
  };

  const handleToggleInquiry = async (inq: InquiryRecord) => {
    const next = inq.status === 'unread' ? 'replied' : 'unread';
    await updateInquiryStatus(inq.id, next);
    setInquiries((prev) =>
      prev.map((item) => (item.id === inq.id ? { ...item, status: next } : item))
    );
    showSuccess(next === 'replied' ? 'ทำเครื่องหมายว่าตอบแล้ว' : 'เปลี่ยนเป็นยังไม่อ่าน');
  };

  const handleDeleteInquiry = async (id: string) => {
    await deleteInquiry(id);
    setInquiries((prev) => prev.filter((item) => item.id !== id));
    showSuccess('ลบข้อความเรียบร้อยแล้ว');
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim() || !newAdminName.trim()) return;
    await addAdminUser({
      uid: newAdminUid,
      email: newAdminEmail,
      displayName: newAdminName,
      role: newAdminRole,
    });
    setNewAdminUid('');
    setNewAdminEmail('');
    setNewAdminName('');
    const list = await fetchAdminsList();
    setAdmins(list);
    showSuccess('เพิ่มผู้ดูแลระบบเรียบร้อยแล้ว');
  };

  const handleRemoveAdmin = async (uid: string) => {
    await removeAdminUser(uid);
    setAdmins((prev) => prev.filter((a) => a.uid !== uid));
    showSuccess('ลบสิทธิ์ผู้ดูแลระบบแล้ว');
  };

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = activeOrders.reduce((acc, cur) => acc + cur.totalPrice, 0);
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const unreadInquiries = inquiries.filter((i) => i.status === 'unread').length;
    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingCount,
      unreadInquiries,
    };
  }, [orders, inquiries]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus = orderFilter === 'all' || o.status === orderFilter;
      const matchesSearch =
        !q ||
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.productName.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, orderFilter, orderSearch]);

  // Auth loading state
  if (!authReady) {
    return (
      <div className="py-20 px-4 text-center">
        <p className="text-sm text-cocoa-700">กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...</p>
      </div>
    );
  }

  // Not signed in Gate
  if (!user) {
    return (
      <div className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto card-3d rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-500 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-rose-500">ระบบหลังบ้าน Veer CupCaka</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-cocoa-900">
              เข้าสู่ระบบผู้ดูแลร้าน
            </h1>
            <p className="text-sm text-cocoa-700 leading-relaxed">
              จัดการคำสั่งซื้อ อัปเดตเมนูเค้กและราคา รวมถึงอ่านข้อความลูกค้าแบบเรียลไทม์ด้วยบัญชีผู้ดูแล ({BOOTSTRAPPED_ADMIN_EMAIL})
            </p>
          </div>

          {errorNotice && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-600 text-left">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorNotice}</span>
            </div>
          )}

          <div className="space-y-3 pt-2">
            <button
              type="button"
              disabled={authLoading}
              onClick={handleGoogleSignIn}
              className="w-full py-3.5 px-6 rounded-2xl text-sm font-semibold btn-3d-primary cursor-pointer disabled:opacity-60"
            >
              {authLoading ? 'กำลังเชื่อมต่อ...' : 'เข้าสู่ระบบด้วย Google'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full py-3 px-6 rounded-2xl text-sm font-medium btn-3d-cream cursor-pointer"
            >
              กลับหน้าแรกหน้าร้าน
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, but not an authorized admin
  if (!isAdmin) {
    return (
      <div className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto card-3d rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-cream-100 border border-cream-200 text-cocoa-700 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-cocoa-900">
              บัญชีนี้ยังไม่มีสิทธิ์ผู้ดูแลระบบ
            </h1>
            <p className="text-sm text-cocoa-700 leading-relaxed">
              คุณกำลังเข้าสู่ระบบด้วยอีเมล <strong className="text-cocoa-900">{user.email}</strong>{' '}
              หากต้องการใช้งานหลังบ้าน กรุณาเข้าสู่ระบบด้วยบัญชีเจ้าของร้าน ({BOOTSTRAPPED_ADMIN_EMAIL}) หรือให้เจ้าของร้านเพิ่ม UID ของคุณในระบบ
            </p>
            <div className="bg-cream-50 border border-cream-200 rounded-xl p-3 text-xs text-cocoa-700 font-mono break-all">
              UID: {user.uid}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 py-3 px-5 rounded-xl text-sm font-semibold btn-3d-primary cursor-pointer"
            >
              สลับบัญชี Google
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex-1 py-3 px-5 rounded-xl text-sm font-medium btn-3d-cream cursor-pointer"
            >
              กลับหน้าร้าน
            </button>
          </div>
        </div>
      </div>
    );
  }

  const SIDEBAR_TABS: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badgeCount?: number;
  }[] = [
    {
      id: 'overview',
      label: 'ภาพรวมร้าน',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'orders',
      label: 'คำสั่งซื้อ',
      icon: <ShoppingBag className="w-4 h-4" />,
      badgeCount: stats.pendingCount,
    },
    {
      id: 'products',
      label: 'จัดการเมนูเค้ก',
      icon: <Cake className="w-4 h-4" />,
    },
    {
      id: 'inquiries',
      label: 'ข้อความลูกค้า',
      icon: <MessageSquare className="w-4 h-4" />,
      badgeCount: stats.unreadInquiries,
    },
    {
      id: 'admins',
      label: 'ผู้ดูแลระบบ',
      icon: <ShieldCheck className="w-4 h-4" />,
    },
  ];

  return (
    <div className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Workspace Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cream-200 pb-5">
          <div>
            <p className="text-xs text-cocoa-500">
              หลังบ้าน Veer CupCaka · ผู้ดูแล: {user.email}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-cocoa-900 mt-0.5">
              ระบบจัดการร้านหลังบ้าน
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                downloadJson(
                  `VeerCupCaka_Backup_${new Date().toISOString().slice(0, 10)}.json`,
                  {
                    exportedAt: new Date().toISOString(),
                    products,
                    orders,
                    inquiries,
                  }
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold btn-3d-cream whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-rose-500" />
              <span>สำรองข้อมูล (.json)</span>
            </button>
            <button
              type="button"
              onClick={() => void loadBackendData()}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold btn-3d-cream whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>รีเฟรชข้อมูล</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-cream-200 text-cocoa-700 hover:text-rose-600 transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </div>

        {/* Status / Error Feedback */}
        {statusNotice && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 font-medium">
            <Check className="w-4 h-4 shrink-0" />
            <span>{statusNotice}</span>
          </div>
        )}
        {errorNotice && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorNotice}</span>
          </div>
        )}

        {/* Workspace Sidebar + Main Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-white border border-cream-200 rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {SIDEBAR_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-rose-50 text-rose-600 font-semibold'
                      : 'text-cocoa-700 hover:bg-cream-50 hover:text-cocoa-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {tab.icon}
                    <span>{tab.label}</span>
                  </span>
                  {tab.badgeCount !== undefined && tab.badgeCount > 0 && (
                    <span className="text-xs font-semibold tabular-nums text-rose-600">
                      ({tab.badgeCount})
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Main Content Viewport */}
          <div className="lg:col-span-9 space-y-6">
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {!productsSeeded && (
                  <div className="bg-cream-100 border border-cream-300 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Database className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
                      <div>
                        <h2 className="font-display text-base font-bold text-cocoa-900">
                          ยังไม่ได้บันทึกเมนูตั้งต้นลงฐานข้อมูล Firestore
                        </h2>
                        <p className="text-xs text-cocoa-700 mt-0.5">
                          กดปุ่มด้านขวาเพื่อนำเข้าเค้กทั้ง 4 รายการลงฐานข้อมูล เพื่อให้สามารถแก้ไขราคาและสถานะได้ทันที
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSeedProducts}
                      disabled={loadingData}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold btn-3d-primary whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      นำเข้าเมนูเริ่มต้น 4 รายการ
                    </button>
                  </div>
                )}

                {/* 4 KPI Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-cream-200 rounded-2xl p-5 space-y-1">
                    <p className="text-xs text-cocoa-500">ยอดขายรวม (ไม่รวมยกเลิก)</p>
                    <p className="font-display text-2xl font-bold text-rose-500 tabular-nums">
                      ฿{stats.totalRevenue.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-white border border-cream-200 rounded-2xl p-5 space-y-1">
                    <p className="text-xs text-cocoa-500">คำสั่งซื้อทั้งหมด</p>
                    <p className="font-display text-2xl font-bold text-cocoa-900 tabular-nums">
                      {stats.totalOrders}
                    </p>
                  </div>
                  <div className="bg-white border border-cream-200 rounded-2xl p-5 space-y-1">
                    <p className="text-xs text-cocoa-500">ออเดอร์รอดำเนินการ</p>
                    <p className="font-display text-2xl font-bold text-amber-700 tabular-nums">
                      {stats.pendingCount}
                    </p>
                  </div>
                  <div className="bg-white border border-cream-200 rounded-2xl p-5 space-y-1">
                    <p className="text-xs text-cocoa-500">ข้อความยังไม่อ่าน</p>
                    <p className="font-display text-2xl font-bold text-cocoa-900 tabular-nums">
                      {stats.unreadInquiries}
                    </p>
                  </div>
                </div>

                {/* Download Website Packages Card */}
                <div className="bg-white border border-cream-200 rounded-2xl p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-bold text-cocoa-900">
                        ดาวน์โหลดไฟล์เว็บไซต์ Veer CupCaka
                      </h2>
                      <p className="text-xs text-cocoa-500">
                        เลือกดาวน์โหลดไฟล์เว็บสำหรับเปิดออฟไลน์ ส่งงาน หรือนำไปแก้ไขต่อ
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <a
                      href="/downloads/VeerCupCaka_All_Files.zip"
                      download="VeerCupCaka_All_Files.zip"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold btn-3d-primary"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>ไฟล์ทั้งหมด (.zip)</span>
                    </a>
                    <a
                      href="/downloads/VeerCupCaka_SingleFile.html"
                      download="VeerCupCaka_SingleFile.html"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold btn-3d-cream"
                    >
                      <Download className="w-3.5 h-3.5 text-rose-500" />
                      <span>ไฟล์เว็บไฟล์เดียว (.html)</span>
                    </a>
                    <a
                      href="/downloads/VeerCupCaka_Web.zip"
                      download="VeerCupCaka_Web.zip"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold btn-3d-cream"
                    >
                      <Download className="w-3.5 h-3.5 text-rose-500" />
                      <span>HTML + รูปภาพ (.zip)</span>
                    </a>
                    <a
                      href="/downloads/VeerCupCaka_SourceCode.zip"
                      download="VeerCupCaka_SourceCode.zip"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold btn-3d-cream"
                    >
                      <Download className="w-3.5 h-3.5 text-rose-500" />
                      <span>ซอร์สโค้ด (.zip)</span>
                    </a>
                  </div>
                </div>

                {/* Recent Orders Preview */}
                <div className="bg-white border border-cream-200 rounded-2xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-cream-200 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-cocoa-900">
                      คำสั่งซื้อล่าสุด
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-rose-500 hover:text-rose-600 cursor-pointer"
                    >
                      จัดการทั้งหมด
                    </button>
                  </div>

                  {loadingData ? (
                    <div className="p-6 space-y-3">
                      <div className="h-10 bg-cream-100 rounded-xl animate-pulse" />
                      <div className="h-10 bg-cream-100 rounded-xl animate-pulse" />
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="p-10 text-center space-y-2">
                      <Inbox className="w-8 h-8 text-cocoa-300 mx-auto" />
                      <p className="text-sm font-medium text-cocoa-700">
                        ยังไม่มีคำสั่งซื้อในระบบ
                      </p>
                      <p className="text-xs text-cocoa-500">
                        เมื่อลูกค้าสั่งซื้อเค้กจากหน้าสั่งซื้อ รายการจะปรากฏที่นี่แบบเรียลไทม์
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-cream-50 text-xs text-cocoa-500 border-b border-cream-200">
                          <tr>
                            <th className="text-left py-3 px-4 font-medium">รหัส</th>
                            <th className="text-left py-3 px-4 font-medium">ลูกค้า</th>
                            <th className="text-left py-3 px-4 font-medium">เมนู</th>
                            <th className="text-right py-3 px-4 font-medium">ยอดรวม</th>
                            <th className="text-left py-3 px-4 font-medium">สถานะ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-cream-100">
                          {orders.slice(0, 6).map((ord) => (
                            <tr key={ord.id} className="hover:bg-cream-50/60">
                              <td className="py-3 px-4 font-medium text-rose-500 tabular-nums whitespace-nowrap">
                                {ord.orderCode}
                              </td>
                              <td className="py-3 px-4 text-cocoa-900">
                                {ord.customerName}
                              </td>
                              <td className="py-3 px-4 text-cocoa-700">
                                {ord.productName} × {ord.quantity}
                              </td>
                              <td className="py-3 px-4 text-right font-semibold text-cocoa-900 tabular-nums whitespace-nowrap">
                                ฿{ord.totalPrice.toLocaleString()}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span
                                  className={`inline-block px-2.5 py-0.5 rounded-md border text-xs font-medium ${
                                    ORDER_STATUS_STYLES[ord.status]
                                  }`}
                                >
                                  {ORDER_STATUS_LABELS[ord.status]}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: ORDERS MANAGEMENT */}
            {activeTab === 'orders' && (
              <div className="bg-white border border-cream-200 rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-bold text-cocoa-900">
                    จัดการคำสั่งซื้อ ({filteredOrders.length})
                  </h2>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative w-full sm:w-56">
                      <Search className="w-4 h-4 text-cocoa-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="ค้นหารหัส, ชื่อ, เบอร์โทร..."
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900 focus:outline-none focus:border-rose-500"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={filteredOrders.length === 0}
                      onClick={() => downloadOrdersCsv(filteredOrders)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold btn-3d-cream whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5 text-rose-500" />
                      <span>ดาวน์โหลด CSV</span>
                    </button>
                  </div>
                </div>

                {/* Status Filter Segmented Controls */}
                <div className="flex flex-wrap gap-1.5 bg-cream-50 border border-cream-200 p-1.5 rounded-xl">
                  {(
                    [
                      ['all', 'ทั้งหมด'],
                      ['pending', 'รอดำเนินการ'],
                      ['preparing', 'กำลังทำเค้ก'],
                      ['ready', 'พร้อมรับ/จัดส่ง'],
                      ['completed', 'เสร็จสิ้น'],
                      ['cancelled', 'ยกเลิก'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setOrderFilter(key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        orderFilter === key
                          ? 'bg-white text-cocoa-900 font-semibold shadow-xs'
                          : 'text-cocoa-700 hover:text-cocoa-900'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="py-12 text-center space-y-2 border border-dashed border-cream-200 rounded-2xl">
                    <Inbox className="w-8 h-8 text-cocoa-300 mx-auto" />
                    <p className="text-sm text-cocoa-700">ไม่พบรายการคำสั่งซื้อที่ตรงกับเงื่อนไข</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="border border-cream-200 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-cream-50/40"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-cocoa-500">
                            <span className="font-semibold text-rose-500 tabular-nums">
                              {ord.orderCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{ord.createdAt}</span>
                            <span aria-hidden="true">·</span>
                            <span>นัดรับ: {ord.pickupDate}</span>
                          </div>
                          <p className="font-display text-base font-bold text-cocoa-900">
                            {ord.productName} × {ord.quantity}{' '}
                            <span className="text-rose-500 tabular-nums ml-1.5">
                              (฿{ord.totalPrice.toLocaleString()})
                            </span>
                          </p>
                          <p className="text-xs text-cocoa-700">
                            ลูกค้า: <strong className="text-cocoa-900">{ord.customerName}</strong> ·
                            โทร: <span className="tabular-nums">{ord.phone}</span>
                          </p>
                          <p className="text-xs text-cocoa-500">
                            รายละเอียด: {ord.notes}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <select
                            aria-label={`เปลี่ยนสถานะคำสั่งซื้อ ${ord.orderCode}`}
                            value={ord.status}
                            onChange={(e) =>
                              ord.id &&
                              void handleUpdateOrderStatus(
                                ord.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer focus:outline-none ${
                              ORDER_STATUS_STYLES[ord.status]
                            }`}
                          >
                            {Object.entries(ORDER_STATUS_LABELS).map(([val, text]) => (
                              <option key={val} value={val}>
                                {text}
                              </option>
                            ))}
                          </select>

                          {confirmDeleteOrderId === ord.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => ord.id && void handleDeleteOrder(ord.id)}
                                className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-500 text-white cursor-pointer"
                              >
                                ยืนยันลบ
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteOrderId(null)}
                                className="px-2.5 py-2 rounded-xl text-xs font-medium bg-cream-100 text-cocoa-700 cursor-pointer"
                              >
                                ยกเลิก
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => ord.id && setConfirmDeleteOrderId(ord.id)}
                              aria-label={`ลบคำสั่งซื้อ ${ord.orderCode}`}
                              className="p-2 rounded-xl border border-cream-200 text-cocoa-500 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: PRODUCTS MANAGEMENT */}
            {activeTab === 'products' && (
              <div className="bg-white border border-cream-200 rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-cocoa-900">
                      จัดการเมนูเค้ก ({products.length})
                    </h2>
                    <p className="text-xs text-cocoa-500 mt-0.5">
                      แก้ไขราคา เพิ่มเมนูใหม่ หรือปิดรับชั่วคราว — อัปเดตหน้าร้านทันที
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => downloadProductsCsv(products)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold btn-3d-cream whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-rose-500" />
                      <span>ดาวน์โหลด CSV</span>
                    </button>
                    {!productsSeeded && (
                      <button
                        type="button"
                        onClick={handleSeedProducts}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold btn-3d-cream whitespace-nowrap cursor-pointer"
                      >
                        <Database className="w-3.5 h-3.5" />
                        <span>นำเข้าเมนูเริ่มต้น</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleOpenNewProduct}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold btn-3d-primary whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>เพิ่มเมนูใหม่</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products.map((product) => (
                    <div
                      key={product.id}
                      className="border border-cream-200 rounded-2xl p-4 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-20 h-16 rounded-xl overflow-hidden bg-cream-100 shrink-0">
                          <CakeImage
                            src={product.image}
                            alt={product.name}
                            fallbackTitle={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-base font-bold text-cocoa-900 truncate">
                              {product.name}
                            </h3>
                            <span className="font-display text-base font-bold text-rose-500 tabular-nums shrink-0">
                              ฿{product.price.toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-cocoa-500">
                            {product.categoryLabel} · {product.servingLabel}
                          </p>
                          <p className="text-xs text-cocoa-700 line-clamp-2">
                            {product.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-cream-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => void handleToggleProductAvailability(product)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
                            product.isAvailable !== false
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              : 'bg-cream-100 border-cream-200 text-cocoa-500'
                          }`}
                        >
                          {product.isAvailable !== false ? 'เปิดขายปกติ' : 'หมดชั่วคราว'}
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditProduct(product)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold btn-3d-cream cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>แก้ไข</span>
                          </button>

                          {productsSeeded &&
                            (confirmDeleteProductId === product.id ? (
                              <button
                                type="button"
                                onClick={() => void handleDeleteProduct(product.id)}
                                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500 text-white cursor-pointer"
                              >
                                ยืนยันลบ
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProductId(product.id)}
                                aria-label={`ลบเมนู ${product.name}`}
                                className="p-1.5 rounded-lg border border-cream-200 text-cocoa-500 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: INQUIRIES */}
            {activeTab === 'inquiries' && (
              <div className="bg-white border border-cream-200 rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-bold text-cocoa-900">
                    ข้อความติดต่อจากลูกค้า ({inquiries.length})
                  </h2>
                  <button
                    type="button"
                    disabled={inquiries.length === 0}
                    onClick={() => downloadInquiriesCsv(inquiries)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold btn-3d-cream whitespace-nowrap self-start sm:self-auto cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5 text-rose-500" />
                    <span>ดาวน์โหลด CSV</span>
                  </button>
                </div>

                {inquiries.length === 0 ? (
                  <div className="py-12 text-center space-y-2 border border-dashed border-cream-200 rounded-2xl">
                    <MessageSquare className="w-8 h-8 text-cocoa-300 mx-auto" />
                    <p className="text-sm text-cocoa-700">ยังไม่มีข้อความติดต่อเข้ามา</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="border border-cream-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-cocoa-500">
                            <span className="font-semibold text-cocoa-900">
                              {inq.senderName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{inq.senderContact || 'ไม่ระบุช่องทางกลับ'}</span>
                            <span aria-hidden="true">·</span>
                            <span>{inq.createdAt}</span>
                          </div>
                          <p className="text-sm text-cocoa-900 leading-relaxed">
                            {inq.messageText}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleToggleInquiry(inq)}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                              inq.status === 'replied'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-amber-50 border-amber-200 text-amber-700'
                            }`}
                          >
                            {inq.status === 'replied' ? 'ตอบแล้ว' : 'ยังไม่อ่าน'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteInquiry(inq.id)}
                            aria-label="ลบข้อความ"
                            className="p-2 rounded-xl border border-cream-200 text-cocoa-500 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: ADMINS */}
            {activeTab === 'admins' && (
              <div className="bg-white border border-cream-200 rounded-2xl p-5 sm:p-6 space-y-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-cocoa-900">
                    จัดการผู้ดูแลระบบหลังบ้าน
                  </h2>
                  <p className="text-xs text-cocoa-500 mt-0.5">
                    เจ้าของร้านหลัก ({BOOTSTRAPPED_ADMIN_EMAIL}) มีสิทธิ์ดูแลระบบอัตโนมัติ และสามารถเพิ่มทีมงานได้
                  </p>
                </div>

                <div className="border border-cream-200 rounded-2xl p-4 bg-cream-50 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-cocoa-900">
                      {BOOTSTRAPPED_ADMIN_EMAIL}
                    </p>
                    <p className="text-xs text-cocoa-500">เจ้าของร้านหลัก (Bootstrapped Owner)</p>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-600">
                    Owner
                  </span>
                </div>

                {admins.length > 0 && (
                  <div className="space-y-2.5">
                    {admins.map((adm) => (
                      <div
                        key={adm.uid}
                        className="border border-cream-200 rounded-2xl p-4 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-cocoa-900">
                            {adm.displayName} · {adm.email}
                          </p>
                          <p className="text-xs text-cocoa-500 font-mono">
                            UID: {adm.uid} · สิทธิ์: {adm.role}
                          </p>
                        </div>
                        {adm.uid !== user.uid && (
                          <button
                            type="button"
                            onClick={() => void handleRemoveAdmin(adm.uid)}
                            className="p-2 rounded-xl border border-cream-200 text-cocoa-500 hover:text-rose-600 cursor-pointer"
                            aria-label="ลบผู้ดูแล"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleAddAdmin}
                  className="border-t border-cream-200 pt-5 space-y-4"
                >
                  <h3 className="text-sm font-semibold text-cocoa-900 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-rose-500" />
                    <span>เพิ่มผู้ดูแลระบบ (ใช้ UID จากหน้าตรวจสอบสิทธิ์ของพนักงาน)</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Firebase UID ของทีมงาน"
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900"
                    />
                    <input
                      type="email"
                      required
                      placeholder="อีเมล Google ของทีมงาน"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900"
                    />
                    <input
                      type="text"
                      required
                      placeholder="ชื่อผู้ดูแล (เช่น พี่แอม เบเกอรี)"
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900"
                    />
                    <select
                      value={newAdminRole}
                      onChange={(e) =>
                        setNewAdminRole(e.target.value as 'staff' | 'owner')
                      }
                      className="px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900"
                    >
                      <option value="staff">Staff (ผู้ช่วยจัดการร้าน)</option>
                      <option value="owner">Owner (เจ้าของร้าน)</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl text-xs font-semibold btn-3d-primary cursor-pointer"
                  >
                    บันทึกสิทธิ์ผู้ดูแล
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-cocoa-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEditingProduct(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-cream-200 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-cream-200 pb-4">
              <h3 className="font-display text-xl font-bold text-cocoa-900">
                {editingProduct.isNew ? 'เพิ่มเมนูเค้กใหม่' : `แก้ไข: ${editingProduct.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="w-9 h-9 rounded-full bg-cream-50 flex items-center justify-center text-cocoa-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-cocoa-900">
                    ชื่อเมนูภาษาไทย *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-cocoa-900">
                    ชื่อภาษาอังกฤษ
                  </label>
                  <input
                    type="text"
                    value={editingProduct.englishName}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, englishName: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-cocoa-900">
                    หมวดหมู่
                  </label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as 'layer-cake' | 'cupcake',
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm"
                  >
                    <option value="layer-cake">เค้กปอนด์</option>
                    <option value="cupcake">คัพเค้ก</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-cocoa-900">
                    ราคา (บาท) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100000}
                    required
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-cocoa-900">
                    จุดเด่นสั้นๆ
                  </label>
                  <input
                    type="text"
                    placeholder="เช่น ขายดีอันดับ 1"
                    value={editingProduct.featuredTag}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, featuredTag: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-cocoa-900">
                  ขนาด / ปริมาณต่อหน่วย
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.servingLabel}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, servingLabel: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-cocoa-900">
                  เลือกรูปภาพเค้ก 3D
                </label>
                <select
                  value={editingProduct.image}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, image: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm"
                >
                  {PRESET_3D_IMAGES.map((img) => (
                    <option key={img.url} value={img.url}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-cocoa-900">
                  คำอธิบายสินค้า *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-cocoa-900">
                  วัตถุดิบหลัก (คั่นด้วยเครื่องหมายจุลภาค ,)
                </label>
                <input
                  type="text"
                  value={editingProduct.ingredientsText}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, ingredientsText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-200 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-cocoa-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingProduct.isAvailable}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, isAvailable: e.target.checked })
                  }
                  className="w-4 h-4 accent-rose-500"
                />
                <span>เปิดจำหน่ายบนหน้าร้าน</span>
              </label>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="flex-1 py-3 px-5 rounded-xl text-sm font-semibold btn-3d-primary cursor-pointer disabled:opacity-60"
                >
                  {savingProduct ? 'กำลังบันทึก...' : 'บันทึกข้อมูลเมนู'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="py-3 px-5 rounded-xl text-sm font-medium btn-3d-cream cursor-pointer"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
