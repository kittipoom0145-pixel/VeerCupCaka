import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Info, X, Check, Download } from 'lucide-react';
import { CakeProduct, ProductCategory } from '../types/bakery';
import { downloadMenuCatalogHtml } from '../utils/downloadHelpers';
import { CakeImage } from './CakeImage';

interface ProductsPageProps {
  products: CakeProduct[];
  onOrderProduct: (productId: string) => void;
}

export function ProductsPage({ products, onOrderProduct }: ProductsPageProps) {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [selectedProduct, setSelectedProduct] = useState<CakeProduct | null>(null);

  const layerCount = products.filter((p) => p.category === 'layer-cake').length;
  const cupcakeCount = products.filter((p) => p.category === 'cupcake').length;

  const FILTER_TABS: { id: ProductCategory; label: string }[] = [
    { id: 'all', label: `ทั้งหมด (${products.length})` },
    { id: 'layer-cake', label: `เค้กปอนด์ (${layerCount})` },
    { id: 'cupcake', label: `คัพเค้ก (${cupcakeCount})` },
  ];

  const filteredProducts =
    activeCategory === 'all'
      ? products
      : products.filter((item) => item.category === activeCategory);

  return (
    <div className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Page Header & Category Segmented Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-cream-200 pb-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-sm font-semibold text-rose-500">เมนูความอร่อย</p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-cocoa-900 text-balance">
              สินค้าและเค้กโฮมเมดของร้าน
            </h1>
            <p className="text-sm sm:text-base text-cocoa-700 leading-relaxed">
              เลือกชมเค้กสตรอว์เบอร์รี เค้กช็อกโกแลต เค้กวานิลลา และคัพเค้กสไตล์น่ารัก อบสดใหม่ทุกวันพร้อมราคาชัดเจน
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <div
              role="tablist"
              aria-label="หมวดหมู่สินค้า"
              className="inline-flex items-center gap-1 p-1.5 bg-cream-100 border border-cream-200 rounded-2xl"
            >
              {FILTER_TABS.map((tab) => {
                const isSelected = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-white text-cocoa-900 shadow-xs font-semibold'
                        : 'text-cocoa-700 hover:text-cocoa-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => downloadMenuCatalogHtml(products)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold btn-3d-cream whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 text-rose-500" />
              <span>ดาวน์โหลดใบเมนู</span>
            </button>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredProducts.map((product, index) => (
            <motion.article
              key={product.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="card-3d card-3d-hover rounded-3xl overflow-hidden flex flex-col"
            >
              {/* Product 3D Visual (65-75% prominence) */}
              <button
                type="button"
                onClick={() => setSelectedProduct(product)}
                className="aspect-[4/3] w-full bg-cream-100 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-500"
                aria-label={`ดูรายละเอียด ${product.name}`}
              >
                <CakeImage
                  src={product.image}
                  alt={`${product.name} สไตล์ 3D จาก Veer CupCaka`}
                  fallbackTitle={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </button>

              {/* Product Content */}
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  {/* Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-cocoa-500">
                    <span>{product.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.servingLabel}</span>
                    {product.featuredTag && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-rose-500 font-semibold">{product.featuredTag}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-cocoa-900">
                        {product.name}
                      </h2>
                      <p className="text-xs text-cocoa-500 mt-0.5">{product.englishName}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-display text-2xl font-bold text-rose-500 tabular-nums">
                        ฿{product.price.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-cocoa-700 leading-relaxed">
                    {product.description}
                  </p>

                  {/* Unboxed Key Ingredients */}
                  <p className="text-xs text-cocoa-500 pt-1">
                    ส่วนผสมหลัก: {product.ingredients.join(' · ')}
                  </p>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-cream-100 flex items-center gap-3">
                  <button
                    type="button"
                    disabled={product.isAvailable === false}
                    onClick={() => onOrderProduct(product.id)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold btn-3d-primary whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {product.isAvailable === false ? 'สินค้าหมดชั่วคราว' : 'สั่งซื้อสินค้า'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl text-sm font-medium btn-3d-cream whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Info className="w-4 h-4 text-cocoa-700" />
                    <span>รายละเอียด</span>
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-cocoa-950/50 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-product-title"
              onClick={(e) => e.stopPropagation()}
              className="bg-white border border-cream-200 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl"
            >
              <div className="relative aspect-[4/3] bg-cream-100">
                <CakeImage
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  fallbackTitle={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  aria-label="ปิดหน้าต่างรายละเอียด"
                  className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 border border-cream-200 flex items-center justify-center text-cocoa-900 hover:bg-cream-100 shadow-sm cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-cocoa-500">
                      {selectedProduct.categoryLabel} · {selectedProduct.servingLabel}
                    </p>
                    <h3
                      id="modal-product-title"
                      className="font-display text-2xl font-bold text-cocoa-900 mt-1"
                    >
                      {selectedProduct.name}
                    </h3>
                  </div>
                  <span className="font-display text-2xl font-bold text-rose-500 tabular-nums shrink-0">
                    ฿{selectedProduct.price.toLocaleString()}
                  </span>
                </div>

                <p className="text-sm text-cocoa-700 leading-relaxed">
                  {selectedProduct.description}
                </p>

                <div className="bg-cream-50 border border-cream-200 rounded-2xl p-4 space-y-2">
                  <p className="text-xs font-semibold text-cocoa-900">จุดเด่นและวัตถุดิบที่ใช้</p>
                  <ul className="space-y-1.5">
                    {selectedProduct.ingredients.map((ing) => (
                      <li key={ing} className="flex items-center gap-2 text-sm text-cocoa-700">
                        <Check className="w-4 h-4 text-rose-500 shrink-0" />
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={selectedProduct.isAvailable === false}
                    onClick={() => {
                      const id = selectedProduct.id;
                      setSelectedProduct(null);
                      onOrderProduct(id);
                    }}
                    className="flex-1 py-3 px-5 rounded-xl text-sm font-semibold btn-3d-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {selectedProduct.isAvailable === false
                      ? 'สินค้าหมดชั่วคราว'
                      : `สั่งซื้อ ${selectedProduct.name}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    className="py-3 px-5 rounded-xl text-sm font-medium btn-3d-cream cursor-pointer"
                  >
                    ปิด
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
