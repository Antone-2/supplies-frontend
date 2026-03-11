import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCart } from '@/context/CartContext';
import {
  ShoppingCart,
  Heart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  ArrowLeft,
  Loader2,
  Truck,
  Tag,
  Save,
  FileText,
  Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import SEOHead from '@/components/SEOHead';
import ErrorBoundary from '@/components/ErrorBoundary';
import OptimizedImage from '@/components/ui/OptimizedImage';

const FREE_SHIPPING_THRESHOLD = 10000; // KES 10,000

const Cart = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [processingItems, setProcessingItems] = useState<Set<string>>(new Set());
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discount: number } | null>(null);
  const [cartNote, setCartNote] = useState('');
  const {
    cart,
    wishlist,
    getTotalItems,
    removeFromCart,
    updateCartQuantity,
    addToCart,
    addToWishlist,
    removeFromWishlist,
    clearCart
  } = useCart();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleQuantityChange = async (productId: string, newQuantity: number) => {
    if (newQuantity < 0 || !Number.isInteger(newQuantity) || newQuantity > 999) {
      toast.error('Invalid Quantity', {
        description: 'Please enter a valid quantity between 0 and 999.',
      });
      return;
    }

    setProcessingItems(prev => new Set([...prev, productId]));

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      if (newQuantity <= 0) {
        removeFromCart(productId);
        toast.success('Item Removed', {
          description: 'Item has been removed from your cart.',
        });
      } else {
        updateCartQuantity(productId, newQuantity);
      }
    } catch (error) {
      toast.error('Update Failed', {
        description: 'Unable to update item quantity. Please try again.',
      });
    } finally {
      setProcessingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
    }
  };

  const handleApplyPromo = () => {
    if (!promoCode.trim()) {
      toast.error('Enter Promo Code', {
        description: 'Please enter a promo code.',
      });
      return;
    }

    // Simulated promo codes
    const promoCodes: Record<string, number> = {
      'WELCOME10': 10,
      'MEDHELM20': 20,
      'FIRST15': 15,
      'HEALTH25': 25
    };

    const code = promoCode.toUpperCase().trim();
    if (promoCodes[code]) {
      setAppliedPromo({ code, discount: promoCodes[code] });
      toast.success('Promo Applied!', {
        description: `${promoCodes[code]}% discount applied.`,
      });
      setPromoCode('');
    } else {
      toast.error('Invalid Code', {
        description: 'Promo code not found or expired.',
      });
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    toast.info('Promo Removed', {
      description: 'Discount has been removed.',
    });
  };

  const handleSaveForLater = (item: typeof cart[0]) => {
    removeFromCart(item.product.id);
    addToWishlist(item.product);
    toast.success('Saved for Later', {
      description: `${item.product.name} moved to wishlist.`,
    });
  };

  const handleMoveToCart = (item: typeof wishlist[0]) => {
    removeFromWishlist(item.id);
    addToCart(item);
    toast.success('Added to Cart', {
      description: `${item.name} added to your cart.`,
    });
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error('Cart is Empty', {
        description: 'Please add items to your cart before checkout.',
      });
      return;
    }
    setLoading(true);
    try {
      const total = subtotal - discount;
      toast.success('Proceeding to Checkout', {
        description: `${cart.length} item(s) for ${formatPrice(total)}`,
      });
      await new Promise(resolve => setTimeout(resolve, 1000));
      navigate('/checkout');
    } catch (error) {
      toast.error('Checkout Error', {
        description: 'Unable to proceed to checkout. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClearCart = () => {
    if (cart.length === 0) {
      toast.info('Cart Already Empty', {
        description: 'There are no items to remove.',
      });
      return;
    }

    toast.success('Confirm Clear Cart', {
      description: `Remove all ${getTotalItems()} items from cart?`,
      action: {
        label: 'Clear All',
        onClick: clearCart,
      },
    });
  };

  // Memoized calculations
  const totalItems = useMemo(() => getTotalItems(), [cart]);
  const subtotal = useMemo(() =>
    cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0),
    [cart]
  );
  const discount = useMemo(() =>
    appliedPromo ? Math.round(subtotal * appliedPromo.discount / 100) : 0,
    [subtotal, appliedPromo]
  );
  const remainingForFreeShipping = useMemo(() =>
    Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
    [subtotal]
  );
  const shippingProgress = useMemo(() =>
    Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100),
    [subtotal]
  );

  return (
    <ErrorBoundary>
      <SEOHead
        title={`Shopping Cart (${totalItems} items) - Medhelm Supplies`}
        description={`Review and manage ${totalItems} items in your shopping cart. Total: ${formatPrice(subtotal)}. Secure checkout for medical supplies.`}
        keywords="shopping cart, medical supplies, checkout, healthcare products"
      />
      <div className="bg-gradient-to-br from-primary/5 via-primary/10 to-secondary/5 min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="mb-6 hover:bg-white/50 transition-all duration-300"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </div>

          <Tabs defaultValue="cart" className="space-y-8" aria-label="Cart and Wishlist Navigation">
            <TabsList className="grid w-full grid-cols-2 bg-gradient-to-r from-primary/10 to-secondary/5 p-1 rounded-xl border border-primary/20" role="tablist">
              <TabsTrigger
                value="cart"
                className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-lg transition-all duration-300 rounded-lg"
                aria-label={`Shopping cart with ${totalItems} items`}
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                Cart ({totalItems})
              </TabsTrigger>
              <TabsTrigger
                value="wishlist"
                className="flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:shadow-lg transition-all duration-300 rounded-lg"
                aria-label={`Wishlist with ${wishlist.length} items`}
              >
                <Heart className="h-4 w-4" aria-hidden="true" />
                Wishlist ({wishlist.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="cart" className="space-y-6">
              {cart.length === 0 ? (
                <Card className="bg-gradient-to-br from-white to-slate-50/50 border-0 shadow-lg">
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <div className="relative mb-6">
                      <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-secondary/10 rounded-full flex items-center justify-center shadow-lg">
                        <ShoppingCart className="h-12 w-12 text-primary" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                      Your cart is empty
                    </h3>
                    <p className="text-gray-600 mb-6 text-center max-w-md">
                      Start shopping to add items to your cart and enjoy fast, secure checkout
                    </p>
                    <Button
                      onClick={() => navigate('/products')}
                      className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                      size="lg"
                    >
                      <ShoppingCart className="mr-2 h-5 w-5" />
                      Browse Products
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 lg:grid-cols-3">
                  <div className="lg:col-span-2 space-y-4">
                    {/* Free Shipping Progress Bar */}
                    <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <Truck className="h-5 w-5 text-green-600" />
                          <span className="font-semibold text-green-800">
                            {remainingForFreeShipping > 0
                              ? `Add ${formatPrice(remainingForFreeShipping)} more for FREE delivery!`
                              : '🎉 You qualify for FREE delivery!'}
                          </span>
                        </div>
                        <div className="h-3 bg-green-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${shippingProgress >= 100 ? 'bg-green-500' : 'bg-green-400'}`}
                            style={{ width: `${shippingProgress}%` }}
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {cart.map((item) => (
                      <Card key={item.product.id} className="group relative overflow-hidden bg-gradient-to-br from-white to-primary/5 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-[1.02]">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <CardContent className="p-6 relative">
                          <div className="flex gap-4">
                            <div className="relative">
                              <OptimizedImage
                                src={item.product.image || '/placeholder.svg'}
                                alt={item.product.name}
                                aspectRatio="square"
                                objectFit="cover"
                                width={80}
                                height={80}
                                className="w-20 h-20 object-cover rounded-xl shadow-md group-hover:shadow-lg transition-shadow duration-300"
                              />
                              <div className="absolute -top-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg">
                                <span className="text-white text-xs font-bold">{item.quantity}</span>
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-3">
                                <div className="flex-1">
                                  <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary transition-colors duration-300">{item.product.name}</h3>
                                  <p className="text-sm text-primary/70 font-medium">{item.product.brand}</p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleSaveForLater(item)}
                                  className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600 transition-all duration-300"
                                  title="Save for later"
                                >
                                  <Save className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeFromCart(item.product.id)}
                                  className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600 transition-all duration-300"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>

                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={processingItems.has(item.product.id)}
                                    onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                                    className="h-8 w-8 p-0 border-primary/20 hover:bg-primary/10 hover:border-primary/30 transition-all duration-300"
                                  >
                                    {processingItems.has(item.product.id) ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <Minus className="h-3 w-3" />
                                    )}
                                  </Button>
                                  <span className="w-10 text-center font-bold text-gray-900 bg-primary/10 rounded-lg py-1">
                                    {item.quantity}
                                  </span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={processingItems.has(item.product.id)}
                                    onClick={() => handleQuantityChange(item.product.id, item.quantity + 1)}
                                    className="h-8 w-8 p-0 border-primary/20 hover:bg-primary/10 hover:border-primary/30 transition-all duration-300"
                                  >
                                    {processingItems.has(item.product.id) ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <Plus className="h-3 w-3" />
                                    )}
                                  </Button>
                                </div>
                                <div className="text-right">
                                  <p className="font-bold text-xl text-primary">
                                    {formatPrice(item.product.price * item.quantity)}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {formatPrice(item.product.price)} each
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}

                    {/* Cart Note */}
                    <Card className="bg-white border-0 shadow-lg">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="h-4 w-4 text-primary" />
                          <span className="font-medium text-gray-900">Order Note (Optional)</span>
                        </div>
                        <textarea
                          value={cartNote}
                          onChange={(e) => setCartNote(e.target.value)}
                          placeholder="Add special instructions for your order..."
                          className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                          rows={3}
                        />
                      </CardContent>
                    </Card>
                  </div>

                  <div className="lg:col-span-1">
                    <Card className="sticky top-4 bg-gradient-to-br from-white via-primary/10 to-secondary/5 border-0 shadow-xl backdrop-blur-sm">
                      <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/5 border-b border-primary/20">
                        <div className="p-2 bg-primary/20 rounded-lg w-fit mx-auto">
                          <ShoppingCart className="h-6 w-6 text-primary" />
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6 p-6">
                        {/* Promo Code Section */}
                        {!appliedPromo ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Tag className="h-4 w-4 text-primary" />
                              <span className="font-medium text-gray-900">Promo Code</span>
                            </div>
                            <div className="flex gap-2">
                              <Input
                                value={promoCode}
                                onChange={(e) => setPromoCode(e.target.value)}
                                placeholder="Enter code"
                                className="flex-1"
                                onKeyPress={(e) => e.key === 'Enter' && handleApplyPromo()}
                              />
                              <Button
                                onClick={handleApplyPromo}
                                className="bg-primary hover:bg-primary/90"
                              >
                                Apply
                              </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Try: WELCOME10, MEDHELM20, FIRST15, HEALTH25
                            </p>
                          </div>
                        ) : (
                          <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-green-600" />
                                <span className="font-medium text-green-800">{appliedPromo.code}</span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleRemovePromo}
                                className="text-green-600 hover:text-green-800"
                              >
                                Remove
                              </Button>
                            </div>
                            <p className="text-sm text-green-700 mt-1">
                              {appliedPromo.discount}% discount applied
                            </p>
                          </div>
                        )}

                        <Separator className="bg-primary/20" />

                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Subtotal ({getTotalItems()} items)</span>
                            <span className="font-semibold text-gray-900">{formatPrice(subtotal)}</span>
                          </div>
                          {appliedPromo && (
                            <div className="flex justify-between items-center text-green-600">
                              <span className="flex items-center gap-1">
                                <Tag className="h-4 w-4" />
                                Discount ({appliedPromo.discount}%)
                              </span>
                              <span>-{formatPrice(discount)}</span>
                            </div>
                          )}
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Shipping</span>
                            <span className="text-green-600 font-semibold flex items-center gap-1">
                              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                              {remainingForFreeShipping > 0 ? 'Calculated at checkout' : 'FREE'}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Tax</span>
                            <span className="text-gray-900">Included</span>
                          </div>
                        </div>
                        <Separator className="bg-primary/20" />
                        <div className="flex justify-between items-center">
                          <span className="text-lg font-bold text-gray-900">Total</span>
                          <span className="text-2xl font-bold text-primary">{formatPrice(subtotal - discount)}</span>
                        </div>

                        <div className="space-y-3">
                          <Button
                            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                            size="lg"
                            onClick={handleCheckout}
                            disabled={cart.length === 0 || loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                Processing...
                              </>
                            ) : (
                              <>
                                <CreditCard className="mr-2 h-5 w-5" />
                                Proceed to Checkout
                              </>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            className="w-full border-primary/20 hover:bg-primary/10 hover:border-primary/30 transition-all duration-300"
                            onClick={handleClearCart}
                            disabled={cart.length === 0}
                          >
                            Clear Cart
                          </Button>
                        </div>

                        <div className="text-center text-sm text-gray-500 bg-primary/5 rounded-lg p-3">
                          <p className="flex items-center justify-center gap-1">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            Secure checkout with SSL encryption
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="wishlist" className="space-y-6">
              {wishlist.length === 0 ? (
                <Card className="bg-gradient-to-br from-white to-slate-50/50 border-0 shadow-lg">
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <div className="relative mb-6">
                      <div className="w-24 h-24 bg-gradient-to-br from-secondary/20 to-primary/10 rounded-full flex items-center justify-center shadow-lg">
                        <Heart className="h-12 w-12 text-secondary" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">
                      Your wishlist is empty
                    </h3>
                    <p className="text-gray-600 mb-6 text-center max-w-md">
                      Save items you love to your wishlist for easy access later
                    </p>
                    <Button
                      onClick={() => navigate('/products')}
                      className="bg-gradient-to-r from-secondary to-primary hover:from-secondary/90 hover:to-primary/90 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                      size="lg"
                    >
                      <Heart className="mr-2 h-5 w-5" />
                      Browse Products
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {wishlist.map((item) => (
                    <Card key={item.id} className="group relative overflow-hidden bg-gradient-to-br from-white to-secondary/10 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                      <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      <div className="relative">
                        <OptimizedImage
                          src={item.image || '/placeholder.svg'}
                          alt={item.name}
                          aspectRatio="landscape"
                          objectFit="cover"
                          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="absolute top-2 right-2 h-8 w-8 p-0 bg-white/90 hover:bg-white shadow-lg backdrop-blur-sm"
                          onClick={() => removeFromWishlist(item.id)}
                        >
                          <Trash2 className="h-4 w-4 text-gray-700" />
                        </Button>
                        <div className="absolute top-2 left-2">
                          <div className="bg-secondary text-white text-xs px-2 py-1 rounded-full font-semibold shadow-lg">
                            Wishlist
                          </div>
                        </div>
                      </div>
                      <CardContent className="p-5 relative">
                        <div className="space-y-3">
                          <div>
                            <p className="text-sm text-secondary/70 font-medium">{item.brand}</p>
                            <h3 className="font-bold text-lg text-gray-900 group-hover:text-secondary transition-colors duration-300">{item.name}</h3>
                          </div>
                          <p className="text-2xl font-bold text-secondary">
                            {formatPrice(item.price)}
                          </p>
                          <Button
                            className="w-full bg-gradient-to-r from-secondary to-primary hover:from-secondary/90 hover:to-primary/90 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                            onClick={() => handleMoveToCart(item)}
                            disabled={!item.inStock}
                          >
                            <ShoppingCart className="mr-2 h-4 w-4" />
                            {item.inStock ? 'Add to Cart' : 'Out of Stock'}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default Cart;
