import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { User } from 'firebase/auth';
import { AlertCircle, CheckCircle2, Download, Minus, Plus, Receipt, Trash2 } from 'lucide-react';
import { createOrder, fetchMyOrders } from '../services/bakeryService';
import { downloadReceiptPng } from '../utils/downloadHelpers';
import { CakeProduct, OrderRecord, OrderStatus, PageId } from '../types/bakery';
import { CakeImage } from './CakeImage';

interface OrderPageProps {
  products: CakeProduct[];
  preselectedProductId: string;
  user: User | null;
  onNavigate: (page: PageId) => void;
}

const STORAGE_KEY = 'veer_cupcaka_orders_v1';

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'รอดำเนินการ',
  preparing: 'กำลังทำเค้ก',
  ready: 'พร้อมรับ / จัดส่ง',
  completed: 'เสร็จสิ้น',
  cancelled: 'ยกเลิก',
};

export function OrderPage({
  products,
  preselectedProductId,
  user,
  onNavigate,
}: OrderPageProps) {
  const availableProducts = products.filter((p) => p.isAvailable !== false);
  const selectableProducts = availableProducts.length > 0 ? availableProducts : products;

  const [selectedProductId, setSelectedProductId] = useState<string>(
    preselectedProductId || selectableProducts[0]?.id || ''
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [pickupDate, setPickupDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);
  const [cloudOrders, setCloudOrders] = useState<OrderRecord[]>([]);
  const [localHistory, setLocalHistory] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as OrderRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (preselectedProductId && selectableProducts.some((p) => p.id === preselectedProductId)) {
      setSelectedProductId(preselectedProductId);
    } else if (!selectableProducts.some((p) => p.id === selectedProductId) && selectableProducts[0]) {
      setSelectedProductId(selectableProducts[0].id);
    }
  }, [preselectedProductId, selectableProducts, selectedProductId]);

  useEffect(() => {
    if (!user || !user.emailVerified) {
      setCloudOrders([]);
      return;
    }
    void fetchMyOrders(user.uid).then(setCloudOrders).catch(() => {});
  }, [user]);

  const selectedProduct =
    selectableProducts.find((p) => p.id === selectedProductId) || selectableProducts[0];
  const totalPrice = selectedProduct ? selectedProduct.price * quantity : 0;

  const handleQuantityChange = (next: number) => {
    const clamped = Math.max(1, Math.min(50, next));
    setQuantity(clamped);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!selectedProduct || selectedProduct.isAvailable === false) {
      setFormError('ขออภัย เมนูนี้ยังไม่เปิดให้สั่งซื้อในขณะนี้');
      return;
    }

    const trimmedName = customerName.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setFormError('กรุณากรอกชื่อผู้สั่งซื้อ');
      return;
    }

    const digitsOnly = trimmedPhone.replace(/\D/g, '');
    if (digitsOnly.length < 9 || digitsOnly.length > 10) {
      setFormError('กรุณากรอกเบอร์ติดต่อให้ถูกต้อง (9–10 หลัก)');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createOrder({
        product: selectedProduct,
        quantity,
        customerName: trimmedName,
        phone: trimmedPhone,
        pickupDate,
        notes,
      });

      setLatestOrder(created);
      const updatedLocal = [created, ...localHistory].slice(0, 6);
      setLocalHistory(updatedLocal);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLocal));
      } catch {
        // Ignore storage quota errors
      }

      if (user && user.emailVerified) {
        setCloudOrders((prev) => [created, ...prev]);
      }

      setCustomerName('');
      setPhone('');
      setPickupDate('');
      setNotes('');
      setQuantity(1);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? 'ไม่สามารถส่งคำสั่งซื้อได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง'
          : 'เกิดข้อผิดพลาดในการส่งคำสั่งซื้อ'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearHistory = () => {
    setLocalHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const displayedHistory = cloudOrders.length > 0 ? cloudOrders : localHistory;

  return (
    <div className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Page Heading */}
        <div className="space-y-2 border-b border-cream-200 pb-6 max-w-2xl">
          <p className="text-sm font-semibold text-rose-500">สั่งซื้อออนไลน์</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-cocoa-900">
            สั่งซื้อเค้ก Veer CupCaka
          </h1>
          <p className="text-sm sm:text-base text-cocoa-700 leading-relaxed">
            เลือกชนิดเค้กที่ชอบ ระบุจำนวน และกรอกข้อมูลผู้สั่งซื้อ คำสั่งซื้อจะถูกส่งเข้าสู่ระบบหลังบ้านของร้านทันที
          </p>
        </div>

        {/* Confirmation Banner */}
        {latestOrder && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border-2 border-rose-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cream-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-rose-500">
                    ส่งคำสั่งซื้อเข้าสู่ระบบหลังบ้านเรียบร้อย
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-cocoa-900">
                    รหัสคำสั่งซื้อ {latestOrder.orderCode}
                  </h2>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => downloadReceiptPng(latestOrder)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold btn-3d-primary whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>ดาวน์โหลดใบเสร็จ (.png)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLatestOrder(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold btn-3d-cream whitespace-nowrap cursor-pointer"
                >
                  สั่งรายการใหม่
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div className="bg-cream-50 rounded-2xl p-4">
                <p className="text-xs text-cocoa-500">รายการเค้ก</p>
                <p className="font-semibold text-cocoa-900 mt-1">
                  {latestOrder.productName} × {latestOrder.quantity}
                </p>
              </div>
              <div className="bg-cream-50 rounded-2xl p-4">
                <p className="text-xs text-cocoa-500">ยอดรวมสุทธิ</p>
                <p className="font-display text-lg font-bold text-rose-500 tabular-nums mt-0.5">
                  ฿{latestOrder.totalPrice.toLocaleString()}
                </p>
              </div>
              <div className="bg-cream-50 rounded-2xl p-4">
                <p className="text-xs text-cocoa-500">ผู้สั่งซื้อและเบอร์ติดต่อ</p>
                <p className="font-semibold text-cocoa-900 mt-1">
                  {latestOrder.customerName}
                </p>
                <p className="text-xs text-cocoa-700 tabular-nums">{latestOrder.phone}</p>
              </div>
              <div className="bg-cream-50 rounded-2xl p-4">
                <p className="text-xs text-cocoa-500">รายละเอียดเพิ่มเติม</p>
                <p className="font-medium text-cocoa-900 mt-1 line-clamp-2">
                  {latestOrder.notes}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Order Form + Live Summary */}
        {selectedProduct && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="lg:col-span-7 card-3d rounded-3xl p-6 sm:p-8 space-y-7"
            >
              {/* 1. Cake Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-cocoa-900">
                  1. เลือกชนิดเค้ก
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {products.map((cake) => {
                    const isSelected = cake.id === selectedProduct.id;
                    const unavailable = cake.isAvailable === false;
                    return (
                      <button
                        key={cake.id}
                        type="button"
                        disabled={unavailable}
                        onClick={() => setSelectedProductId(cake.id)}
                        className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          isSelected
                            ? 'bg-rose-50/70 border-rose-500 shadow-xs'
                            : 'bg-cream-50/60 border-cream-200 hover:bg-cream-100'
                        }`}
                      >
                        <div className="w-16 h-12 rounded-xl overflow-hidden bg-cream-100 shrink-0">
                          <CakeImage
                            src={cake.image}
                            alt={cake.name}
                            fallbackTitle={cake.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-cocoa-900 truncate">
                            {cake.name}
                          </p>
                          <p className="text-xs font-medium text-rose-500 tabular-nums">
                            {unavailable
                              ? 'หมดชั่วคราว'
                              : `฿${cake.price.toLocaleString()}`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Quantity */}
              <div className="space-y-2.5">
                <label htmlFor="order-quantity" className="block text-sm font-semibold text-cocoa-900">
                  2. ระบุจำนวน
                </label>
                <div className="inline-flex items-center gap-3 bg-cream-50 border border-cream-200 rounded-2xl p-1.5">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity - 1)}
                    aria-label="ลดจำนวน"
                    className="w-10 h-10 rounded-xl bg-white border border-cream-200 flex items-center justify-center text-cocoa-900 hover:bg-cream-100 transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    id="order-quantity"
                    type="number"
                    min={1}
                    max={50}
                    value={quantity}
                    onChange={(e) => handleQuantityChange(Number(e.target.value) || 1)}
                    className="w-14 text-center font-display text-lg font-bold text-cocoa-900 bg-transparent focus:outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(quantity + 1)}
                    aria-label="เพิ่มจำนวน"
                    className="w-10 h-10 rounded-xl bg-white border border-cream-200 flex items-center justify-center text-cocoa-900 hover:bg-cream-100 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 3. Customer Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label htmlFor="customer-name" className="block text-sm font-semibold text-cocoa-900">
                    3. ชื่อผู้สั่งซื้อ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    required
                    maxLength={100}
                    placeholder="เช่น กิตติภูมิ ภูมิสมบัติ"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900 placeholder:text-cocoa-300 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="customer-phone" className="block text-sm font-semibold text-cocoa-900">
                    4. เบอร์ติดต่อ <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    required
                    maxLength={20}
                    placeholder="เช่น 089-456-7890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900 placeholder:text-cocoa-300 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors tabular-nums"
                  />
                </div>
              </div>

              {/* 4. Pickup Date & Notes */}
              <div className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="pickup-date" className="block text-sm font-semibold text-cocoa-900">
                    5. วันที่ต้องการรับสินค้า (ไม่บังคับ)
                  </label>
                  <input
                    id="pickup-date"
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full sm:w-64 px-4 py-3 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="order-notes" className="block text-sm font-semibold text-cocoa-900">
                    6. รายละเอียดเพิ่มเติม
                  </label>
                  <textarea
                    id="order-notes"
                    rows={3}
                    maxLength={500}
                    placeholder="เช่น ข้อความเขียนบนหน้าเค้ก (Happy Birthday), ความหวานน้อย, รับหน้าร้านหรือจัดส่ง"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900 placeholder:text-cocoa-300 focus:outline-none focus:border-rose-500 focus:bg-white transition-colors resize-y"
                  />
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-600 font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || selectedProduct.isAvailable === false}
                className="w-full py-3.5 px-6 rounded-2xl text-base font-semibold btn-3d-primary cursor-pointer disabled:opacity-60"
              >
                {submitting
                  ? 'กำลังบันทึกคำสั่งซื้อ...'
                  : `ยืนยันคำสั่งซื้อ (฿${totalPrice.toLocaleString()})`}
              </button>
            </form>

            {/* Summary Right Column */}
            <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="bg-cream-100 border border-cream-200 rounded-3xl p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-cocoa-900">
                    สรุปรายการสั่งซื้อ
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('products')}
                    className="text-xs font-semibold text-rose-500 hover:text-rose-600 cursor-pointer"
                  >
                    ดูเมนูอื่น
                  </button>
                </div>

                <div className="bg-white border border-cream-200 rounded-2xl overflow-hidden">
                  <div className="aspect-[4/3] bg-cream-100">
                    <CakeImage
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      fallbackTitle={selectedProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <p className="text-xs text-cocoa-500">
                      {selectedProduct.categoryLabel} · {selectedProduct.servingLabel}
                    </p>
                    <p className="font-display text-lg font-bold text-cocoa-900">
                      {selectedProduct.name}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 text-sm border-t border-cream-200 pt-4">
                  <div className="flex items-center justify-between text-cocoa-700">
                    <span>ราคาต่อชิ้น</span>
                    <span className="tabular-nums font-medium">
                      ฿{selectedProduct.price.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-cocoa-700">
                    <span>จำนวน</span>
                    <span className="tabular-nums font-medium">{quantity} ชิ้น/กล่อง</span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-cream-200">
                    <span className="font-semibold text-cocoa-900">ยอดรวมทั้งหมด</span>
                    <span className="font-display text-2xl font-bold text-rose-500 tabular-nums">
                      ฿{totalPrice.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* Order History */}
        {displayedHistory.length > 0 && (
          <section className="space-y-4 pt-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-rose-500" />
                <h2 className="font-display text-xl font-bold text-cocoa-900">
                  รายการสั่งซื้อล่าสุดของคุณ
                </h2>
              </div>
              {cloudOrders.length === 0 && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cocoa-500 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>ล้างประวัติเครื่องนี้</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedHistory.map((item) => (
                <div
                  key={item.id || item.orderCode}
                  className="bg-white border border-cream-200 rounded-2xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-cocoa-500">
                    <span className="font-semibold text-rose-500 tabular-nums">
                      {item.orderCode}
                    </span>
                    <span>{STATUS_LABEL[item.status] || 'รอดำเนินการ'}</span>
                  </div>
                  <p className="font-display font-bold text-cocoa-900">
                    {item.productName} × {item.quantity}
                  </p>
                  <p className="text-xs text-cocoa-700">
                    ผู้สั่ง: {item.customerName} · {item.phone}
                  </p>
                  <div className="pt-2 border-t border-cream-100 flex items-center justify-between gap-2 text-sm">
                    <button
                      type="button"
                      onClick={() => downloadReceiptPng(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-600 whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>โหลดใบเสร็จ</span>
                    </button>
                    <span className="font-display font-bold text-cocoa-900 tabular-nums">
                      ฿{item.totalPrice.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
