import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Search, X, Loader2, Package, User, Eye, ShoppingBag, Clock, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

const GlobalSearch = () => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('products');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    setResults([]);

    // Save to recent searches
    const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
      const res = await fetch(`${apiUrl}/search/${tab}?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();

      if (res.ok) {
        setResults(data.results || []);
        if (data.results?.length === 0) {
          toast({
            title: 'No Results',
            description: `No ${tab} found matching "${searchQuery}"`,
            duration: 3000,
          });
        }
      } else {
        toast({
          title: 'Error',
          description: data.message || 'Search failed',
          variant: 'destructive',
          duration: 4000
        });
      }
    } catch (err: any) {
      console.error('Search error:', err);
      toast({
        title: 'Connection Error',
        description: 'Unable to connect to server. Please try again.',
        variant: 'destructive',
        duration: 4000
      });
    } finally {
      setLoading(false);
    }
  }, [tab, recentSearches, toast]);

  const handleClearRecent = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  const handleRecentClick = (search: string) => {
    setQuery(search);
    handleSearch(search);
  };

  const handleQuickSearch = (searchTab: string, searchQuery: string) => {
    setTab(searchTab);
    setQuery(searchQuery);
    handleSearch(searchQuery);
  };

  const renderProductResult = (item: any) => (
    <Card key={item._id || item.id} className="hover:shadow-md transition-all cursor-pointer border-0 bg-white" onClick={() => navigate(`/product/${item._id || item.id}`)}>
      <CardContent className="p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
        <div className="h-14 w-14 sm:h-16 sm:w-16 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
          {item.image ? (
            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
          ) : (
            <Package className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm sm:text-base truncate">{item.name}</h4>
          <p className="text-xs sm:text-sm text-muted-foreground truncate hidden sm:block">{item.description}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="font-semibold text-primary text-sm">KES {(item.price || 0).toLocaleString()}</span>
            {item.countInStock > 0 ? (
              <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50 text-xs">In Stock</Badge>
            ) : (
              <Badge variant="secondary" className="text-xs">Out of Stock</Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderOrderResult = (item: any) => (
    <Card key={item._id || item.id} className="hover:shadow-md transition-all cursor-pointer border-0 bg-white">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ShoppingBag className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            <span className="font-medium text-sm truncate">{item.orderNumber || item._id?.substring(0, 8)}</span>
          </div>
          <Badge variant={item.status === 'delivered' ? 'default' : item.status === 'cancelled' ? 'destructive' : 'secondary'} className="text-xs flex-shrink-0">
            {item.status || 'Pending'}
          </Badge>
        </div>
        <div className="flex items-center justify-between mt-2 gap-2">
          <p className="text-xs sm:text-sm text-muted-foreground truncate">{item.customer?.name || 'Customer'}</p>
          <span className="font-semibold text-sm whitespace-nowrap">KES {(item.total || 0).toLocaleString()}</span>
        </div>
      </CardContent>
    </Card>
  );

  const renderUserResult = (item: any) => (
    <Card key={item._id || item.id} className="hover:shadow-md transition-all cursor-pointer border-0 bg-white">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 sm:h-12 sm:w-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium flex-shrink-0">
            {item.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-sm truncate">{item.name}</span>
              {item.role === 'admin' && <Badge variant="secondary" className="text-xs">Admin</Badge>}
              {item.role === 'super_admin' && <Badge variant="default" className="text-xs">Super</Badge>}
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground truncate">{item.email}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderResult = (item: any) => {
    switch (tab) {
      case 'products': return renderProductResult(item);
      case 'orders': return renderOrderResult(item);
      case 'users': return renderUserResult(item);
      default: return (
        <Card key={item._id || item.id} className="border-0 bg-white">
          <CardContent className="p-3 sm:p-4">
            <pre className="text-xs whitespace-pre-wrap overflow-x-auto">{JSON.stringify(item, null, 2)}</pre>
          </CardContent>
        </Card>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-2">
            <Search className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
            Global Search
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground px-4">Search across products, orders, and users</p>
        </div>

        {/* Search Form */}
        <Card className="mb-5 sm:mb-6 shadow-lg border-0 bg-white">
          <CardContent className="p-4 sm:p-6">
            <Tabs value={tab} onValueChange={setTab} className="mb-4">
              <TabsList className="grid w-full grid-cols-3 h-auto p-1">
                <TabsTrigger value="products" className="py-2 sm:py-3 gap-1 sm:gap-2 text-xs sm:text-sm">
                  <Package className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden xs:inline">Products</span>
                  <span className="xs:hidden">Prods</span>
                </TabsTrigger>
                <TabsTrigger value="orders" className="py-2 sm:py-3 gap-1 sm:gap-2 text-xs sm:text-sm">
                  <ShoppingBag className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden xs:inline">Orders</span>
                  <span className="xs:hidden">Ords</span>
                </TabsTrigger>
                <TabsTrigger value="users" className="py-2 sm:py-3 gap-1 sm:gap-2 text-xs sm:text-sm">
                  <User className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden xs:inline">Users</span>
                  <span className="xs:hidden">Users</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${tab}...`}
                  className="pl-10 h-10 sm:h-12 text-sm sm:text-lg border-gray-200 focus:border-primary"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full"
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                )}
              </div>
              <Button type="submit" disabled={loading} className="h-10 sm:h-12 px-6 sm:px-8 text-sm sm:text-base font-medium">
                {loading ? (
                  <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 animate-spin" />
                ) : (
                  <>
                    <span className="hidden sm:inline">Search</span>
                    <Search className="h-4 w-4 sm:hidden" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent Searches */}
        {!loading && results.length === 0 && recentSearches.length > 0 && (
          <Card className="mb-5 sm:mb-6 border-0 bg-white shadow-sm">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium flex items-center gap-2 text-sm sm:text-base">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  Recent Searches
                </h3>
                <Button variant="ghost" size="sm" onClick={handleClearRecent} className="text-xs sm:text-sm h-8">Clear</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((search, idx) => (
                  <Badge
                    key={idx}
                    variant="outline"
                    className="cursor-pointer hover:bg-gray-100 px-3 py-1.5 sm:py-2 text-xs sm:text-sm transition-colors"
                    onClick={() => handleRecentClick(search)}
                  >
                    {search}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        <div role="region" aria-live="polite">
          {loading && (
            <div className="text-center py-12 sm:py-16">
              <Loader2 className="h-10 w-10 sm:h-12 sm:w-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground text-sm sm:text-base">Searching...</p>
            </div>
          )}

          {!loading && query && results.length === 0 && (
            <Card className="text-center py-10 sm:py-12 border-0 bg-white shadow-sm">
              <CardContent>
                <Search className="h-12 w-12 sm:h-16 sm:w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-base sm:text-lg font-semibold text-muted-foreground mb-2">No Results Found</h3>
                <p className="text-sm sm:text-base text-muted-foreground px-4">No {tab} matching "{query}" were found.</p>
              </CardContent>
            </Card>
          )}

          {!loading && !query && recentSearches.length === 0 && (
            <Card className="text-center py-10 sm:py-12 border-0 bg-white shadow-sm">
              <CardContent>
                <Search className="h-12 w-12 sm:h-16 sm:w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-base sm:text-lg font-semibold text-muted-foreground mb-2">Start Searching</h3>
                <p className="text-sm sm:text-base text-muted-foreground px-4">Enter a search term to find products, orders, or users.</p>
              </CardContent>
            </Card>
          )}

          {results.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm sm:text-base text-muted-foreground px-1">
                  Found <span className="font-medium text-foreground">{results.length}</span> result{results.length !== 1 ? 's' : ''} for <span className="font-medium text-primary">"{query}"</span>
                </p>
              </div>
              <div className="grid gap-3 sm:gap-4">
                {results.map((item, idx) => (
                  <div key={item._id || item.id || idx}>{renderResult(item)}</div>
                ))}
              </div>

              {/* View All Link */}
              <div className="text-center pt-4">
                <Button variant="ghost" className="text-primary hover:text-primary gap-1" onClick={() => navigate(tab === 'products' ? '/products' : tab === 'orders' ? '/admin/orders' : '/admin/users')}>
                  View All {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        {!loading && !query && results.length === 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <Card className="border-0 bg-white shadow-sm cursor-pointer hover:shadow-md transition-all" onClick={() => handleQuickSearch('products', 'gloves')}>
              <CardContent className="p-3 sm:p-4 text-center">
                <Package className="h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-2 text-primary" />
                <p className="text-xs sm:text-sm text-muted-foreground">Products</p>
              </CardContent>
            </Card>
            <Card className="border-0 bg-white shadow-sm cursor-pointer hover:shadow-md transition-all" onClick={() => handleQuickSearch('orders', 'order')}>
              <CardContent className="p-3 sm:p-4 text-center">
                <ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-2 text-orange-500" />
                <p className="text-xs sm:text-sm text-muted-foreground">Orders</p>
              </CardContent>
            </Card>
            <Card className="border-0 bg-white shadow-sm cursor-pointer hover:shadow-md transition-all" onClick={() => handleQuickSearch('users', 'user')}>
              <CardContent className="p-3 sm:p-4 text-center">
                <User className="h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-2 text-purple-500" />
                <p className="text-xs sm:text-sm text-muted-foreground">Users</p>
              </CardContent>
            </Card>
            <Card className="border-0 bg-white shadow-sm cursor-pointer hover:shadow-md transition-all" onClick={() => { setTab('products'); setQuery(''); }}>
              <CardContent className="p-3 sm:p-4 text-center">
                <Search className="h-5 w-5 sm:h-6 sm:w-6 mx-auto mb-2 text-gray-500" />
                <p className="text-xs sm:text-sm text-muted-foreground">Browse All</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobalSearch;
