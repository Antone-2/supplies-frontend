import { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react';
import { Product } from '@/services/productService';
import { toast } from 'sonner';

interface CartItem {
    product: Product;
    quantity: number;
}

interface CartContextType {
    cart: CartItem[];
    wishlist: Product[];
    addToCart: (product: Product) => Promise<void>;
    removeFromCart: (id: string) => Promise<void>;
    updateCartQuantity: (id: string, quantity: number) => Promise<void>;
    clearCart: () => void;
    addToWishlist: (product: Product) => Promise<void>;
    removeFromWishlist: (id: string) => Promise<void>;
    isInWishlist: (id: string) => boolean;
    isInCart: (id: string) => boolean;
    getCartItemQuantity: (id: string) => number;
    getTotalItems: () => number;
    getTotalPrice: () => number;
    syncWithBackend: () => Promise<void>;
    syncWishlistWithBackend: () => Promise<void>;
    syncCartWithBackend: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [wishlist, setWishlist] = useState<Product[]>([]);


    useEffect(() => {
        try {
            const savedCart = localStorage.getItem('cart');
            const savedWishlist = localStorage.getItem('wishlist');

            if (savedCart) {
                const parsedCart = JSON.parse(savedCart);
                setCart(parsedCart);
            }

            if (savedWishlist) {
                const parsedWishlist = JSON.parse(savedWishlist);
                setWishlist(parsedWishlist);
            }
        } catch (error) {
            console.error('Error loading cart data from localStorage:', error);

            localStorage.removeItem('cart');
            localStorage.removeItem('wishlist');
        }
    }, []);


    useEffect(() => {
        try {
            localStorage.setItem('cart', JSON.stringify(cart));
        } catch (error) {
            console.error('Error saving cart to localStorage:', error);
        }
    }, [cart]);


    useEffect(() => {
        try {
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
        } catch (error) {
            console.error('Error saving wishlist to localStorage:', error);
        }
    }, [wishlist]);

    // Sync cart and wishlist with backend whenever the user logs in
    const prevTokenRef = useRef<string | null>(null);
    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('authToken');
            if (token && token !== prevTokenRef.current) {
                prevTokenRef.current = token;
                syncCartWithBackend();
                syncWishlistWithBackend();
            } else if (!token) {
                prevTokenRef.current = null;
            }
        };
        checkAuth();
        window.addEventListener('storage', checkAuth);
        return () => window.removeEventListener('storage', checkAuth);
    }, []);

    const addToCart = async (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.product.id === product.id);
            if (existing) {
                const newQuantity = existing.quantity + 1;
                toast.success(`${product.name}`, {
                    description: `Quantity updated to ${newQuantity} in cart`,
                    action: {
                        label: 'View Cart',
                        onClick: () => window.location.href = '/cart',
                    },
                });
                return prev.map(item =>
                    item.product.id === product.id
                        ? { ...item, quantity: newQuantity }
                        : item
                );
            } else {
                toast.success(`${product.name}`, {
                    description: 'Added to cart successfully',
                    action: {
                        label: 'View Cart',
                        onClick: () => window.location.href = '/cart',
                    },
                });
                return [...prev, { product, quantity: 1 }];
            }
        });


        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                await fetch(`${import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1'}/cart/add`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ productId: product.id, quantity: 1 })
                });
            }
        } catch (error) {
            console.error('Failed to sync cart with backend:', error);
        }
    };

    const removeFromCart = async (id: string) => {
        setCart(prev => {
            const item = prev.find(item => item.product.id === id);
            if (item) {
                toast.success('Item Removed', {
                    description: `${item.product.name} removed from cart`,
                    action: {
                        label: 'Undo',
                        onClick: () => addToCart(item.product),
                    },
                });
            }
            return prev.filter(item => item.product.id !== id);
        });


        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                await fetch(`${import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1'}/cart/remove`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ productId: id })
                });
            }
        } catch (error) {
            console.error('Failed to sync cart removal with backend:', error);
        }
    };

    const updateCartQuantity = async (id: string, quantity: number) => {
        if (quantity <= 0) {
            await removeFromCart(id);
            return;
        }

        setCart(prev => {
            const item = prev.find(item => item.product.id === id);
            if (item) {
                toast.success('Quantity Updated', {
                    description: `${item.product.name} quantity changed to ${quantity}`,
                });
            }
            return prev.map(item =>
                item.product.id === id ? { ...item, quantity } : item
            );
        });


        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                await fetch(`${import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1'}/cart/update`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ productId: id, quantity })
                });
            }
        } catch (error) {
            console.error('Failed to sync cart quantity update with backend:', error);
        }
    };

    const clearCart = () => {
        const itemCount = getTotalItems();
        setCart([]);
        if (itemCount > 0) {
            toast.success('Cart Cleared', {
                description: `All ${itemCount} items removed from cart`,
            });
        }
    };

    const addToWishlist = async (product: Product) => {
        setWishlist(prev => {
            if (prev.find(item => item.id === product.id)) {
                toast.info('Already in Wishlist', {
                    description: `${product.name} is already in your wishlist`,
                });
                return prev;
            }
            toast.success('Added to Wishlist', {
                description: `${product.name} saved for later`,
                action: {
                    label: 'View Wishlist',
                    onClick: () => window.location.href = '/wishlist',
                },
            });
            return [...prev, product];
        });


        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                await fetch(`${import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1'}/wishlist/add`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ productId: product.id })
                });
            }
        } catch (error) {
            console.error('Failed to sync wishlist with backend:', error);
        }
    };

    const removeFromWishlist = async (id: string) => {
        setWishlist(prev => {
            const item = prev.find(item => item.id === id);
            if (item) {
                toast.success('Removed from Wishlist', {
                    description: `${item.name} removed from wishlist`,
                    action: {
                        label: 'Undo',
                        onClick: () => addToWishlist(item),
                    },
                });
            }
            return prev.filter(item => item.id !== id);
        });


        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                await fetch(`${import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1'}/wishlist/remove`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ productId: id })
                });
            }
        } catch (error) {
            console.error('Failed to sync wishlist removal with backend:', error);
        }
    };

    const isInWishlist = (id: string) => {
        return wishlist.some(item => item.id === id);
    };

    const isInCart = (id: string) => {
        return cart.some(item => item.product.id === id);
    };

    const getCartItemQuantity = (id: string) => {
        const item = cart.find(item => item.product.id === id);
        return item ? item.quantity : 0;
    };

    const getTotalItems = () => {
        return cart.reduce((total, item) => total + item.quantity, 0);
    };

    const getTotalPrice = () => {
        return cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
    };

    const syncWishlistWithBackend = async () => {
        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1'}/wishlist`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();

                    const backendWishlist = data.wishlist || [];
                    setWishlist(prev => {
                        const merged = [...prev];
                        backendWishlist.forEach((item: Product) => {
                            if (!merged.find(localItem => localItem.id === item.id)) {
                                merged.push(item);
                            }
                        });
                        return merged;
                    });
                }
            }
        } catch (error) {
            console.error('Error syncing wishlist with backend:', error);
        }
    };

    const syncCartWithBackend = async () => {
        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                const response = await fetch(`${import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1'}/cart`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();

                    const backendItems = data.items || [];
                    setCart(prev => {
                        const merged = [...prev];
                        backendItems.forEach((backendItem: any) => {
                            const existingIndex = merged.findIndex(localItem =>
                                localItem.product.id === backendItem.product.id
                            );
                            if (existingIndex >= 0) {

                                if (backendItem.quantity > merged[existingIndex].quantity) {
                                    merged[existingIndex].quantity = backendItem.quantity;
                                }
                            } else {

                                merged.push({
                                    product: backendItem.product,
                                    quantity: backendItem.quantity
                                });
                            }
                        });
                        return merged;
                    });
                }
            }
        } catch (error) {
            console.error('Error syncing cart with backend:', error);
        }
    };

    const syncWithBackend = async () => {

        try {
            const token = localStorage.getItem('authToken');
            if (token) {
                await Promise.all([
                    syncWishlistWithBackend(),
                    syncCartWithBackend()
                ]);
            }
        } catch (error) {
            console.error('Error syncing with backend:', error);
        }
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                wishlist,
                addToCart,
                removeFromCart,
                updateCartQuantity,
                clearCart,
                addToWishlist,
                removeFromWishlist,
                isInWishlist,
                isInCart,
                getCartItemQuantity,
                getTotalItems,
                getTotalPrice,
                syncWithBackend,
                syncWishlistWithBackend,
                syncCartWithBackend,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within a CartProvider');
    return context;
};
