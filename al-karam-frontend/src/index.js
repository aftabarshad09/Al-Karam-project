import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { AuthProvider } from "./context/AuthContext"; 
import { ShopProvider } from './components/pages/ShopContext';

const root = createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <AuthProvider>
      <ShopProvider>
      <App />
      </ShopProvider>
    </AuthProvider>
  </React.StrictMode>
);

// Performance measuring
reportWebVitals();
