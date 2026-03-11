import Header from '../components/Header';
import Hero from '../components/Hero';
import SearchFilter from '../components/SearchFilter';
import FeaturedProducts from '../components/FeaturedProducts';
import ProductList from '../components/ProductList';
import Reviews from '../components/Reviews';
import Footer from '../components/Footer';
import MobileBottomNav from '../components/MobileBottomNav';
import WhatsAppChat from '../components/WhatsAppChat';
import SEOHead from '../components/SEOHead';
import { useState } from 'react';
import { useProducts } from '../context/ProductsContext';
import { Button } from '../components/ui/button';
import { X } from 'lucide-react';

const Index = () => {
  const [loading] = useState(false);
  const { selectedCategory, selectedPriceRange, selectedAvailability, selectedBrand, selectedRating, searchQuery, clearFilters } = useProducts();

  // Check if any filters are active
  const hasFilters = selectedCategory || selectedPriceRange || selectedAvailability || selectedBrand || selectedRating || searchQuery;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mt-4 text-medical-body">Loading Medhelm Supplies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <SEOHead
        title="Medhelm - Medical Supplies Kenya"
        description="Quality medical supplies in Kenya. Fast delivery."
        keywords="medical supplies, equipment, Kenya, PPE"
      />
      <Header />
      <Hero />
      <SearchFilter />

      {/* Show filtered products section when filters are active */}
      {hasFilters ? (
        <section className="py-8">
          <div className="container mx-auto px-4">
            {/* Filter Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {searchQuery ? `Search Results for "${searchQuery}"` : 'Filtered Products'}
                </h2>
                <p className="text-gray-600 mt-1">
                  {selectedCategory && `Category: ${selectedCategory}`}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={clearFilters}
                className="gap-2"
              >
                <X className="h-4 w-4" />
                Clear Filters
              </Button>
            </div>
            <ProductList />
          </div>
        </section>
      ) : (
        <section id="products" className="py-12">
          <FeaturedProducts />
        </section>
      )}

      <section id="reviews" className="py-12">
        <Reviews />
      </section>
      <Footer />
      <MobileBottomNav />
      <WhatsAppChat />
      <div className="lg:hidden h-18 safe-area-pb"></div>
    </div>
  );
};

export default Index;
