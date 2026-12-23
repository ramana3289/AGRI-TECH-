import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useToast } from './ToastContext';

const CartContext = createContext(null);
const CART_KEY = 'agritech_cart';

export const CartProvider = ({ children }) => {
  const toast = useToast();
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (product, qty = 1, dealPrice = null) => {
    const quantityToAdd = Math.max(1, Number(qty) || 1);
    const farmerId = product.farmer?._id || product.farmer;
    const farmerName =
      product.farmer?.organizationName || product.farmer?.name || 'Verified Farmer';
    const unitPrice = dealPrice !== null ? Number(dealPrice) : Number(product.price);
    const maxStock = Number(product.quantity) || 9999;

    setItems((prev) => {
      const existing = prev.find((item) => item.productId === product._id);
      if (existing) {
        const nextQty = Math.min(maxStock, existing.quantity + quantityToAdd);
        return prev.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: nextQty, price: unitPrice, maxStock }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          image: product.images?.[0] || '',
          price: unitPrice,
          originalPrice: Number(product.price),
          unit: product.unit || 'kg',
          quantity: Math.min(maxStock, quantityToAdd),
          maxStock,
          farmerId,
          farmerName,
          location: product.location || '',
          categoryName: product.categoryName || product.category?.name || '',
        },
      ];
    });
    toast.success(`Added ${product.name} to cart`);
  };

  const updateQuantity = (productId, nextQty) => {
    const qty = Number(nextQty);
    if (qty <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(item.maxStock || 9999, qty) }
          : item
      )
    );
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const clearCart = () => setItems([]);

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const savings = items.reduce(
      (sum, i) => sum + Math.max(0, (i.originalPrice || i.price) - i.price) * i.quantity,
      0
    );
    const groupedByFarmer = items.reduce((acc, item) => {
      const key = item.farmerId || 'unknown';
      if (!acc[key]) {
        acc[key] = { farmerId: key, farmerName: item.farmerName, items: [], subtotal: 0 };
      }
      acc[key].items.push(item);
      acc[key].subtotal += item.price * item.quantity;
      return acc;
    }, {});
    return {
      itemCount,
      subtotal,
      savings,
      farmerGroups: Object.values(groupedByFarmer),
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQuantity, removeItem, clearCart, ...totals }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
