import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Star,
  ShoppingCart,
  Heart,
  Truck,
  Shield,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Info,
  Clock,
  Eye,
  Flame,
  X
} from 'lucide-react';
import { Product } from '@/services/productService';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/context/ProductsContext';
import { toast } from 'sonner';
import ProductReviews from './ProductReviews';
import WriteReview from './WriteReview';
import OptimizedImage from '@/components/ui/OptimizedImage';

interface ProductDetailsProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ProductDetails = ({ product, open, onOpenChange }: ProductDetailsProps) => {
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [activeTab, setActiveTab] = useState('info');
  const [quantity, setQuantity] = useState(1);
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useCart();
  const { products: allProducts } = useProducts();

  useEffect(() => {
    if (product) {
      const recentlyViewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
      const filtered = recentlyViewed.filter((p: Product) => p.id !== product.id);
      const updated = [product, ...filtered].slice(0, 8);
      localStorage.setItem('recentlyViewed', JSON.stringify(updated));
    }
  }, [product]);

  const imageCount = product
    ? ((product.images && product.images.length > 0 ? product.images : [product.image]).filter(Boolean).length)
    : 0;

  const handleLightboxKeyDown = useCallback((e: KeyboardEvent) => {
    if (!lightboxOpen) return;
    if (e.key === 'ArrowRight') setCurrentImageIndex(prev => (prev === imageCount - 1 ? 0 : prev + 1));
    if (e.key === 'ArrowLeft') setCurrentImageIndex(prev => (prev === 0 ? imageCount - 1 : prev - 1));
    if (e.key === 'Escape') setLightboxOpen(false);
  }, [lightboxOpen, imageCount]);

  useEffect(() => {
    document.addEventListener('keydown', handleLightboxKeyDown);
    return () => document.removeEventListener('keydown', handleLightboxKeyDown);
  }, [handleLightboxKeyDown]);

  if (!product) return null;

  const generateSoldCount = (): number => {
    const base = 50 + Math.floor(Math.random() * 200);
    return product.rating ? base + Math.floor(product.rating * 20) : base;
  };

  const soldCount = generateSoldCount();

  const getStockUrgency = (): { level: string; message: string; color: string } => {
    if (!product.inStock) return { level: 'out', message: 'Out of Stock', color: 'bg-red-500' };
    const stockLevel = Math.floor(Math.random() * 50) + 5;
    if (stockLevel <= 5) return { level: 'critical', message: `Only ${stockLevel} left!`, color: 'bg-red-600' };
    if (stockLevel <= 15) return { level: 'low', message: `Only ${stockLevel} left`, color: 'bg-orange-500' };
    if (stockLevel <= 30) return { level: 'medium', message: `${stockLevel} in stock`, color: 'bg-yellow-500' };
    return { level: 'high', message: 'In Stock', color: 'bg-green-500' };
  };

  const stockUrgency = getStockUrgency();

