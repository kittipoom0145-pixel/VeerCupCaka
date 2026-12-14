import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './firebase';
import { checkIsAdmin, fetchProducts } from './services/bakeryService';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ProductsPage } from './components/ProductsPage';
import { AboutPage } from './components/AboutPage';
import { OrderPage } from './components/OrderPage';
import { ContactPage } from './components/ContactPage';
import { AdminPage } from './components/AdminPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CakeProduct, PageId } from './types/bakery';
import { CAKE_PRODUCTS } from './data/bakeryData';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [preselectedProductId, setPreselectedProductId] = useState<string>(
    CAKE_PRODUCTS[0].id
  );
  const [products, setProducts] = useState<CakeProduct[]>(
    CAKE_PRODUCTS.map((p) => ({ ...p, isAvailable: true }))
  );
  const [productsSeeded, setProductsSeeded] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const refreshProducts = useCallback(async () => {
    const result = await fetchProducts();
    setProducts(result.products);
    setProductsSeeded(result.seededInDb);
  }, []);

  useEffect(() => {
    void refreshProducts();
  }, [refreshProducts]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const adminFlag = await checkIsAdmin(nextUser);
          setIsAdmin(adminFlag);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderProduct = (productId: string) => {
    setPreselectedProductId(productId);
    setCurrentPage('order');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-cream-50 text-cocoa-900">
        <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

        <main className="flex-1">
          {currentPage === 'home' && (
            <HomePage
              products={products}
              onNavigate={handleNavigate}
              onOrderProduct={handleOrderProduct}
            />
          )}
          {currentPage === 'products' && (
            <ProductsPage products={products} onOrderProduct={handleOrderProduct} />
          )}
          {currentPage === 'about' && <AboutPage onNavigate={handleNavigate} />}
          {currentPage === 'order' && (
            <OrderPage
              products={products}
              preselectedProductId={preselectedProductId}
              user={user}
              onNavigate={handleNavigate}
            />
          )}
          {currentPage === 'contact' && <ContactPage />}
          {currentPage === 'admin' && (
            <AdminPage
              user={user}
              authReady={authReady}
              isAdmin={isAdmin}
              products={products}
              productsSeeded={productsSeeded}
              onRefreshProducts={refreshProducts}
              onNavigate={handleNavigate}
            />
          )}
        </main>

        <Footer onNavigate={handleNavigate} />
      </div>
    </ErrorBoundary>
  );
}
