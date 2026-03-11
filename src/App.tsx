import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { ProductsProvider } from './context/ProductsContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { PreloadUtils, PerformanceMonitor, LazyUtils, ServiceWorkerUtils } from './lib/performance';
import { keepAliveService } from './services/keepAliveService';
import { Toaster } from './components/ui/toaster';
import './App.css';


import Index from "./pages/Index";
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Products = lazy(() => import("./pages/Products"));
const CategoryPage = lazy(() => import("./pages/CategoryPage"));
const Auth = lazy(() => import("./pages/Auth"));
const Profile = lazy(() => import("./pages/Profile"));
import CartPage from "./pages/Cart";
const Checkout = lazy(() => import("./pages/Checkout"));
const PaymentDemo = lazy(() => import("./pages/PaymentDemo"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const PaymentCancelled = lazy(() => import("./pages/PaymentCancelled"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Orders = lazy(() => import("./pages/Orders"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const Cookies = lazy(() => import("./pages/Cookies"));
const DeliveryPolicy = lazy(() => import("./pages/DeliveryPolicy"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Returns = lazy(() => import("./pages/Returns"));
const Terms = lazy(() => import("./pages/Terms"));
const TrackOrder = lazy(() => import("./pages/TrackOrder"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AllReviews = lazy(() => import("./pages/AllReviews"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminForgotPassword = lazy(() => import("./pages/admin/AdminForgotPassword"));
const AdminResetPassword = lazy(() => import("./pages/admin/AdminResetPassword"));
const AdminRoutes = lazy(() => import("./components/admin/AdminRoutes"));


function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return null;
}


function App() {

  useEffect(() => {

    ServiceWorkerUtils.register();


    PreloadUtils.preloadCriticalImages();
    PreloadUtils.preloadFonts();
    PreloadUtils.preloadApiData();


    LazyUtils.preloadRoute('/products');
    LazyUtils.preloadRoute('/about');
    LazyUtils.preloadRoute('/contact');

    // Start keep-alive pings to prevent server from sleeping
    keepAliveService.start();

  }, []);

  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <ScrollToTop />
      <ProductsProvider>
        <AdminAuthProvider>
          <AuthProvider>
            <CartProvider>
              <div className="min-h-screen bg-background">
                <Suspense fallback={
                  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
                    <div className="text-center space-y-4">
                      <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full">
                        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                      </div>
                      <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Medhelm Supplies</h2>
                        <p className="text-gray-600">Please wait while we prepare your experience...</p>
                      </div>
                    </div>
                  </div>
                }>
                  <Routes>
                    <Route path="/" element={<Index />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/category/:categoryName" element={<CategoryPage />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route path="/signup" element={<Auth />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/verify-email" element={<VerifyEmail />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/reviews" element={<AllReviews />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/payment-demo" element={<PaymentDemo />} />
                    <Route path="/payment-success" element={<PaymentSuccess />} />
                    <Route path="/payment-cancelled" element={<PaymentCancelled />} />
                    <Route path="/cookies" element={<Cookies />} />
                    <Route path="/delivery-policy" element={<DeliveryPolicy />} />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="/returns" element={<Returns />} />
                    <Route path="/terms" element={<Terms />} />
                    <Route path="/track-order" element={<TrackOrder />} />
                    <Route path="/categories" element={<Products />} />
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
                    <Route path="/admin/reset-password" element={<AdminResetPassword />} />
                    <Route path="/admin/*" element={<AdminRoutes />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
                <Toaster />
              </div>
            </CartProvider>
          </AuthProvider>
        </AdminAuthProvider>
      </ProductsProvider>
    </BrowserRouter>
  );
}

export default App;
