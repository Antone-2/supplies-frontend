import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, Package, Search, DollarSign, Star, Loader2, AlertCircle, Plus, X } from 'lucide-react';
import { Product } from '@/services/productService';
import { useToast } from '@/hooks/use-toast';

const API_URL = import.meta.env.VITE_API_URL;

// ── helpers ──────────────────────────────────────────────────────────────────

const authHeaders = (extra?: Record<string, string>) => {
  const token = localStorage.getItem('adminAuthToken');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...extra,
  };
};

const parseErrorMessage = async (response: Response): Promise<string> => {
  try {
    const body = await response.json();
    return body.message || body.error || body.msg || `Server error (${response.status})`;
  } catch {
    return `Server error (${response.status})`;
  }
};

// ── component ─────────────────────────────────────────────────────────────────

const ProductsManager = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlFilter = searchParams.get('filter') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [ratingProduct, setRatingProduct] = useState<Product | null>(null);
  const [ratingData, setRatingData] = useState({ rating: 0, reviews: 0 });
  const [ratingErrors, setRatingErrors] = useState<{ rating?: string; reviews?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Add Product Form State
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    category: '',
    subcategory: '',
    brand: '',
    sku: '',
    countInStock: '0',
    discount: '0',
    weight: '',
    isFeatured: false,
    image: '',
    images: [] as string[]
  });
  const [productErrors, setProductErrors] = useState<Record<string, string>>({});

  const { toast } = useToast();

  // ── data fetching ────────────────────────────────────────────────────────────

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const response = await fetch(`${API_URL}/admin/products`, { headers: authHeaders() });
      if (!response.ok) throw new Error(await parseErrorMessage(response));
      const data = await response.json();
      const list: any[] = Array.isArray(data)
        ? data
        : data.products || data.data || [];
      setProducts(list.map((p: any) => ({
        ...p,
        id: p.id || p._id || p.productId,
        inStock: p.inStock !== undefined ? p.inStock : (p.countInStock || 0) > 0,
      })));
    } catch (error: any) {
      toast({ title: 'Error', description: error.message || 'Failed to load products', variant: 'destructive' });
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/admin/categories`, { headers: authHeaders() });
      if (!response.ok) return;
      const data = await response.json();
      const list: any[] = data.data || (Array.isArray(data) ? data : []);
      setCategories(list);
    } catch { /* non-critical */ }
  }, []);

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [fetchCategories, fetchProducts]);

  // ── filtering ────────────────────────────────────────────────────────────────

  const filteredProducts = products.filter(product => {
    if (urlFilter === 'in-stock' && !product.inStock) return false;
    if (urlFilter === 'out-of-stock' && product.inStock) return false;
    if (urlFilter === 'active' && (!product.inStock || !(product.isFeatured || product.featured))) return false;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.brand && product.brand.toLowerCase().includes(searchQuery.toLowerCase()));
    const categoryName = (product.category as any)?.name || product.category;
    const matchesCategory = !selectedCategory || categoryName === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // ── helpers ────────────────────────────────────────────────────────────────────

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(amount);
  const formatInventoryValue = (amount: number) =>
    new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

  const totalInventoryValue = products.reduce((t, p) => t + (p.price || 0) * (p.countInStock || 0), 0);

  const getStatusBadge = (product: Product) => {
    if (!product.inStock) return <Badge variant="destructive">Out of Stock</Badge>;
    if (product.isNew) return <Badge className="bg-green-600 text-white">New</Badge>;
    return <Badge variant="secondary">In Stock</Badge>;
  };

  // ── CRUD handlers ─────────────────────────────────────────────────────────────

  const handleDeleteProduct = async (productId: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const response = await fetch(`${API_URL}/admin/products/${productId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!response.ok) throw new Error(await parseErrorMessage(response));
      setProducts(prev => prev.filter(p => p.id !== productId));
      toast({ title: 'Product Deleted', description: 'Product removed successfully.', variant: 'destructive' });
    } catch (error: any) {
      toast({ title: 'Failed to Delete Product', description: error.message, variant: 'destructive' });
    }
  };

  const handleUpdateRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingProduct) return;
    const errors: typeof ratingErrors = {};
    if (ratingData.rating < 0 || ratingData.rating > 5) errors.rating = 'Rating must be between 0 and 5.';
    if (ratingData.reviews < 0) errors.reviews = 'Reviews count cannot be negative.';
    if (Object.keys(errors).length > 0) { setRatingErrors(errors); return; }
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/admin/products/${ratingProduct.id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ rating: ratingData.rating, reviews: ratingData.reviews }),
      });
      if (!response.ok) throw new Error(await parseErrorMessage(response));
      toast({ title: 'Rating Updated', description: 'Product rating updated successfully.' });
      setShowRatingModal(false);
      setRatingProduct(null);
      setRatingData({ rating: 0, reviews: 0 });
      setRatingErrors({});
      await fetchProducts();
    } catch (error: any) {
      toast({ title: 'Failed to Update Rating', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Add Product handlers ─────────────────────────────────────────────────────

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!newProduct.name.trim()) errors.name = 'Product name is required';
    if (!newProduct.price || parseFloat(newProduct.price) < 0) errors.price = 'Valid price is required';
    if (!newProduct.category) errors.category = 'Category is required';

    if (Object.keys(errors).length > 0) {
      setProductErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      // Auto-calculate discount based on selling price and original price
      const sellingPrice = parseFloat(newProduct.price);
      const originalPrice = parseFloat(newProduct.originalPrice);
      const calculatedDiscount = originalPrice > sellingPrice && sellingPrice > 0
        ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100)
        : 0;

      const productData = {
        name: newProduct.name.trim(),
        description: newProduct.description.trim(),
        price: sellingPrice,
        originalPrice: originalPrice || undefined,
        category: newProduct.category,
        subcategory: newProduct.subcategory.trim() || undefined,
        brand: newProduct.brand.trim() || undefined,
        sku: newProduct.sku.trim() || undefined,
        countInStock: parseInt(newProduct.countInStock) || 0,
        discount: calculatedDiscount,
        weight: newProduct.weight ? parseFloat(newProduct.weight) : undefined,
        isFeatured: newProduct.isFeatured,
        featured: newProduct.isFeatured,
        image: newProduct.image,
        images: newProduct.images.length > 0 ? newProduct.images : undefined,
      };

      const response = await fetch(`${API_URL}/admin/products`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(productData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.error || await parseErrorMessage(response));
      }

      toast({ title: 'Product Added', description: 'Product has been added successfully and is now available in the store.' });
      setShowAddProductModal(false);
      resetNewProductForm();
      await fetchProducts();
    } catch (error: any) {
      toast({ title: 'Failed to Add Product', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetNewProductForm = () => {
    setNewProduct({
      name: '',
      description: '',
      price: '',
      originalPrice: '',
      category: '',
      subcategory: '',
      brand: '',
      sku: '',
      countInStock: '0',
      discount: '0',
      weight: '',
      isFeatured: false,
      image: '',
      images: []
    });
    setProductErrors({});
  };

  // ── render ────────────────────────────────────────────────────────────────────

  if (loadingProducts) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <Loader2 className="h-10 w-10 mx-auto text-blue-500 animate-spin" />
          <p className="text-gray-500 text-sm">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50/50 p-6">
      <div className="max-w-full mx-auto space-y-6">

        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black/10" />
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold flex items-center gap-3 mb-2">
                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                  <Package className="h-8 w-8" />
                </div>
                Products Management
              </h1>
              <p className="text-blue-100 text-lg">Manage your medical supplies inventory</p>
            </div>
            <Button
              onClick={() => setShowAddProductModal(true)}
              className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              Add Product
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
          {[
            { label: 'Total Products', value: products.length, color: 'blue', filter: '', icon: <Package className="h-6 w-6 text-blue-600" /> },
            { label: 'In Stock', value: products.filter(p => p.inStock).length, color: 'green', filter: 'in-stock', icon: <Badge variant="secondary" className="bg-green-100 text-green-700">Active</Badge> },
            { label: 'Active', value: products.filter(p => p.inStock && (p.isFeatured || p.featured)).length, color: 'emerald', filter: 'active', icon: <Badge className="bg-emerald-100 text-emerald-700">Featured</Badge> },
            { label: 'Out of Stock', value: products.filter(p => !p.inStock).length, color: 'red', filter: 'out-of-stock', icon: <Badge variant="destructive" className="bg-red-100 text-red-700">Alert</Badge> },
          ].map(({ label, value, color, filter, icon }) => (
            <div
              key={label}
              onClick={() => setSearchParams(filter ? { filter } : {})}
              className={`group relative overflow-hidden bg-gradient-to-br from-${color}-50 to-${color}-100/50 border-2 border-transparent hover:border-${color}-400 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 cursor-pointer rounded-xl`}
            >
              <CardContent className="p-6 relative">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm text-${color}-600/70 font-medium mb-1`}>{label}</p>
                    <p className={`text-3xl font-bold text-${color}-700`}>{value}</p>
                  </div>
                  {icon}
                </div>
                <p className={`text-xs text-${color}-600 mt-2 opacity-0 group-hover:opacity-100 transition-opacity`}>Click to filter →</p>
              </CardContent>
            </div>
          ))}
          <div
            onClick={() => window.location.href = '/admin/categories'}
            className="group relative overflow-hidden bg-gradient-to-br from-purple-50 to-violet-50 border-2 border-transparent hover:border-purple-400 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 cursor-pointer rounded-xl"
          >
            <CardContent className="p-6 relative">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600/70 font-medium mb-1">Categories</p>
                  <p className="text-3xl font-bold text-purple-700">{categories.length}</p>
                </div>
                <Badge variant="outline" className="border-purple-200 text-purple-700">{categories.length} Types</Badge>
              </div>
              <p className="text-xs text-purple-600 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">Click to view →</p>
            </CardContent>
          </div>
          <div
            onClick={() => setSearchParams({})}
            className="group relative overflow-hidden bg-gradient-to-br from-cyan-50 to-teal-50 border-2 border-transparent hover:border-cyan-400 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 cursor-pointer rounded-xl min-h-[160px]"
          >
            <CardContent className="p-4 sm:p-6 relative h-full flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-sm text-cyan-600/70 font-medium">Total Inventory Value</p>
                <div className="p-2 bg-cyan-100 rounded-lg">
                  <DollarSign className="h-5 w-5 text-cyan-600" />
                </div>
              </div>
              <div className="flex-1 flex items-center justify-center py-2">
                <p className="text-lg sm:text-xl font-bold text-cyan-700 break-words text-center">{formatInventoryValue(totalInventoryValue)}</p>
              </div>
              <p className="text-xs text-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity">Click to view all →</p>
            </CardContent>
          </div>
        </div>

        {/* Search / Filter */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardContent className="p-8">
            {urlFilter && (
              <div className="mb-4 flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                <div className="flex items-center gap-2">
                  <Badge className="bg-blue-600 text-white">
                    Filter: {urlFilter === 'in-stock' ? 'In Stock Only' : urlFilter === 'out-of-stock' ? 'Out of Stock Only' : urlFilter}
                  </Badge>
                  <span className="text-sm text-blue-700">Showing {filteredProducts.length} of {products.length}</span>
                </div>
                <Button size="sm" variant="ghost" onClick={() => setSearchParams({})} className="text-blue-600">Clear Filter</Button>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-6">
              <div className="flex-1">
                <Label htmlFor="search-products" className="text-sm font-semibold text-gray-700 mb-2 block">Search Products</Label>
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="search-products"
                    name="searchProducts"
                    placeholder="Search by name or brand..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-12 h-12 border-2 border-gray-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="sm:w-64">
                <Label htmlFor="filter-category" className="text-sm font-semibold text-gray-700 mb-2 block">Category</Label>
                <select
                  id="filter-category"
                  name="filterCategory"
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                  className="w-full h-12 px-4 border-2 border-gray-200 bg-white/50 rounded-xl text-sm"
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat._id || cat.name} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Table */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100/50 border-b border-gray-200/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold text-gray-800">Products List</CardTitle>
                <CardDescription>Showing {filteredProducts.length} of {products.length} products</CardDescription>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Live Data
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Package className="h-12 w-12 text-gray-300 mb-4" />
                <p className="text-gray-500">No products found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50/80">
                    <TableRow>
                      <TableHead className="w-[100px] font-semibold text-gray-700">Image</TableHead>
                      <TableHead className="font-semibold text-gray-700">Product</TableHead>
                      <TableHead className="font-semibold text-gray-700">Brand</TableHead>
                      <TableHead className="font-semibold text-gray-700">Category</TableHead>
                      <TableHead className="font-semibold text-gray-700">Price</TableHead>
                      <TableHead className="font-semibold text-gray-700">Status</TableHead>
                      <TableHead className="font-semibold text-gray-700">Rating</TableHead>
                      <TableHead className="text-right font-semibold text-gray-700">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((product, index) => (
                      <TableRow key={product.id || index} className="border-b border-gray-100 hover:bg-blue-50/50 transition-colors">
                        <TableCell className="py-3 px-4">
                          <img
                            src={product.image || '/placeholder.svg'}
                            alt={product.name}
                            className="w-14 h-14 object-cover rounded-lg shadow-sm"
                            onError={e => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
                          />
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          <div className="max-w-[200px]">
                            <p className="font-semibold text-gray-900 truncate">{product.name}</p>
                            <p className="text-sm text-gray-500 truncate">SKU: {product.sku || 'N/A'}</p>
                          </div>
                        </TableCell>
                        <TableCell className="py-3 px-4 font-medium text-gray-700">{product.brand || '—'}</TableCell>
                        <TableCell className="py-3 px-4">
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 whitespace-nowrap">
                            {typeof product.category === 'object' ? (product.category as any).name : product.category || 'Uncategorized'}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          <p className="font-bold text-gray-900">{formatCurrency(product.price || 0)}</p>
                          {product.originalPrice && product.originalPrice > (product.price || 0) && (
                            <p className="text-xs text-gray-400 line-through">{formatCurrency(product.originalPrice)}</p>
                          )}
                        </TableCell>
                        <TableCell className="py-3 px-4">{getStatusBadge(product)}</TableCell>
                        <TableCell className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-semibold">{product.rating || 0}</span>
                            <span className="text-xs text-gray-500">({product.reviews || 0})</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-3 px-4">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost" size="sm"
                              className="h-8 w-8 p-0 hover:bg-yellow-100 hover:text-yellow-700"
                              title="Update Rating"
                              onClick={() => {
                                setRatingProduct(product);
                                setRatingData({ rating: product.rating || 0, reviews: product.reviews || 0 });
                                setRatingErrors({});
                                setShowRatingModal(true);
                              }}
                            >
                              <Star className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost" size="sm"
                              className="h-8 w-8 p-0 hover:bg-red-100 hover:text-red-700"
                              title="Delete"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Rating Modal ── */}
        <Dialog open={showRatingModal} onOpenChange={open => { if (!isSubmitting) { setShowRatingModal(open); if (!open) { setRatingProduct(null); setRatingErrors({}); } } }}>
          <DialogContent className="bg-gradient-to-br from-white via-yellow-50/30 to-amber-50/30 border-0 shadow-2xl">
            <DialogHeader className="pb-4 border-b border-gray-200/50">
              <DialogTitle className="text-xl font-bold flex items-center gap-2 text-gray-800">
                <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-lg flex items-center justify-center shadow-lg">
                  <Star className="w-5 h-5 text-white" />
                </div>
                Update Product Rating
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateRating} noValidate className="space-y-4 pt-2">
              <div className="space-y-1">
                <Label htmlFor="rating">Rating (0 – 5)</Label>
                <Input
                  id="rating" name="rating" type="number" min="0" max="5" step="0.1"
                  value={ratingData.rating.toString()}
                  onChange={e => { setRatingData(p => ({ ...p, rating: parseFloat(e.target.value) || 0 })); setRatingErrors(p => ({ ...p, rating: undefined })); }}
                  className={ratingErrors.rating ? 'border-red-400' : ''}
                />
                {ratingErrors.rating && <p className="flex items-center gap-1 text-xs text-red-600 mt-1"><AlertCircle className="h-3 w-3" />{ratingErrors.rating}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="reviews">Number of Reviews</Label>
                <Input
                  id="reviews" name="reviews" type="number" min="0"
                  value={ratingData.reviews.toString()}
                  onChange={e => { setRatingData(p => ({ ...p, reviews: parseInt(e.target.value) || 0 })); setRatingErrors(p => ({ ...p, reviews: undefined })); }}
                  className={ratingErrors.reviews ? 'border-red-400' : ''}
                />
                {ratingErrors.reviews && <p className="flex items-center gap-1 text-xs text-red-600 mt-1"><AlertCircle className="h-3 w-3" />{ratingErrors.reviews}</p>}
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => { setShowRatingModal(false); setRatingErrors({}); }}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</> : 'Update Rating'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* ── Add Product Modal ── */}
        <Dialog open={showAddProductModal} onOpenChange={open => { if (!isSubmitting) { setShowAddProductModal(open); if (!open) resetNewProductForm(); } }}>
          <DialogContent className="bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/30 border-0 shadow-2xl max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader className="pb-4 border-b border-gray-200/50">
              <DialogTitle className="text-xl font-bold flex items-center gap-2 text-gray-800">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                  <Plus className="w-5 h-5 text-white" />
                </div>
                Add New Product
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddProduct} noValidate className="space-y-4 pt-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="productName">Product Name <span className="text-red-500">*</span></Label>
                  <Input id="productName" placeholder="e.g., Digital Thermometer Pro" value={newProduct.name} onChange={e => { setNewProduct(p => ({ ...p, name: e.target.value })); setProductErrors(p => ({ ...p, name: '' })); }} className={productErrors.name ? 'border-red-400' : ''} />
                  {productErrors.name && <p className="flex items-center gap-1 text-xs text-red-600"><AlertCircle className="h-3 w-3" />{productErrors.name}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productBrand">Brand</Label>
                  <Input id="productBrand" placeholder="e.g., Omron, MedTech" value={newProduct.brand} onChange={e => setNewProduct(p => ({ ...p, brand: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="productDescription">Description</Label>
                <Textarea id="productDescription" placeholder="Describe the product features..." value={newProduct.description} onChange={e => setNewProduct(p => ({ ...p, description: e.target.value }))} rows={3} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="productCategory">Category <span className="text-red-500">*</span></Label>
                  <select id="productCategory" value={newProduct.category} onChange={e => { setNewProduct(p => ({ ...p, category: e.target.value })); setProductErrors(p => ({ ...p, category: '' })); }} className={`w-full h-10 px-3 border-2 border-gray-200 bg-white rounded-lg text-sm ${productErrors.category ? 'border-red-400' : ''}`}>
                    <option value="">Select Category</option>
                    {categories.map(cat => (<option key={cat._id || cat.name} value={cat.name}>{cat.name}</option>))}
                  </select>
                  {productErrors.category && <p className="flex items-center gap-1 text-xs text-red-600"><AlertCircle className="h-3 w-3" />{productErrors.category}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productSubcategory">Subcategory</Label>
                  <Input id="productSubcategory" placeholder="e.g., Diagnostic" value={newProduct.subcategory} onChange={e => setNewProduct(p => ({ ...p, subcategory: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productSku">SKU</Label>
                  <Input id="productSku" placeholder="e.g., TH-001" value={newProduct.sku} onChange={e => setNewProduct(p => ({ ...p, sku: e.target.value }))} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="productPrice">Selling Price (KES) <span className="text-red-500">*</span></Label>
                  <Input id="productPrice" type="number" min="0" step="0.01" placeholder="0.00" value={newProduct.price} onChange={e => { setNewProduct(p => ({ ...p, price: e.target.value })); setProductErrors(p => ({ ...p, price: '' })); }} className={productErrors.price ? 'border-red-400' : ''} />
                  {productErrors.price && <p className="flex items-center gap-1 text-xs text-red-600"><AlertCircle className="h-3 w-3" />{productErrors.price}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productOriginalPrice">Original Price (KES)</Label>
                  <Input id="productOriginalPrice" type="number" min="0" step="0.01" placeholder="0.00" value={newProduct.originalPrice} onChange={e => setNewProduct(p => ({ ...p, originalPrice: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Discount</Label>
                  {(() => {
                    const selling = parseFloat(newProduct.price) || 0;
                    const original = parseFloat(newProduct.originalPrice) || 0;
                    const discount = original > selling && selling > 0 ? Math.round(((original - selling) / original) * 100) : 0;
                    return (
                      <div className={`flex items-center justify-center h-10 rounded-lg font-bold text-lg ${discount > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                        {discount > 0 ? `${discount}% OFF` : 'No Discount'}
                      </div>
                    );
                  })()}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="productStock">Stock Quantity</Label>
                  <Input id="productStock" type="number" min="0" placeholder="0" value={newProduct.countInStock} onChange={e => setNewProduct(p => ({ ...p, countInStock: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="productWeight">Weight (kg)</Label>
                  <Input id="productWeight" type="number" min="0" step="0.01" placeholder="0.00" value={newProduct.weight} onChange={e => setNewProduct(p => ({ ...p, weight: e.target.value }))} />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Featured Product</Label>
                    <div className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors cursor-pointer ${newProduct.isFeatured ? 'bg-blue-600' : 'bg-gray-300'}`}
                      onClick={() => setNewProduct(p => ({ ...p, isFeatured: !p.isFeatured }))}
                    >
                      <span className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform ${newProduct.isFeatured ? 'translate-x-6' : 'translate-x-1'}`} />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">Featured products appear in the main store's featured section</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="productImage">Product Image URL</Label>
                <Input
                  id="productImage"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={newProduct.image}
                  onChange={e => setNewProduct(p => ({ ...p, image: e.target.value }))}
                />
                {newProduct.image && (
                  <div className="relative inline-block mt-2">
                    <img
                      src={newProduct.image}
                      alt="Product preview"
                      className="w-32 h-32 object-cover rounded-lg border"
                      onError={e => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
                    />
                    <button
                      type="button"
                      onClick={() => setNewProduct(p => ({ ...p, image: '' }))}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex gap-2 justify-end pt-4 border-t border-gray-200">
                <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => { setShowAddProductModal(false); resetNewProductForm(); }}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>{isSubmitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Adding Product...</> : <><Package className="h-4 w-4 mr-2" />Add Product</>}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
};

export default ProductsManager;
