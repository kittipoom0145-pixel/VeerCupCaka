import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
} from 'lucide-react';
import { CONTACT_INFO } from '../data/bakeryData';
import { createInquiry } from '../services/bakeryService';

export function ContactPage() {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [senderName, setSenderName] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError('');
    if (!senderName.trim() || !messageText.trim()) return;
    setSending(true);
    try {
      await createInquiry({
        senderName,
        senderContact,
        messageText,
      });
      setSentSuccess(true);
      setSenderName('');
      setSenderContact('');
      setMessageText('');
    } catch {
      setSendError('ไม่สามารถส่งข้อความได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Heading */}
        <div className="space-y-2 border-b border-cream-200 pb-6 max-w-2xl">
          <p className="text-sm font-semibold text-rose-500">ติดต่อร้าน Veer CupCaka</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-cocoa-900">
            ช่องทางติดต่อและสอบถามข้อมูล
          </h1>
          <p className="text-sm sm:text-base text-cocoa-700 leading-relaxed">
            สอบถามคิวอบเค้ก สั่งทำเค้กวันเกิด หรือปรึกษาเรื่องเมนูได้ทุกวันผ่าน Facebook, LINE และโทรศัพท์
          </p>
        </div>

        {/* 3 Required Contact Channels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Facebook Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="card-3d rounded-3xl p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center">
                <Share2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-cocoa-500">เพจทางการ</p>
                <h2 className="font-display text-xl font-bold text-cocoa-900 mt-0.5">
                  Facebook
                </h2>
              </div>
              <p className="text-base font-semibold text-cocoa-900">
                {CONTACT_INFO.facebookName}
              </p>
              <p className="text-sm text-cocoa-700 leading-relaxed">
                ติดตามอัปเดตเมนูใหม่ โปรโมชันประจำเดือน และรีวิวเค้กน่ารักๆ ได้ทางเพจร้าน
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <a
                href={CONTACT_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold btn-3d-primary whitespace-nowrap"
              >
                <span>ไปที่เพจ</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => handleCopy('facebook', CONTACT_INFO.facebookName)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium btn-3d-cream whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedField === 'facebook' ? (
                  <>
                    <Check className="w-4 h-4 text-rose-500" />
                    <span>คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>คัดลอก</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* LINE Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.06 }}
            className="card-3d rounded-3xl p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-cocoa-500">แชทสั่งเค้กไว</p>
                <h2 className="font-display text-xl font-bold text-cocoa-900 mt-0.5">
                  LINE Official
                </h2>
              </div>
              <p className="text-base font-semibold text-cocoa-900">
                {CONTACT_INFO.lineId}
              </p>
              <p className="text-sm text-cocoa-700 leading-relaxed">
                ส่งแบบเค้กที่ต้องการ สอบถามราคา หรือแจ้งยืนยันการโอนเงินได้สะดวกรวดเร็ว
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <a
                href={CONTACT_INFO.lineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold btn-3d-primary whitespace-nowrap"
              >
                <span>แอดไลน์</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => handleCopy('line', CONTACT_INFO.lineId)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium btn-3d-cream whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedField === 'line' ? (
                  <>
                    <Check className="w-4 h-4 text-rose-500" />
                    <span>คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>คัดลอก ID</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Phone Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.12 }}
            className="card-3d rounded-3xl p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-cocoa-500">สายด่วนหน้าร้าน</p>
                <h2 className="font-display text-xl font-bold text-cocoa-900 mt-0.5">
                  เบอร์โทรศัพท์
                </h2>
              </div>
              <p className="text-base font-semibold text-cocoa-900 tabular-nums">
                {CONTACT_INFO.phoneDisplay}
              </p>
              <p className="text-sm text-cocoa-700 leading-relaxed">
                โทรสอบถามเค้กพร้อมส่งหน้าร้าน หรือแจ้งนัดเวลารับสินค้าด่วนได้ทุกวัน
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <a
                href={CONTACT_INFO.phoneHref}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold btn-3d-primary whitespace-nowrap"
              >
                <Phone className="w-4 h-4" />
                <span>โทรออกเลย</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy('phone', CONTACT_INFO.phoneDisplay)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium btn-3d-cream whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedField === 'phone' ? (
                  <>
                    <Check className="w-4 h-4 text-rose-500" />
                    <span>คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>คัดลอกเบอร์</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Store Location & Quick Message Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 bg-cream-100 border border-cream-200 rounded-3xl p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <h2 className="font-display text-2xl font-bold text-cocoa-900">
                ที่ตั้งร้านและเวลาเปิดบริการ
              </h2>

              <div className="space-y-4 text-sm text-cocoa-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-cocoa-900">หน้าร้าน Veer CupCaka</p>
                    <p className="leading-relaxed mt-0.5">{CONTACT_INFO.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-rose-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-cocoa-900">เวลาทำการ</p>
                    <p className="leading-relaxed mt-0.5">{CONTACT_INFO.hours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-cream-200 text-xs text-cocoa-500">
              ผู้จัดทำเว็บไซต์: นายกิตติภูมิ ภูมิสมบัติ · ชั้น ม.5/12 เลขที่ 5
            </div>
          </div>

          {/* Quick Inquiry Form */}
          <div className="lg:col-span-7 card-3d rounded-3xl p-7 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-cocoa-900 mb-2">
              ส่งข้อความสอบถามทางร้าน
            </h2>
            <p className="text-sm text-cocoa-700 mb-6">
              หากมีคำถามเกี่ยวกับส่วนผสม การจัดส่ง หรือสั่งทำเค้กพิเศษ สามารถฝากข้อความไว้ได้ที่นี่
            </p>

            {sentSuccess ? (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-rose-500 mx-auto" />
                <h3 className="font-display text-lg font-bold text-cocoa-900">
                  ส่งข้อความถึง Veer CupCaka เรียบร้อยแล้ว
                </h3>
                <p className="text-sm text-cocoa-700">
                  ขอบคุณที่ติดต่อเรา ทางร้านจะรีบตอบกลับคุณโดยเร็วที่สุดค่ะ
                </p>
                <button
                  type="button"
                  onClick={() => setSentSuccess(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold btn-3d-cream cursor-pointer"
                >
                  ส่งข้อความอีกครั้ง
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="block text-sm font-semibold text-cocoa-900">
                      ชื่อของคุณ
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="ระบุชื่อผู้ติดต่อ"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900 placeholder:text-cocoa-300 focus:outline-none focus:border-rose-500 focus:bg-white"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="contact-reply" className="block text-sm font-semibold text-cocoa-900">
                      เบอร์โทร หรือ LINE ID
                    </label>
                    <input
                      id="contact-reply"
                      type="text"
                      placeholder="เพื่อให้ร้านติดต่อกลับ"
                      value={senderContact}
                      onChange={(e) => setSenderContact(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900 placeholder:text-cocoa-300 focus:outline-none focus:border-rose-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="block text-sm font-semibold text-cocoa-900">
                    ข้อความที่ต้องการสอบถาม
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    required
                    maxLength={800}
                    placeholder="พิมพ์รายละเอียดที่ต้องการสอบถาม..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-cream-50 border border-cream-200 text-sm text-cocoa-900 placeholder:text-cocoa-300 focus:outline-none focus:border-rose-500 focus:bg-white resize-y"
                  />
                </div>

                {sendError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-600"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{sendError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="px-6 py-3 rounded-xl text-sm font-semibold btn-3d-primary cursor-pointer disabled:opacity-60"
                >
                  {sending ? 'กำลังส่งข้อความ...' : 'ส่งข้อความ'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