  const images: string[] = (product.images && product.images.length > 0 ? product.images : [product.image]).filter((img): img is string => img != null && img !== undefined);

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleAddToCart = (): void => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    toast.success(`${quantity > 1 ? `${quantity}x ` : ''}${product.name} added to cart!`);
  };

  const toggleWishlist = (): void => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      toast.success(`${product.name} removed from wishlist`);
    } else {
      addToWishlist(product);
      toast.success(`${product.name} added to wishlist!`);
    }
  };

  const nextImage = (): void => {
    setCurrentImageIndex((prev) =>
      prev === images.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = (): void => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    );
  };

  const relatedProducts: Product[] = allProducts
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const recentlyViewed: Product[] = typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('recentlyViewed') || '[]').filter((p: Product) => p.id !== product.id).slice(0, 4)
    : [];

  const handleProductClick = (productId: string): void => {
    onOpenChange(false);
    navigate(`/products/${productId}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto bg-white/95 backdrop-blur-xl border-0 shadow-2xl rounded-3xl">
        <DialogHeader className="border-b border-gray-100 pb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-1 bg-gradient-to-b from-primary to-accent rounded-full"></div>
            <div>
              <p className="text-sm font-semibold text-primary/70 uppercase tracking-wide">{product.brand}</p>
              <DialogTitle className="text-2xl md:text-3xl font-bold text-medical-heading mt-1">{product.name}</DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className="grid lg:grid-cols-2 gap-8 mt-6">
          <div className="space-y-6">
            <div className="relative group">
              <div
                className="aspect-square overflow-hidden rounded-3xl shadow-2xl cursor-zoom-in relative"
                onClick={() => setLightboxOpen(true)}
                title="Click to view full image"
              >
                <OptimizedImage
                  src={images[currentImageIndex] || '/placeholder.svg'}
                  alt={product.name}
                  aspectRatio="square"
                  objectFit="cover"
                  priority
                  className="w-full h-full transition-transform duration-700 group-hover:scale-105"
                />
                {/* Zoom hint overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/50 rounded-full p-3">
                    <Eye className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              {images.length > 1 && (
                <>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 h-12 w-12 p-0 rounded-full bg-white/90 hover:bg-white shadow-lg backdrop-blur-sm border-0 hover:scale-110 transition-all duration-200 cursor-pointer"
                    onClick={prevImage}
                  >
                    <ChevronLeft className="h-6 w-6 text-gray-700" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 h-12 w-12 p-0 rounded-full bg-white/90 hover:bg-white shadow-lg backdrop-blur-sm border-0 hover:scale-110 transition-all duration-200 cursor-pointer"
                    onClick={nextImage}
                  >
                    <ChevronRight className="h-6 w-6 text-gray-700" />
                  </Button>
                </>
              )}
              <div className="absolute top-4 left-4 flex flex-col gap-3">
                {product.isNew && (
                  <Badge className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0 px-4 py-2 text-sm font-semibold rounded-full shadow-lg backdrop-blur-sm">
                    NEW ARRIVAL
                  </Badge>
                )}
                {product.discount && product.discount > 0 && (
                  <Badge className="bg-gradient-to-r from-red-500 to-pink-600 text-white border-0 px-4 py-2 text-sm font-semibold rounded-full shadow-lg backdrop-blur-sm">
                    -{product.discount}% DISCOUNT
                  </Badge>
                )}
              </div>
              {images.length > 1 && (
                <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-medium">
                  {currentImageIndex + 1} / {images.length}
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {images.map((image: string, index: number) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-2xl border-2 overflow-hidden transition-all duration-300 hover:scale-105 cursor-pointer ${index === currentImageIndex
                      ? 'border-primary shadow-lg ring-2 ring-primary/20'
                      : 'border-gray-200 hover:border-primary/50'
                      }`}
                  >
                    <OptimizedImage
                      src={image || '/placeholder.svg'}
                      alt={`${product.name} ${index + 1}`}
                      aspectRatio="square"
                      objectFit="cover"
                      className="w-full h-full"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl border border-yellow-100">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${i < Math.floor(product.rating || 0)
                      ? 'text-yellow-400 fill-current'
                      : 'text-gray-300'
                      }`}
                  />
                ))}
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg text-medical-heading">{product.rating || 0}</span>
                <span className="text-sm text-muted-foreground">({product.reviews} reviews)</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                {formatPrice(product.price)}
              </span>
              {product.discount && product.discount > 0 && (
                <span className="text-xl text-muted-foreground line-through font-medium">
                  {formatPrice(product.originalPrice || 0)}
                </span>
              )}
            </div>

            {/* Stock Urgency Indicator */}
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${product.inStock
              ? 'bg-green-100 text-green-700 border border-green-200'
              : 'bg-red-100 text-red-700 border border-red-200'
              }`}>
              <div className={`w-2 h-2 rounded-full ${product.inStock ? 'bg-green-500' : 'bg-red-500'}`}></div>
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </div>

            {/* Sold Count Indicator */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Flame className="h-4 w-4 text-orange-500" />
              <span>{soldCount} sold</span>
            </div>

            {/* Urgency Badge */}
            {product.inStock && stockUrgency.level !== 'high' && (
              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-white ${stockUrgency.color}`}>
                <Clock className="h-3 w-3" />
                {stockUrgency.message}
              </div>
            )}

            {/* Quantity Selector */}
            {product.inStock && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-muted-foreground">Quantity:</span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="h-8 w-8 rounded-full"
                  >
                    -
                  </Button>
                  <span className="w-8 text-center font-semibold">{quantity}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                    className="h-8 w-8 rounded-full"
                  >
                    +
                  </Button>
                </div>
              </div>
            )}

            <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
              <h3 className="font-bold text-lg mb-3 text-medical-heading">Product Description</h3>
              <p className="text-muted-foreground leading-relaxed">{product.description}</p>
            </div>
            {product.features && product.features.length > 0 && (
              <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                <h3 className="font-bold text-lg mb-4 text-medical-heading">Key Features</h3>
                <ul className="space-y-3">
                  {product.features.map((feature: string, index: number) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-muted-foreground leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-2xl border border-green-100">
                <div className="p-2 bg-green-100 rounded-xl">
                  <Truck className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-green-800">Free Delivery</p>
                  <p className="text-sm text-green-600">Fast & Secure</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <Shield className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-blue-800">1 Year Warranty</p>
                  <p className="text-sm text-blue-600">Quality Assured</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <Button
                className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white font-bold py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100"
                size="lg"
                disabled={!product.inStock}
                onClick={handleAddToCart}
              >
                <ShoppingCart className="mr-3 h-5 w-5" />
                Add to Cart
              </Button>

              <Button
                variant="outline"
                className="w-full border-2 border-primary/20 text-primary hover:bg-primary hover:text-white font-semibold py-4 rounded-2xl transition-all duration-300 hover:scale-[1.02] hover:shadow-lg cursor-pointer"
                onClick={toggleWishlist}
              >
                <Heart
                  className={`mr-3 h-5 w-5 transition-colors duration-200 ${isInWishlist(product.id) ? 'text-red-500 fill-current' : ''}`}
                />
                {isInWishlist(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
              </Button>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-8 border-t border-gray-100 pt-8">
            <h3 className="font-bold text-xl mb-4 text-medical-heading">Related Products</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {relatedProducts.map((relatedProduct: Product) => (
                <Card
                  key={relatedProduct.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => handleProductClick(relatedProduct.id)}
                >
                  <CardContent className="p-3">
                    <OptimizedImage
                      src={relatedProduct.image || '/placeholder.svg'}
                      alt={relatedProduct.name}
                      aspectRatio="square"
                      objectFit="cover"
                      className="w-full h-24 object-cover rounded-lg mb-2"
                    />
                    <p className="font-semibold text-sm truncate">{relatedProduct.name}</p>
                    <p className="font-bold text-primary">{formatPrice(relatedProduct.price)}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Recently Viewed Section */}
        {recentlyViewed.length > 0 && (
          <div className="mt-8 border-t border-gray-100 pt-8">
            <div className="flex items-center gap-2 mb-4">
              <Eye className="h-5 w-5 text-primary" />
              <h3 className="font-bold text-xl text-medical-heading">Recently Viewed</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {recentlyViewed.map((viewedProduct: Product) => (
                <Card
                  key={viewedProduct.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => handleProductClick(viewedProduct.id)}
                >
                  <CardContent className="p-3">
                    <OptimizedImage
                      src={viewedProduct.image || '/placeholder.svg'}
                      alt={viewedProduct.name}
                      aspectRatio="square"
                      objectFit="cover"
                      className="w-full h-24 object-cover rounded-lg mb-2"
                    />
                    <p className="font-semibold text-sm truncate">{viewedProduct.name}</p>
                    <p className="font-bold text-primary">{formatPrice(viewedProduct.price)}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 border-t border-gray-100 pt-8">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 bg-gray-100/50 p-1 rounded-2xl h-14">
              <TabsTrigger value="info" className="flex items-center gap-3 rounded-xl font-semibold transition-all duration-200 data-[state=active]:bg-white data-[state=active]:shadow-lg">
                <Info className="w-5 h-5" />
                Product Details
              </TabsTrigger>
              <TabsTrigger value="reviews" className="flex items-center gap-3 rounded-xl font-semibold transition-all duration-200 data-[state=active]:bg-white data-[state=active]:shadow-lg">
                <MessageSquare className="w-5 h-5" />
                Customer Reviews
              </TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="mt-8">
              <div className="space-y-8">
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-3xl border border-blue-100">
                  <h4 className="font-bold text-xl mb-4 text-medical-heading flex items-center gap-2">
                    <Info className="w-5 h-5 text-blue-600" />
                    Detailed Description
                  </h4>
                  <p className="text-muted-foreground leading-relaxed text-base">
                    {product.description || 'High-quality medical equipment designed for professional use. Built to meet industry standards and provide reliable performance in healthcare environments.'}
                  </p>
                </div>

                {product.features && product.features.length > 0 && (
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-3xl border border-green-100">
                    <h4 className="font-bold text-xl mb-4 text-medical-heading flex items-center gap-2">
                      <Star className="w-5 h-5 text-green-600" />
                      Advanced Features
                    </h4>
                    <ul className="grid md:grid-cols-2 gap-3">
                      {product.features.map((feature: string, index: number) => (
                        <li key={index} className="flex items-start gap-3 p-3 bg-white/50 rounded-xl">
                          <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                          <span className="text-muted-foreground leading-relaxed">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-3xl border border-purple-100">
                  <h4 className="font-bold text-xl mb-4 text-medical-heading flex items-center gap-2">
                    <Shield className="w-5 h-5 text-purple-600" />
                    Technical Specifications
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex justify-between items-center p-4 bg-white/50 rounded-xl">
                      <span className="font-medium text-muted-foreground">Product ID:</span>
                      <span className="font-semibold text-medical-heading">#{product.id}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/50 rounded-xl">
                      <span className="font-medium text-muted-foreground">Brand:</span>
                      <span className="font-semibold text-medical-heading">{product.brand || 'Premium'}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/50 rounded-xl">
                      <span className="font-medium text-muted-foreground">Category:</span>
                      <span className="font-semibold text-medical-heading">{product.category}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/50 rounded-xl">
                      <span className="font-medium text-muted-foreground">Availability:</span>
                      <span className={`font-semibold ${product.inStock ? 'text-green-600' : 'text-red-600'}`}>
                        {product.inStock ? ' In Stock' : ' Out of Stock'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/50 rounded-xl">
                      <span className="font-medium text-muted-foreground">Sold:</span>
                      <span className="font-semibold text-medical-heading">{soldCount} units</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/50 rounded-xl">
                      <span className="font-medium text-muted-foreground">Rating:</span>
                      <span className="font-semibold text-medical-heading">{product.rating || 0} / 5</span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-8">
              <div className="bg-gradient-to-r from-orange-50 to-yellow-50 p-6 rounded-3xl border border-orange-100">
                {showWriteReview ? (
                  <WriteReview
                    productId={product.id.toString()}
                    productName={product.name}
                    onReviewSubmitted={() => {
                      setShowWriteReview(false);

                    }}
                    onClose={() => setShowWriteReview(false)}
                  />
                ) : (
                  <ProductReviews
                    productId={product.id.toString()}
                    showWriteReview={true}
                    onWriteReviewClick={() => setShowWriteReview(true)}
                  />
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Close button */}
          <button
            className="absolute top-4 right-4 z-10 h-11 w-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors duration-200"
            onClick={() => setLightboxOpen(false)}
          >
            <X className="h-6 w-6" />
          </button>

          {/* Counter */}
          {images.length > 1 && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/60 text-white px-4 py-1.5 rounded-full text-sm font-medium">
              {currentImageIndex + 1} / {images.length}
            </div>
          )}

          {/* Image */}
          <div
            className="relative max-w-[90vw] max-h-[90vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[currentImageIndex] || '/placeholder.svg'}
              alt={`${product.name} - image ${currentImageIndex + 1}`}
              className="max-w-[90vw] max-h-[90vh] object-contain rounded-2xl select-none"
              draggable={false}
            />
          </div>

          {/* Prev/Next arrows */}
          {images.length > 1 && (
            <>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors duration-200"
                onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => prev === 0 ? images.length - 1 : prev - 1); }}
              >
                <ChevronLeft className="h-7 w-7" />
              </button>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors duration-200"
                onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(prev => prev === images.length - 1 ? 0 : prev + 1); }}
              >
                <ChevronRight className="h-7 w-7" />
              </button>
            </>
          )}

          {/* Thumbnail strip */}
          {images.length > 1 && (
            <div
              className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 px-4"
              onClick={(e) => e.stopPropagation()}
            >
              {images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all duration-200 flex-shrink-0 ${idx === currentImageIndex ? 'border-white scale-110' : 'border-white/30 hover:border-white/60'}`}
                >
                  <img src={img || '/placeholder.svg'} alt={`thumb ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
};

export default ProductDetails;
