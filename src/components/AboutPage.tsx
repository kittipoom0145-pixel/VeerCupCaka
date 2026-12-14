import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { ABOUT_BAKERY_IMAGE, BAKERY_HIGHLIGHTS } from '../data/bakeryData';
import { PageId } from '../types/bakery';
import { CakeImage } from './CakeImage';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

const QUALITY_PILLARS = [
  'เนยสดแท้นำเข้า ปราศจากไขมันทรานส์ 100%',
  'สตรอว์เบอร์รีสดและฝักวานิลลามาดากัสการ์คัดเกรด',
  'ดาร์กช็อกโกแลตเบลเยียมแท้ เข้มข้นละมุนลิ้น',
  'อบสดใหม่ตามรอบออเดอร์ ไม่ค้างสต็อก',
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Story Split Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 card-3d rounded-3xl p-2.5 bg-white"
          >
            <div className="w-full h-full min-h-[280px] rounded-[1.15rem] overflow-hidden bg-cream-100">
              <CakeImage
                src={ABOUT_BAKERY_IMAGE}
                alt="ครัวเบเกอรีโฮมเมดสไตล์ 3D ของร้าน Veer CupCaka"
                fallbackTitle="ครัวเบเกอรี Veer CupCaka"
                className="w-full h-full object-cover lg:h-full"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06 }}
            className="lg:col-span-6 flex flex-col justify-between bg-cream-100 border border-cream-200 rounded-3xl p-7 sm:p-10 space-y-6"
          >
            <div className="space-y-4">
              <p className="text-sm font-semibold text-rose-500">เกี่ยวกับร้าน Veer CupCaka</p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-cocoa-900 leading-tight text-balance">
                จากความรักในการทำขนม สู่ร้านเค้กโฮมเมดที่อบอุ่นหัวใจ
              </h1>
              <p className="text-base text-cocoa-700 leading-relaxed">
                <strong className="font-semibold text-cocoa-900">Veer CupCaka</strong> เริ่มต้นขึ้นจากความตั้งใจเล็กๆ ที่อยากมอบเค้กหน้าตาน่ารักและรสชาติอร่อยเหมือนทำให้คนในครอบครัวทาน เราผสมผสานความอ่อนหวานของสีชมพู ความละมุนของครีมนมสด และความอบอุ่นของโกโก้เข้าด้วยกันในทุกเมนู
              </p>
              <p className="text-base text-cocoa-700 leading-relaxed">
                ทุกขั้นตอนตั้งแต่การร่อนแป้ง ตีครีม ไปจนถึงการบีบตกแต่งลวดลาย ล้วนทำด้วยความประณีตและความใส่ใจ เพื่อให้เค้กทุกชิ้นสร้างรอยยิ้มและความทรงจำดีๆ ให้กับลูกค้าเสมอ
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold btn-3d-primary cursor-pointer"
              >
                <span>ชมเมนูเค้กทั้งหมด</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Highlights Section */}
        <section className="space-y-8">
          <div className="space-y-2 border-b border-cream-200 pb-5">
            <p className="text-xs font-medium text-rose-500">จุดเด่นของร้าน</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-cocoa-900">
              ทำไมลูกค้าถึงหลงรัก Veer CupCaka
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BAKERY_HIGHLIGHTS.map((item) => (
              <div
                key={item.step}
                className="card-3d rounded-3xl p-7 space-y-3"
              >
                <p className="font-display text-2xl font-bold text-rose-500 tabular-nums">
                  {item.step}.
                </p>
                <h3 className="font-display text-xl font-bold text-cocoa-900">
                  {item.title}
                </h3>
                <p className="text-sm text-cocoa-700 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Ingredients & Quality Commitment */}
        <section className="bg-white border border-cream-200 rounded-3xl p-7 sm:p-10 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              <p className="text-sm font-semibold text-rose-500">มาตรฐานวัตถุดิบ</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-cocoa-900 text-balance">
                คัดสรรวัตถุดิบคุณภาพ เพื่อรสชาติที่ดีที่สุด
              </h2>
              <p className="text-sm sm:text-base text-cocoa-700 leading-relaxed">
                เราเชื่อว่าความอร่อยที่แท้จริงเริ่มต้นจากวัตถุดิบที่ซื่อสัตย์ จึงเลือกใช้เฉพาะวัตถุดิบเกรดพรีเมียมที่ปลอดภัยและสดใหม่ในทุกวัน
              </p>
            </div>

            <div className="lg:col-span-6">
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {QUALITY_PILLARS.map((pillar) => (
                  <li
                    key={pillar}
                    className="flex items-start gap-2.5 bg-cream-50 border border-cream-200 rounded-2xl p-4 text-sm text-cocoa-900"
                  >
                    <Check className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                    <span className="leading-snug">{pillar}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
