import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Star,
  ShoppingCart,
  Heart,
  Eye,
  Truck,
  Shield
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Product } from '@/services/productService';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/context/ProductsContext';
import OptimizedImage from '@/components/ui/OptimizedImage';
import ProductDetails from './ProductDetails';

const FeaturedProducts = () => {
  const navigate = useNavigate();
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useCart();
  const { featuredProducts, loading, error, products: allProducts } = useProducts();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  // Get latest product data from global context when selected product changes
  const getLatestProduct = (product: Product | null): Product | null => {
    if (!product) return null;
    // First check in featuredProducts, then in allProducts
    const updated = featuredProducts.find(p => p.id === product.id) || allProducts.find(p => p.id === product.id);
    return updated || product;
  };

  // Update selected product when products change (e.g., after admin updates)
  useEffect(() => {
    if (showDetails && selectedProduct) {
      const latestProduct = getLatestProduct(selectedProduct);
      if (latestProduct && latestProduct.id === selectedProduct.id) {
        // Only update if product data actually changed
        if (JSON.stringify(latestProduct) !== JSON.stringify(selectedProduct)) {
          setSelectedProduct(latestProduct);
        }
      }
    }
  }, [featuredProducts, allProducts, showDetails]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product);
  };

  const toggleWishlist = (product: Product) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleViewAllProducts = () => {
    navigate('/products');
  };

  const handleViewDetails = (product: Product) => {
    // Get the latest product data from global context
    const latestProduct = getLatestProduct(product);
    setSelectedProduct(latestProduct);
    setShowDetails(true);
  };

  return (
    <section className="py-20 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-accent/10 rounded-full"></div>
      </div>

      <div className="container mx-auto px-4 relative">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Star className="h-4 w-4 fill-current" />
            Featured Collection
          </div>
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-medical-heading via-primary to-accent bg-clip-text text-transparent mb-6">
            Premium Medical Equipment
          </h2>
          <p className="text-xl text-medical-body max-w-3xl mx-auto leading-relaxed">
            Discover our most popular and trusted medical equipment, chosen by healthcare
            professionals across Kenya for their reliability and quality.
          </p>
        </div>

        {loading && (
          <div className="text-center text-medical-body py-8">
            <div className="inline-flex items-center gap-3">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              Loading featured products...
            </div>
          </div>
        )}
        {error && (
          <div className="text-center text-red-500 py-8 bg-red-50/50 rounded-2xl border border-red-100">
            <div className="max-w-md mx-auto">
              <div className="text-6xl mb-4">️</div>
              Could not load featured products from the database.
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3 md:gap-4">
          {featuredProducts.length > 0 && featuredProducts.map((product, index) => (
            <Card
              key={product.id}
              className="group relative hover:shadow-lg transition-all duration-300 border-0 bg-white overflow-hidden rounded-xl sm:rounded-2xl hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4 cursor-pointer"
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => handleViewDetails(product)}
            >
              <div className="relative">
                <div className="aspect-square overflow-hidden rounded-t-xl sm:rounded-t-2xl">
                  <OptimizedImage
                    src={product.image || '/placeholder.svg'}
                    alt={product.name}
                    aspectRatio="square"
                    objectFit="cover"
                    className="w-full h-full group-hover:scale-110 transition-transform duration-700 ease-out"
                  />
                </div>
                <div className="absolute top-2 left-2 sm:top-4 sm:left-4 flex flex-col gap-1 sm:gap-2">
                  {product.isNew && (
                    <Badge className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0 shadow-lg backdrop-blur-sm text-xs sm:text-sm px-1.5 sm:px-2 py-0.5 sm:py-1">
                      NEW
                    </Badge>
                  )}
                  {product.discount && product.discount > 0 && (
                    <Badge className="bg-gradient-to-r from-red-500 to-pink-600 text-white border-0 shadow-lg backdrop-blur-sm text-xs sm:text-sm px-1.5 sm:px-2 py-0.5 sm:py-1">
                      -{product.discount}% OFF
                    </Badge>
                  )}
                </div>
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 flex flex-col gap-1 sm:gap-2 sm:opacity-0 sm:group-hover:opacity-90 transition-all duration-300 sm:translate-y-2 sm:group-hover:translate-y-0">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 w-8 sm:h-10 sm:w-10 p-0 rounded-full bg-white/90 hover:bg-white shadow-lg backdrop-blur-sm border-0 hover:scale-110 transition-all duration-200"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                  >
                    <Heart
                      className={`h-3 w-3 sm:h-4 sm:w-4 transition-colors duration-200 ${isInWishlist(product.id) ? 'text-red-500 fill-current' : 'text-gray-600 hover:text-red-500'
                        }`}
                    />
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 w-8 sm:h-10 sm:w-10 p-0 rounded-full bg-white/90 hover:bg-white shadow-lg backdrop-blur-sm border-0 hover:scale-110 transition-all duration-200"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewDetails(product);
                    }}
                  >
                    <Eye className="h-3 w-3 sm:h-4 sm:w-4 text-gray-600 hover:text-primary transition-colors duration-200" />
                  </Button>
                </div>
                {!product.inStock && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                    <Badge variant="destructive" className="bg-red-500/90 text-white border-0 px-4 py-2 text-sm font-medium rounded-full shadow-lg">
                      Out of Stock
                    </Badge>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-80 transition-opacity duration-300 rounded-2xl"></div>
              </div>

              <CardContent className="p-2 sm:p-3 space-y-1.5">
                <div className="space-y-1.5 sm:space-y-2">
                  <div>
                    {product.brand && (
                      <p className="text-xs font-medium text-primary/70 uppercase tracking-wide">{product.brand}</p>
                    )}
                    <h3 className="font-bold text-medical-heading group-hover:text-primary transition-colors duration-300 text-xs sm:text-sm leading-tight line-clamp-2">
                      {product.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 sm:h-4 sm:w-4 transition-colors duration-200 ${i < Math.floor(product.rating || 0)
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                            }`}
                        />
                      ))}
                    </div>
                    {product.rating && product.rating > 0 && (
                      <span className="text-xs sm:text-sm text-muted-foreground font-medium">
                        {product.rating} ({product.reviews || 0} reviews)
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      {formatPrice(product.price)}
                    </span>
                    {product.discount && product.discount > 0 && (
                      <span className="text-xs sm:text-sm text-muted-foreground line-through font-medium">
                        {formatPrice(product.originalPrice || 0)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="h-3 w-3 text-green-600" />
                  </div>
                </div>
                <Button
                  className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white font-semibold py-2 sm:py-3 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.01] sm:hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-sm sm:text-base"
                  disabled={!product.inStock}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddToCart(product);
                  }}
                >
                  <ShoppingCart className="mr-1 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="hidden xs:inline">Add to Cart</span>
                  <span className="xs:hidden">Add</span>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-10">
          <Button
            size="lg"
            variant="outline"
            className="border-2 border-primary text-primary hover:bg-primary hover:text-white font-semibold px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 bg-white"
            onClick={handleViewAllProducts}
          >
            <span className="mr-2">View All Products</span>
            <Eye className="h-5 w-5" />
          </Button>
        </div>

        {(!loading && !error && featuredProducts.length === 0) && (
          <div className="text-center text-medical-body py-12 bg-white rounded-2xl border border-dashed border-gray-200">
            <div className="text-6xl mb-4"></div>
            <p className="text-lg">No featured products found in the database.</p>
          </div>
        )}
      </div>

      <ProductDetails
        product={getLatestProduct(selectedProduct)}
        open={showDetails}
        onOpenChange={setShowDetails}
      />
    </section>
  );
};

export default FeaturedProducts;
