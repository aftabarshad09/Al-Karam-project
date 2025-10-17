import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from './context/AuthContext';
import { ShopProvider } from './components/pages/ShopContext';
import SignUp from "./components/signup";
import Login from "./components/SignIn";
import ForgotPassword from "./components/forget-password";
import Home from "./components/pages/home";
import Layout from "./components/layout";
import Wishlist from "./components/pages/Wishlist";
import Cart from "./components/pages/Cart";
import ProductDetail from "./components/pages/productdetails";
import Profile from "./components/pages/profile";
import Products from "./components/pages/product";
import Checkout from "./components/pages/Checkout";

function App() {
  return (
    <AuthProvider>
      <ShopProvider>
        <Router>
          <Routes>
            {/* Protected routes with layout */}
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="home" element={<Home />} />
              <Route path="products" element={<Products />} />
              <Route path="cart" element={<Cart />} />
              <Route path="profile" element={<Profile />} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="product-detail" element={<ProductDetail />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="category/:categoryName" element={<Products />} />
              <Route path="category/:categoryName/:subcategoryName" element={<Products />} />
              <Route path="search" element={<Products />} />
            </Route>

            {/* Public routes without layout */}
            <Route path="/signup" element={<SignUp />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            
            {/* Redirect to home for unhandled paths */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </ShopProvider>
    </AuthProvider>
  );
}

export default App;