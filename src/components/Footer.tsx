import { useState } from 'react';
import { Download, FileCode, FolderArchive, Globe, X } from 'lucide-react';
import { PageId } from '../types/bakery';
import { CONTACT_INFO } from '../data/bakeryData';
import { VeerLogo } from './VeerLogo';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);

  const handleGo = (page: PageId) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="bg-cocoa-950 text-cream-100 border-t border-cocoa-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-cocoa-900/80">
            {/* Brand Summary */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <VeerLogo size="sm" />
                <span className="font-display text-xl font-bold text-white">
                  Veer <span className="text-rose-200">CupCaka</span>
                </span>
              </div>
              <p className="text-sm text-cream-200/85 leading-relaxed max-w-xs">
                ร้านเค้กโฮมเมดอบสดใหม่ทุกวันด้วยวัตถุดิบคุณภาพ โทนสีชมพู ครีม และน้ำตาลแสนอบอุ่น
                พร้อมส่งความสุขในทุกคำ
              </p>
            </div>

            {/* Site Navigation */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white">เมนูเว็บไซต์</h3>
              <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-cream-200/85">
                <li>
                  <button
                    type="button"
                    onClick={() => handleGo('home')}
                    className="hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    หน้าแรก
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleGo('products')}
                    className="hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    สินค้าทั้งหมด
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleGo('about')}
                    className="hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    เกี่ยวกับร้าน
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleGo('order')}
                    className="hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    สั่งซื้อสินค้า
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleGo('contact')}
                    className="hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    ติดต่อเรา
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleGo('admin')}
                    className="hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    ระบบหลังบ้าน
                  </button>
                </li>
              </ul>
            </div>

            {/* Contact & Download Trigger */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-white">ช่องทางติดต่อ</h3>
              <div className="space-y-1.5 text-sm text-cream-200/85">
                <p>Facebook: {CONTACT_INFO.facebookName}</p>
                <p>LINE: {CONTACT_INFO.lineId}</p>
                <p className="tabular-nums">โทร: {CONTACT_INFO.phoneDisplay}</p>
                <p className="text-xs text-cream-300/75 pt-1">{CONTACT_INFO.hours}</p>
              </div>
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <a
                  href="/downloads/VeerCupCaka_All_Files.zip"
                  download="VeerCupCaka_All_Files.zip"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500 text-xs font-semibold text-white hover:bg-rose-400 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>ดาวน์โหลดไฟล์ทั้งหมด (.zip)</span>
                </a>
                <button
                  type="button"
                  onClick={() => setDownloadModalOpen(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cocoa-900 border border-cocoa-700 text-xs font-medium text-cream-100 hover:border-rose-400 hover:text-rose-200 transition-colors cursor-pointer"
                >
                  <span>เลือกไฟล์แยก</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Creator Credit */}
          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-cream-200/80">
            <p>© {new Date().getFullYear()} Veer CupCaka. อบสดใหม่ด้วยความใส่ใจ</p>
            <p className="font-medium text-cream-100">
              จัดทำโดย นายกิตติภูมิ ภูมิสมบัติ · ชั้น ม.5/12 เลขที่ 5
            </p>
          </div>
        </div>
      </footer>

      {/* Download Website Files Modal */}
      {downloadModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-cocoa-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDownloadModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="download-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-cream-200 rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl text-cocoa-900"
          >
            <div className="flex items-center justify-between border-b border-cream-200 pb-4">
              <div>
                <p className="text-xs font-semibold text-rose-500">ไฟล์ดาวน์โหลดพร้อมใช้งาน</p>
                <h2 id="download-modal-title" className="font-display text-xl font-bold">
                  ดาวน์โหลดเว็บไซต์ Veer CupCaka
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDownloadModalOpen(false)}
                aria-label="ปิดหน้าต่าง"
                className="w-9 h-9 rounded-full bg-cream-50 flex items-center justify-center text-cocoa-700 hover:bg-cream-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <a
                href="/downloads/VeerCupCaka_All_Files.zip"
                download="VeerCupCaka_All_Files.zip"
                className="flex items-center justify-between gap-4 p-4 rounded-2xl border-2 border-rose-300 bg-rose-50/70 hover:bg-rose-50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                    <FolderArchive className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-cocoa-900">
                      ดาวน์โหลดไฟล์ทั้งหมดรวมในไฟล์เดียว (.zip)
                    </p>
                    <p className="text-xs text-cocoa-700 mt-0.5">
                      รวมครบทั้งเว็บออฟไลน์ (.html + รูปภาพ), ไฟล์เว็บไฟล์เดียว และซอร์สโค้ด React + Firebase
                    </p>
                  </div>
                </div>
                <Download className="w-4 h-4 text-rose-500 shrink-0" />
              </a>

              <a
                href="/downloads/VeerCupCaka_SingleFile.html"
                download="VeerCupCaka_SingleFile.html"
                className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-cream-200 bg-cream-50/70 hover:bg-rose-50/60 hover:border-rose-300 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-cream-200 text-rose-500 flex items-center justify-center shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-cocoa-900">
                      ไฟล์เว็บแบบไฟล์เดียว (.html)
                    </p>
                    <p className="text-xs text-cocoa-700 mt-0.5">
                      ดับเบิลคลิกเปิดดูในเบราว์เซอร์ได้ทันที รวมรูปเค้ก 3D ทั้งหมดไว้ในตัว
                    </p>
                  </div>
                </div>
                <Download className="w-4 h-4 text-rose-500 shrink-0" />
              </a>

              <a
                href="/downloads/VeerCupCaka_Web.zip"
                download="VeerCupCaka_Web.zip"
                className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-cream-200 bg-cream-50/70 hover:bg-rose-50/60 hover:border-rose-300 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-cream-200 text-rose-500 flex items-center justify-center shrink-0">
                    <FolderArchive className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-cocoa-900">
                      ชุดเว็บไซต์ HTML + โฟลเดอร์รูปภาพ (.zip)
                    </p>
                    <p className="text-xs text-cocoa-700 mt-0.5">
                      ประกอบด้วย index.html และโฟลเดอร์ images/ เหมาะสำหรับส่งงานหรืออัปโหลดโฮสต์
                    </p>
                  </div>
                </div>
                <Download className="w-4 h-4 text-rose-500 shrink-0" />
              </a>

              <a
                href="/downloads/VeerCupCaka_SourceCode.zip"
                download="VeerCupCaka_SourceCode.zip"
                className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-cream-200 bg-cream-50/70 hover:bg-rose-50/60 hover:border-rose-300 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-cream-200 text-rose-500 flex items-center justify-center shrink-0">
                    <FileCode className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-cocoa-900">
                      ซอร์สโค้ด React + Firebase ทั้งโปรเจกต์ (.zip)
                    </p>
                    <p className="text-xs text-cocoa-700 mt-0.5">
                      ไฟล์โค้ดต้นฉบับทั้งหมดรวมระบบหลังบ้าน สำหรับนำไปพัฒนาต่อด้วย Node.js
                    </p>
                  </div>
                </div>
                <Download className="w-4 h-4 text-rose-500 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
