import { motion } from 'motion/react';
import { ArrowRight, HeartHandshake, Sparkles, UtensilsCrossed } from 'lucide-react';
import { HERO_CAKE_IMAGE } from '../data/bakeryData';
import { CakeProduct, PageId } from '../types/bakery';
import { CakeImage } from './CakeImage';
import { VeerLogo } from './VeerLogo';

interface HomePageProps {
  products: CakeProduct[];
  onNavigate: (page: PageId) => void;
  onOrderProduct: (productId: string) => void;
}

export function HomePage({ products, onNavigate, onOrderProduct }: HomePageProps) {
  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="pt-8 sm:pt-12 lg:pt-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Content Column */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-between bg-cream-100/80 border border-cream-200 rounded-3xl p-7 sm:p-10"
            >
              <div className="space-y-6">
                {/* Brand Emblem Lockup */}
                <div className="inline-flex items-center gap-3.5 bg-white border border-cream-200 rounded-2xl px-4 py-2.5 shadow-xs">
                  <VeerLogo size="lg" />
                  <div>
                    <p className="font-display text-xl font-bold text-cocoa-900 leading-tight">
                      Veer <span className="text-rose-500">CupCaka</span>
                    </p>
                    <p className="text-xs text-cocoa-500">
                      เบเกอรีโฮมเมด · อบสดใหม่ทุกวัน
                    </p>
                  </div>
                </div>

                {/* Warm Welcome Headline */}
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-rose-500 tracking-wide">
                    ยินดีต้อนรับสู่ร้านเค้กแสนอบอุ่น
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-cocoa-900 leading-[1.2] text-balance">
                    เติมความสุขให้ทุกวันด้วยเค้กโฮมเมดนุ่มละมุน
                  </h1>
                  <p className="text-base text-cocoa-700 leading-relaxed max-w-xl">
                    ขอต้อนรับเข้าสู่ <strong className="font-semibold text-cocoa-900">Veer CupCaka</strong> ร้านเค้กสไตล์น่ารักอบอุ่นที่ตั้งใจคัดสรรวัตถุดิบชั้นดี ทั้งเนยสดแท้ ช็อกโกแลตเบลเยียม และผลไม้สดใหม่ รังสรรค์เป็นเค้กรสชาติกลมกล่อมสำหรับคุณและคนพิเศษ
                  </p>
                </div>
              </div>

              {/* Primary CTA Actions */}
              <div className="pt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl text-base font-semibold btn-3d-primary whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>เลือกชมสินค้า</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('order')}
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-2xl text-base font-semibold btn-3d-cream whitespace-nowrap shrink-0 cursor-pointer"
                >
                  สั่งทำเค้กออนไลน์
                </button>
              </div>
            </motion.div>

            {/* Right Large 3D Cake Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              className="lg:col-span-6"
            >
              <div className="h-full min-h-[300px] sm:min-h-[380px] rounded-3xl overflow-hidden card-3d p-2.5 bg-white">
                <div className="w-full h-full rounded-[1.15rem] overflow-hidden bg-cream-100">
                  <CakeImage
                    src={HERO_CAKE_IMAGE}
                    alt="เค้กสตรอว์เบอร์รีและคัพเค้กสไตล์ 3D น่ารักจากร้าน Veer CupCaka"
                    fallbackTitle="Veer CupCaka Signature Cake"
                    className="w-full h-full object-cover lg:h-full"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Menu Showcase */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-cream-200 pb-5">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-rose-500">เมนูแนะนำประจำร้าน</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-cocoa-900">
                เค้กซิกเนเจอร์ของ Veer CupCaka
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-500 hover:text-rose-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>ดูเมนูทั้งหมด</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.slice(0, 4).map((product, index) => (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                className="card-3d card-3d-hover rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-cream-100 overflow-hidden">
                  <CakeImage
                    src={product.image}
                    alt={product.name}
                    fallbackTitle={product.name}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs text-cocoa-500">
                      <span>{product.categoryLabel}</span>
                      {product.isAvailable === false ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-cocoa-500 font-medium">หมดชั่วคราว</span>
                        </>
                      ) : (
                        product.featuredTag && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-rose-500 font-medium">{product.featuredTag}</span>
                          </>
                        )
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-cocoa-900">
                      {product.name}
                    </h3>
                    <p className="text-sm text-cocoa-700 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-cream-100 flex items-center justify-between gap-3">
                    <span className="font-display text-lg font-bold text-cocoa-900 tabular-nums">
                      ฿{product.price.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      disabled={product.isAvailable === false}
                      onClick={() => onOrderProduct(product.id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold btn-3d-cream whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {product.isAvailable === false ? 'หมดชั่วคราว' : 'สั่งเมนูนี้'}
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Warm Bakery Craftsmanship Strip */}
      <section className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto bg-cream-100 border border-cream-200 rounded-3xl p-7 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-white border border-cream-200 flex items-center justify-center text-rose-500">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-cocoa-900">
                อบสดใหม่ทุกเช้า
              </h3>
              <p className="text-sm text-cocoa-700 leading-relaxed">
                ทำสดใหม่วันต่อวัน ไม่ใส่สารกันเสีย เพื่อให้คุณได้สัมผัสรสชาติที่นุ่มฟูและหอมกรุ่นจากเตา
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-white border border-cream-200 flex items-center justify-center text-rose-500">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-cocoa-900">
                ดีไซน์น่ารักละมุนตา
              </h3>
              <p className="text-sm text-cocoa-700 leading-relaxed">
                ตกแต่งด้วยโทนสีชมพู ครีม และน้ำตาลอย่างประณีต เหมาะสำหรับวันเกิด งานฉลอง และของขวัญ
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-white border border-cream-200 flex items-center justify-center text-rose-500">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-cocoa-900">
                ใส่ใจในทุกคำสั่งซื้อ
              </h3>
              <p className="text-sm text-cocoa-700 leading-relaxed">
                สามารถแจ้งข้อความเขียนหน้าเค้กหรือปรับระดับความหวานได้ตามต้องการ เพื่อความประทับใจสูงสุด
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
