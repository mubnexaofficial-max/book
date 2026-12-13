import { Navigate, Route, Routes } from "react-router-dom";
import { useStore } from "@/store/StoreProvider";
import ScrollToTop from "@/components/ui/ScrollToTop";
import Toast from "@/components/ui/Toast";
import PublicLayout from "@/components/layout/PublicLayout";

import Home from "@/pages/Home";
import Shop from "@/pages/Shop";
import CategoryPage from "@/pages/CategoryPage";
import Categories from "@/pages/Categories";
import Product from "@/pages/Product";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Account from "@/pages/Account";
import Wishlist from "@/pages/Wishlist";
import Notifications from "@/pages/Notifications";
import NotFound from "@/pages/NotFound";

import AdminLayout from "@/admin/layout/AdminLayout";
import AdminLogin from "@/admin/pages/AdminLogin";
import Dashboard from "@/admin/pages/Dashboard";
import AdminOrders from "@/admin/pages/AdminOrders";
import AdminProducts from "@/admin/pages/AdminProducts";
import AdminReviews from "@/admin/pages/AdminReviews";
import AdminListings from "@/admin/pages/AdminListings";
import AdminNotifications from "@/admin/pages/AdminNotifications";

export default function App() {
  const { isAdmin } = useStore();
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* storefront */}
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="categories" element={<Categories />} />
          <Route path="category/:slug" element={<CategoryPage />} />
          <Route path="product/:id" element={<Product />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="account" element={<Account />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* auth (full-screen, no store chrome) */}
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        {/* admin */}
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin" element={isAdmin ? <AdminLayout /> : <Navigate to="/admin/login" replace />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="listings" element={<AdminListings />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="notifications" element={<AdminNotifications />} />
        </Route>
      </Routes>
      <Toast />
    </>
  );
}
