import { useMemo, useState, useEffect } from 'react';
import { Star, ShoppingCart, Heart, Eye, Truck, Shield } from 'lucide-react';
import { Product } from '@/services/productService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/context/CartContext';
import { useProducts } from '@/context/ProductsContext';
import { toast } from 'sonner';
import ProductDetails from './ProductDetails';
import OptimizedImage from '@/components/ui/OptimizedImage';

interface ProductListProps {
  searchQuery?: string;
  selectedCategory?: string;
  selectedPriceRange?: string;
  products?: Product[];
  customFilter?: (product: Product) => boolean;
}

const ProductList = ({
  searchQuery = '',
  selectedCategory = '',
  selectedPriceRange = '',
  products: _providedProducts,
  customFilter
}: ProductListProps) => {
  const { products: globalProducts, loading: contextLoading, selectedCategory: contextCategory, selectedPriceRange: contextPriceRange, searchQuery: contextSearch } = useProducts();

  // Use props if provided, otherwise use context values
  const effectiveSearchQuery = searchQuery || contextSearch || '';
  const effectiveCategory = selectedCategory || contextCategory || '';
  const effectivePriceRange = selectedPriceRange || contextPriceRange || '';

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  // Get latest product data from global context when selected product changes
  const getLatestProduct = (product: Product | null): Product | null => {
    if (!product) return null;
    const updated = globalProducts.find(p => p.id === product.id);
    return updated || product;
  };

  // Update selected product when global products change (e.g., after admin updates)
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
  }, [globalProducts, showDetails]);


  const filteredProducts = useMemo(() => {
    let products = _providedProducts || globalProducts || [];

    console.log('ProductList filtering - total products:', products.length);
    console.log('ProductList filtering - effectiveCategory:', effectiveCategory);
    console.log('ProductList filtering - sample product categories:', products.slice(0, 3).map(p => ({ name: p.name, category: p.category })));

    // Apply custom filter if provided
    if (customFilter) {
      products = products.filter(customFilter);
    } else {
      // Default filtering logic
      if (effectiveSearchQuery) {
        products = products.filter(product =>
          product.name.toLowerCase().includes(effectiveSearchQuery.toLowerCase()) ||
          product.description.toLowerCase().includes(effectiveSearchQuery.toLowerCase()) ||
          (product.brand && product.brand.toLowerCase().includes(effectiveSearchQuery.toLowerCase()))
        );
      }

      if (effectiveCategory && effectiveCategory !== 'all') {
        console.log('ProductList - filtering by category:', effectiveCategory);
        const beforeFilter = products.length;
        products = products.filter(product => {
          const match = product.category?.toLowerCase() === effectiveCategory.toLowerCase();
          if (!match) {
            console.log(`Product ${product.name} - category: "${product.category}" !== "${effectiveCategory}"`);
          }
          return match;
        });
        console.log('ProductList - filtered from', beforeFilter, 'to', products.length, 'products');
      }

      if (effectivePriceRange && effectivePriceRange !== 'all') {
        const [min, max] = effectivePriceRange.split('-').map(Number);
        products = products.filter(product => {
          const price = product.price;
          if (min && price < min) return false;
          if (max && price > max) return false;
          return true;
        });
      }
    }

    console.log('ProductList - final filtered products:', products.length);
    return products;
  }, [_providedProducts, globalProducts, effectiveSearchQuery, effectiveCategory, effectivePriceRange, customFilter]);

  const productsToUse = filteredProducts;

  const {
    addToCart,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    isInCart,
    getCartItemQuantity
  } = useCart();



  const formatCurrency = (price: number) =>
    new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', minimumFractionDigits: 0 }).format(price);

  const handleAddToCart = (product: Product) => {
    if (!product.inStock) {
      toast.error('Out of Stock', { description: `${product.name} is currently out of stock` });
      return;
    }
    if (isInCart(product.id)) {
      const currentQuantity = getCartItemQuantity(product.id);
      toast.info('Already in Cart', {
        description: `${product.name} is already in cart (${currentQuantity})`,
        action: { label: 'View Cart', onClick: () => window.location.href = '/cart' }
      });
      return;
    }
    addToCart(product);
  };

  const toggleWishlist = (product: Product) => {
    isInWishlist(product.id) ? removeFromWishlist(product.id) : addToWishlist(product);
  };

  const handleViewDetails = (product: Product) => {
    // Get the latest product data from global context
    const latestProduct = getLatestProduct(product);
    setSelectedProduct(latestProduct);
    setShowDetails(true);
  };


  if (contextLoading && !_providedProducts) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-gradient-to-r from-gray-200 to-gray-100 rounded-xl w-64 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
          {[...Array(15)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-square bg-gradient-to-br from-gray-200 to-gray-100 rounded-3xl mb-4 shadow-sm"></div>
              <div className="space-y-3 px-2">
                <div className="h-3 bg-gray-200 rounded-full w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded-full w-full"></div>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, j) => (
                    <div key={j} className="h-3 w-3 bg-gray-200 rounded-full"></div>
                  ))}
                </div>
                <div className="h-5 bg-gray-200 rounded-full w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }


  if (productsToUse.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-muted-foreground text-lg">No products found matching your criteria.</div>
        <p className="text-sm text-muted-foreground mt-2">Try adjusting your search terms or filters.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="h-8 w-1 bg-gradient-to-b from-primary to-accent rounded-full"></div>
          <h3 className="text-xl font-bold text-medical-heading">{productsToUse.length} Premium Products Found</h3>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3 md:gap-4">
        {productsToUse.map((product, index) => (
          <Card key={product.id} className="group relative hover:shadow-lg transition-all duration-300 border-0 bg-white overflow-hidden rounded-xl sm:rounded-2xl hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4 cursor-pointer" style={{ animationDelay: `${index * 50}ms` }} onClick={() => handleViewDetails(product)}>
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
              <div className="absolute top-3 left-3 flex flex-col gap-2">
                {product.isNew && (
                  <Badge className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs px-3 py-1.5 rounded-full shadow-lg backdrop-blur-sm border-0 font-semibold">
                    NEW
                  </Badge>
                )}
                {product.discount && product.discount > 0 && (
                  <Badge className="bg-gradient-to-r from-red-500 to-pink-600 text-white text-xs px-3 py-1.5 rounded-full shadow-lg backdrop-blur-sm border-0 font-semibold">
                    -{product.discount}% OFF
                  </Badge>
                )}
              </div>
              <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1 sm:gap-2 sm:opacity-0 sm:group-hover:opacity-90 transition-all duration-300 sm:translate-y-2 sm:group-hover:translate-y-0">
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 w-8 sm:h-10 sm:w-10 p-0 rounded-full bg-white/90 hover:bg-white shadow-lg backdrop-blur-sm border-0 hover:scale-110 transition-all duration-200 cursor-pointer"
                  onClick={(e) => { e.stopPropagation(); toggleWishlist(product); }}
                >
                  <Heart className={`h-3 w-3 sm:h-4 sm:w-4 transition-colors duration-200 ${isInWishlist(product.id) ? 'text-red-500 fill-current' : 'text-gray-600 hover:text-red-500'}`} />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 w-8 sm:h-10 sm:w-10 p-0 rounded-full bg-white/90 hover:bg-white shadow-lg backdrop-blur-sm border-0 hover:scale-110 transition-all duration-200 cursor-pointer"
                  onClick={(e) => { e.stopPropagation(); handleViewDetails(product); }}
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
              <div className="md:hidden absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 rounded-b-3xl">
                <div className="text-white">
                  <div className="font-bold text-lg">
                    {formatCurrency(product.price)}
                  </div>
                  {product.discount && product.discount > 0 && product.originalPrice && (
                    <span className="text-sm text-gray-300 line-through">
                      {formatCurrency(product.originalPrice)}
                    </span>
                  )}
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-primary/15 via-transparent to-transparent opacity-0 group-hover:opacity-80 transition-opacity duration-300 rounded-2xl"></div>
            </div>

            <CardContent className="p-2 sm:p-3">
              <div className="space-y-1.5 sm:space-y-2">
                <div>
                  {product.brand && (
                    <p className="text-xs font-semibold text-primary/70 uppercase tracking-wide mb-0.5">{product.brand}</p>
                  )}
                  <h3 className="font-bold text-medical-heading group-hover:text-primary transition-colors duration-300 text-xs sm:text-sm leading-tight line-clamp-2">
                    {product.name}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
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
                    <span className="text-xs sm:text-sm text-muted-foreground font-medium">{product.rating}</span>
                  )}
                </div>
                <div className="hidden md:flex items-center gap-3">
                  <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    {formatCurrency(product.price)}
                  </span>
                  {product.discount && product.discount > 0 && product.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through font-medium">
                      {formatCurrency(product.originalPrice)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-3 w-3 text-green-600" />
                </div>
                <Button
                  className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white font-semibold py-2 sm:py-2.5 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.01] sm:hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-sm"
                  disabled={!product.inStock}
                  onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }}
                >
                  <ShoppingCart className="mr-1 sm:mr-2 h-4 w-4" />
                  <span className="hidden xs:inline">Add to Cart</span>
                  <span className="xs:hidden">Add</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <ProductDetails
        product={getLatestProduct(selectedProduct)}
        open={showDetails}
        onOpenChange={setShowDetails}
      />
    </div>
  );
};

export default ProductList;
