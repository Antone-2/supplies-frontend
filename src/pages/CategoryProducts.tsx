import { useMemo, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBottomNav from '@/components/MobileBottomNav';
import WhatsAppChat from '@/components/WhatsAppChat';
import SearchFilter from '@/components/SearchFilter';
import ProductList from '@/components/ProductList';
import SEOHead from '@/components/SEOHead';
import { useProducts } from '@/context/ProductsContext';
import { Product } from '@/services/productService';

const CategoryProducts = () => {
  const navigate = useNavigate();
  const { category } = useParams<{ category: string }>();
  const decodedCategory = category ? decodeURIComponent(category) : '';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [selectedAvailability, setSelectedAvailability] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedRating, setSelectedRating] = useState('');
  const { products: globalProducts, loading } = useProducts();

  // Get category info from products - use case-insensitive comparison
  const categoryData = useMemo(() => {
    const categoryFromProducts = globalProducts.find(p => {
      const productCategory = typeof p.category === 'object' && p.category
        ? (p.category as any).name
        : p.category;
      return productCategory?.toLowerCase() === decodedCategory.toLowerCase();
    });
    return categoryFromProducts ? {
      name: typeof categoryFromProducts.category === 'object' && categoryFromProducts.category
        ? (categoryFromProducts.category as any).name
        : categoryFromProducts.category,
      description: `Products in ${decodedCategory} category`,
      count: globalProducts.filter(p => {
        const productCategory = typeof p.category === 'object' && p.category
          ? (p.category as any).name
          : p.category;
        return productCategory?.toLowerCase() === decodedCategory.toLowerCase();
      }).length
    } : null;
  }, [globalProducts, decodedCategory]);

  // Extract unique brands from category products
  const brands = useMemo(() => {
    const categoryProducts = globalProducts.filter(p => {
      const productCategory = typeof p.category === 'object' && p.category
        ? (p.category as any).name
        : p.category;
      return productCategory?.toLowerCase() === decodedCategory.toLowerCase();
    });
    return [...new Set(categoryProducts.map(p => p.brand).filter(Boolean))] as string[];
  }, [globalProducts, decodedCategory]);

  // Custom filter function for category products
  const filterProducts = useCallback((product: Product): boolean => {
    // First filter by category - use case-insensitive comparison
    const productCategory = typeof product.category === 'object' && product.category
      ? (product.category as any).name
      : product.category;
    if (productCategory?.toLowerCase() !== decodedCategory.toLowerCase()) return false;

    // Search query filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        (product.brand && product.brand.toLowerCase().includes(query));
      if (!matchesSearch) return false;
    }

    // Price range filter
    if (selectedPriceRange && selectedPriceRange !== 'all') {
      const [min, max] = selectedPriceRange.split('-').map(v => parseInt(v));
      if (min && product.price < min) return false;
      if (max && product.price > max) return false;
    }

    // Availability filter
    if (selectedAvailability && selectedAvailability !== 'all') {
      if (selectedAvailability === 'in-stock' && !product.inStock) return false;
      if (selectedAvailability === 'out-of-stock' && product.inStock) return false;
    }

    // Brand filter
    if (selectedBrand && selectedBrand !== 'all') {
      if (product.brand !== selectedBrand) return false;
    }

    // Rating filter
    if (selectedRating && selectedRating !== 'all') {
      const minRating = parseInt(selectedRating);
      if ((product.rating || 0) < minRating) return false;
    }

    return true;
  }, [decodedCategory, searchQuery, selectedPriceRange, selectedAvailability, selectedBrand, selectedRating]);

  const clearAllFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedPriceRange('');
    setSelectedAvailability('');
    setSelectedBrand('');
    setSelectedRating('');
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h1 className="text-2xl font-bold text-medical-heading mb-4">Loading Products...</h1>
        </div>
      </div>
    );
  }

  if (!categoryData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-medical-heading mb-4">Category Not Found</h1>
          <p className="text-medical-body">The requested category does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <SEOHead
        title={`${categoryData.name} - Medhelm Supplies`}
        description={`Shop ${categoryData.name.toLowerCase()} at Medhelm Supplies. ${categoryData.description}. Quality medical equipment in Kenya.`}
        keywords={`${categoryData.name.toLowerCase()}, medical supplies Kenya, healthcare equipment`}
      />
      <Header />

      <main className="pt-8">
        <div className="bg-muted/30 py-8">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl md:text-4xl font-bold text-medical-heading mb-4 text-center">
              {categoryData.name}
            </h1>
            <p className="text-lg text-medical-body max-w-2xl mx-auto text-center">
              {categoryData.description}
            </p>
            <div className="text-center mt-4">
              <span className="text-sm text-muted-foreground">
                {categoryData.count} products available
              </span>
            </div>
          </div>
        </div>

        {/* SearchFilter uses context directly */}
        <SearchFilter />

        <section className="py-8">
          <div className="container mx-auto px-4">
            <ProductList customFilter={filterProducts} />
          </div>
        </section>
      </main>

      <Footer />
      <MobileBottomNav />
      <WhatsAppChat />
      <div className="lg:hidden h-20"></div>
    </div>
  );
};

export default CategoryProducts;
