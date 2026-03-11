import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBottomNav from '@/components/MobileBottomNav';
import WhatsAppChat from '@/components/WhatsAppChat';
import SearchFilter from '@/components/SearchFilter';
import ProductList from '@/components/ProductList';
import SEOHead from '@/components/SEOHead';
import { useProducts } from '@/context/ProductsContext';

const Products = () => {
  const [searchParams] = useSearchParams();
  const urlSearchQuery = searchParams.get('search') || '';

  const {
    filteredProducts,
    loading,
    setSearchQuery,
    clearFilters,
    categories,
    priceRanges
  } = useProducts();

  // Update page title based on search
  useEffect(() => {
    if (urlSearchQuery) {
      document.title = `Search: "${urlSearchQuery}" - Medhelm Supplies`;
      setSearchQuery(urlSearchQuery);
    }
  }, [urlSearchQuery, setSearchQuery]);

  return (
    <div className="min-h-screen">
      <SEOHead
        title={urlSearchQuery ? `Search: "${urlSearchQuery}" - Medhelm Supplies` : "Products - Medhelm Supplies"}
        description={urlSearchQuery
          ? `Search results for "${urlSearchQuery}" in our medical supplies and equipment catalog.`
          : "Shop medical supplies and equipment at Medhelm Supplies. Quality medical equipment in Kenya."}
        keywords={urlSearchQuery
          ? `${urlSearchQuery}, medical supplies Kenya, healthcare equipment, ${categories.slice(0, 3).join(', ')}`
          : "medical products, equipment, Kenya, healthcare supplies"}
      />
      <Header />

      <main className="pt-8">
        <div className="bg-gradient-to-br from-slate-50 via-white to-blue-50/30 py-8 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 left-10 w-20 h-20 bg-primary rounded-full blur-2xl"></div>
            <div className="absolute bottom-10 right-10 w-24 h-24 bg-accent rounded-full blur-2xl"></div>
          </div>

          <div className="container mx-auto px-4 relative">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                Medical Equipment Store
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-medical-heading via-primary to-accent bg-clip-text text-transparent mb-6">
                {urlSearchQuery ? `Search Results: "${urlSearchQuery}"` : 'Premium Products'}
              </h1>
              <p className="text-xl text-medical-body max-w-3xl mx-auto leading-relaxed">
                {urlSearchQuery
                  ? `Showing ${filteredProducts.length} results for "${urlSearchQuery}" in our medical supplies and equipment catalog.`
                  : 'Discover our comprehensive collection of high-quality medical supplies and equipment, trusted by healthcare professionals across Kenya for exceptional performance and reliability.'}
              </p>
            </div>
          </div>
        </div>

        {/* SearchFilter uses context directly */}
        <SearchFilter />

        <section className="py-8">
          <div className="container mx-auto px-4">
            <ProductList />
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

export default Products;
