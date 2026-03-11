import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Plus, Edit, Trash2, Package, Search, DollarSign, Star, Loader2, AlertCircle } from 'lucide-react';
import { Product } from '@/services/productService';
import { useToast } from '@/hooks/use-toast';
import { useProducts } from '@/context/ProductsContext';

const API_URL = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';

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

// ── types ─────────────────────────────────────────────────────────────────────

interface FormErrors {
  name?: string;
  price?: string;
  category?: string;
  description?: string;
  countInStock?: string;
}

const emptyForm: Partial<Product> = {
  inStock: true,
  countInStock: 10,
  discount: 0,
  rating: 0,
  reviews: 0,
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

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);

  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [ratingProduct, setRatingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState<Partial<Product>>(emptyForm);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [generatedSku, setGeneratedSku] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [ratingData, setRatingData] = useState({ rating: 0, reviews: 0 });
  const [ratingErrors, setRatingErrors] = useState<{ rating?: string; reviews?: string }>({});

  const { toast } = useToast();
  const { refreshProducts: refreshGlobalProducts } = useProducts();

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

  // ── validation ────────────────────────────────────────────────────────────────

  const validateForm = (): boolean => {
    const errors: FormErrors = {};
    if (!formData.name?.trim()) errors.name = 'Product name is required.';
    if (!formData.price || formData.price <= 0) errors.price = 'Price must be greater than 0.';
    if (!formData.category?.toString().trim()) errors.category = 'Please select a category.';
    if (!formData.description?.trim()) errors.description = 'Description is required.';
    if (formData.countInStock === undefined || formData.countInStock < 0) {
      errors.countInStock = 'Stock quantity must be 0 or more.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const clearFieldError = (field: keyof FormErrors) => {
    setFormErrors(prev => { const next = { ...prev }; delete next[field]; return next; });
  };

  // ── helpers ───────────────────────────────────────────────────────────────────

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(amount);
  const formatInventoryValue = (amount: number) =>
    new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

  const totalInventoryValue = products.reduce((t, p) => t + (p.price || 0) * (p.countInStock || 0), 0);

  const generateSKU = (name: string, brand: string, category: string) => {
    const n = name.substring(0, 3).toUpperCase();
    const b = brand ? brand.substring(0, 2).toUpperCase() : 'XX';
    const c = category.substring(0, 2).toUpperCase();
    return `${n}${b}${c}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
  };

  const updateSKU = (name: string, brand: string, category: string) => {
    if (name && category) {
      const sku = generateSKU(name, brand, category);
      setGeneratedSku(sku);
      setFormData(f => ({ ...f, sku }));
    }
  };

  const calculateDiscountPercentage = (price?: number, amt?: number) =>
    price && amt ? Math.round((amt / price) * 100) : 0;

  const calculateFinalPrice = (price?: number, discountPct?: number) =>
    price ? price * (1 - (discountPct || 0) / 100) : 0;

  const resetForm = () => {
    setFormData(emptyForm);
    setFormErrors({});
    setDiscountAmount(0);
    setImagePreview('');
    setGeneratedSku('');
  };

  const getStatusBadge = (product: Product) => {
    if (!product.inStock) return <Badge variant="destructive">Out of Stock</Badge>;
    if (product.isNew) return <Badge className="bg-green-600 text-white">New</Badge>;
    return <Badge variant="secondary">In Stock</Badge>;
  };

  // ── CRUD handlers ─────────────────────────────────────────────────────────────

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      // Show error toast with validation summary
      const errorFields = Object.keys(formErrors);
      if (errorFields.length > 0) {
        toast({
          title: 'Validation Error',
          description: `Please fix the following fields: ${errorFields.map(f => f.charAt(0).toUpperCase() + f.slice(1)).join(', ')}`,
          variant: 'destructive'
        });
      }
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/admin/products`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(formData),
      });
      if (!response.ok) throw new Error(await parseErrorMessage(response));
      toast({ title: 'Product Added', description: `${formData.name} has been created successfully.` });
      setShowAddModal(false);
      resetForm();
      await fetchProducts(); // re-fetch to get authoritative server data
      // Also refresh global products context
      refreshGlobalProducts();
    } catch (error: any) {
      toast({ title: 'Failed to Add Product', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProduct) return;
    if (!validateForm()) {
      // Show error toast with validation summary
      const errorFields = Object.keys(formErrors);
      if (errorFields.length > 0) {
        toast({
          title: 'Validation Error',
          description: `Please fix the following fields: ${errorFields.map(f => f.charAt(0).toUpperCase() + f.slice(1)).join(', ')}`,
          variant: 'destructive'
        });
      }
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/admin/products/${editProduct.id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(formData),
      });
      if (!response.ok) throw new Error(await parseErrorMessage(response));
      toast({ title: 'Product Updated', description: `${formData.name} has been updated successfully.` });
      setShowEditModal(false);
      setEditProduct(null);
      resetForm();
      await fetchProducts(); // re-fetch to get authoritative server data
      // Also refresh global products context
      refreshGlobalProducts();
    } catch (error: any) {
      toast({ title: 'Failed to Update Product', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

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

  // ── field error component ─────────────────────────────────────────────────────

  const FieldError = ({ msg }: { msg?: string }) =>
    msg ? (
      <p className="flex items-center gap-1 text-xs text-red-600 mt-1">
        <AlertCircle className="h-3 w-3 flex-shrink-0" />
        {msg}
      </p>
    ) : null;

  // ── product form fields (shared between Add & Edit) ───────────────────────────

  const ProductFormFields = () => (
    <>
      {/* Basic Information */}
      <div className="bg-slate-50/50 rounded-lg p-4 sm:p-6 border border-slate-200/60">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Package className="w-4 h-4 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold">Basic Information</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-1">
            <Label htmlFor="product-name" className="text-sm font-medium">Product Name <span className="text-red-500">*</span></Label>
            <Input
              id="product-name"
              placeholder="e.g., Digital Blood Pressure Monitor"
              value={formData.name || ''}
              onChange={e => {
                setFormData(f => ({ ...f, name: e.target.value }));
                clearFieldError('name');
                updateSKU(e.target.value, formData.brand || '', formData.category || '');
              }}
              className={`h-11 ${formErrors.name ? 'border-red-400 focus:border-red-400' : ''}`}
            />
            <FieldError msg={formErrors.name} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="product-brand" className="text-sm font-medium">Brand</Label>
            <Input
              id="product-brand"
              placeholder="e.g., Omron, 3M Littmann"
              value={formData.brand || ''}
              onChange={e => {
                setFormData(f => ({ ...f, brand: e.target.value }));
                updateSKU(formData.name || '', e.target.value, formData.category || '');
              }}
              className="h-11"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mt-4">
          <div className="space-y-1">
            <Label className="text-sm font-medium">Category <span className="text-red-500">*</span></Label>
            <Select
              value={formData.category || ''}
              onValueChange={value => {
                setFormData(f => ({ ...f, category: value }));
                clearFieldError('category');
                updateSKU(formData.name || '', formData.brand || '', value);
              }}
            >
              <SelectTrigger className={`h-11 ${formErrors.category ? 'border-red-400' : ''}`}>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat._id || cat.name} value={cat.name}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError msg={formErrors.category} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="product-sku" className="text-sm font-medium">SKU (Auto-generated)</Label>
            <Input
              id="product-sku"
              placeholder="Will be auto-generated"
              value={generatedSku || formData.sku || ''}
              onChange={e => setFormData(f => ({ ...f, sku: e.target.value }))}
              className="h-11 font-mono text-sm bg-slate-100"
            />
          </div>
        </div>
      </div>

      {/* Pricing & Inventory */}
      <div className="bg-green-50/50 rounded-lg p-4 sm:p-6 border border-green-200/60">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <DollarSign className="w-4 h-4 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold">Pricing & Inventory</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="space-y-1">
            <Label htmlFor="product-price" className="text-sm font-medium">Price (KES) <span className="text-red-500">*</span></Label>
            <Input
              id="product-price"
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={formData.price?.toString() || ''}
              onChange={e => {
                setFormData(f => ({ ...f, price: Number(e.target.value) }));
                clearFieldError('price');
              }}
              className={`h-11 ${formErrors.price ? 'border-red-400 focus:border-red-400' : ''}`}
            />
            <FieldError msg={formErrors.price} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="product-discount" className="text-sm font-medium">Discount Amount (KES)</Label>
            <Input
              id="product-discount"
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={discountAmount.toString()}
              onChange={e => {
                const val = Number(e.target.value);
                setDiscountAmount(val);
                setFormData(f => ({ ...f, discount: calculateDiscountPercentage(f.price, val) }));
              }}
              className="h-11"
            />
            {discountAmount > 0 && formData.price && (
              <p className="text-xs text-green-600">
                {calculateDiscountPercentage(formData.price, discountAmount)}% off
              </p>
            )}
          </div>
          <div className="space-y-1">
            <Label className="text-sm font-medium">Final Price (KES)</Label>
            <Input
              value={formData.price ? formatCurrency(calculateFinalPrice(formData.price, formData.discount || 0)) : '—'}
              readOnly
              className="bg-green-50 border-green-200 font-semibold text-green-700 h-11"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mt-4">
          <div className="space-y-1">
            <Label htmlFor="product-stock" className="text-sm font-medium">Stock Quantity <span className="text-red-500">*</span></Label>
            <Input
              id="product-stock"
              type="number"
              placeholder="e.g., 50"
              min="0"
              value={formData.countInStock?.toString() || ''}
              onChange={e => {
                setFormData(f => ({ ...f, countInStock: Number(e.target.value) }));
                clearFieldError('countInStock');
              }}
              className={`h-11 ${formErrors.countInStock ? 'border-red-400' : ''}`}
            />
            <FieldError msg={formErrors.countInStock} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="product-weight" className="text-sm font-medium">Weight (kg)</Label>
            <Input
              id="product-weight"
              type="number"
              placeholder="e.g., 0.5"
              min="0"
              step="0.01"
              value={formData.weight?.toString() || ''}
              onChange={e => setFormData(f => ({ ...f, weight: Number(e.target.value) }))}
              className="h-11"
            />
          </div>
        </div>
      </div>

      {/* Media & Description */}
      <div className="bg-purple-50/50 rounded-lg p-4 sm:p-6 border border-purple-200/60">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
            <Star className="w-4 h-4 text-purple-600" />
          </div>
          <h3 className="text-lg font-semibold">Media & Description</h3>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="product-image" className="text-sm font-medium">Image URL</Label>
              <Input
                id="product-image"
                placeholder="https://example.com/image.jpg"
                value={formData.image || ''}
                onChange={e => {
                  setFormData(f => ({ ...f, image: e.target.value }));
                  setImagePreview(e.target.value);
                }}
                className="h-11"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="product-description" className="text-sm font-medium">
                Description <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="product-description"
                placeholder="Enter detailed product description..."
                value={formData.description || ''}
                onChange={e => {
                  setFormData(f => ({ ...f, description: e.target.value }));
                  clearFieldError('description');
                }}
                rows={5}
                className={`resize-none ${formErrors.description ? 'border-red-400' : ''}`}
              />
              <FieldError msg={formErrors.description} />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Image Preview</Label>
            <div className="border-2 border-dashed border-purple-200 rounded-xl p-6 text-center min-h-[240px] flex flex-col items-center justify-center bg-white/50">
              {imagePreview || formData.image ? (
                <img
                  src={imagePreview || formData.image}
                  alt="Product preview"
                  className="max-w-full max-h-48 object-contain rounded-lg shadow-sm"
                  onError={() => setImagePreview('')}
                />
              ) : (
                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Package className="h-8 w-8 text-purple-400" />
                  </div>
                  <p className="text-sm text-gray-600 font-medium">Image preview</p>
                  <p className="text-xs text-gray-500 mt-1">Enter URL above to see preview</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Product Settings */}
      <div className="bg-orange-50/50 rounded-lg p-4 sm:p-6 border border-orange-200/60">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <Edit className="w-4 h-4 text-orange-600" />
          </div>
          <h3 className="text-lg font-semibold">Product Settings</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { id: 'in-stock', label: 'In Stock', field: 'inStock' },
            { id: 'is-new', label: 'New Product', field: 'isNew' },
            { id: 'is-featured', label: 'Featured', field: 'isFeatured' },
            { id: 'featured', label: 'Homepage', field: 'featured' },
          ].map(({ id, label, field }) => (
            <div key={id} className="flex items-center space-x-3 p-3 bg-white rounded-lg border border-orange-100 hover:border-orange-200 transition-colors">
              <Checkbox
                id={id}
                checked={!!(formData as any)[field]}
                onCheckedChange={checked => setFormData(f => ({ ...f, [field]: !!checked }))}
              />
              <Label htmlFor={id} className="text-sm font-medium cursor-pointer">{label}</Label>
            </div>
          ))}
        </div>
      </div>
    </>
  );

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
          <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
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
              onClick={() => { resetForm(); setShowAddModal(true); }}
              className="flex items-center gap-2 bg-white text-blue-600 hover:bg-blue-50 shadow-lg"
            >
              <Plus className="h-4 w-4" />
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
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Search Products</Label>
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="Search by name or brand..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="pl-12 h-12 border-2 border-gray-200 rounded-xl"
                  />
                </div>
              </div>
              <div className="sm:w-64">
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Category</Label>
                <select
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
                <Button onClick={() => { resetForm(); setShowAddModal(true); }} className="mt-4" variant="outline">
                  <Plus className="h-4 w-4 mr-2" /> Add Your First Product
                </Button>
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
                              className="h-8 w-8 p-0 hover:bg-blue-100 hover:text-blue-700"
                              title="Edit"
                              onClick={() => {
                                setEditProduct(product);
                                setFormData(product);
                                setImagePreview(product.image || '');
                                setGeneratedSku(product.sku || '');
                                setDiscountAmount(
                                  product.price && product.discount
                                    ? Math.round((product.discount / 100) * product.price)
                                    : 0
                                );
                                setFormErrors({});
                                setShowEditModal(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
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

        {/* ── Add Product Modal ── */}
        <Dialog open={showAddModal} onOpenChange={open => { if (!isSubmitting) { setShowAddModal(open); if (!open) resetForm(); } }}>
          <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/30 border-0 shadow-2xl">
            <DialogHeader className="pb-6 border-b border-gray-200/50">
              <DialogTitle className="text-2xl font-bold flex items-center gap-3 text-gray-800">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                Add New Product
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddProduct} noValidate className="space-y-6 pt-2">
              <ProductFormFields />
              <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end pt-6 border-t border-gray-200">
                <Button
                  type="button" variant="outline"
                  className="w-full sm:w-auto h-11"
                  disabled={isSubmitting}
                  onClick={() => { setShowAddModal(false); resetForm(); }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto min-w-[140px] h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  {isSubmitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</> : <><Plus className="h-4 w-4 mr-2" />Add Product</>}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* ── Edit Product Modal ── */}
        <Dialog open={showEditModal} onOpenChange={open => { if (!isSubmitting) { setShowEditModal(open); if (!open) { setEditProduct(null); resetForm(); } } }}>
          <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto bg-gradient-to-br from-white via-amber-50/30 to-orange-50/30 border-0 shadow-2xl">
            <DialogHeader className="pb-6 border-b border-gray-200/50">
              <DialogTitle className="text-2xl font-bold flex items-center gap-3 text-gray-800">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Edit className="w-6 h-6 text-white" />
                </div>
                Edit Product
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditProduct} noValidate className="space-y-6 pt-2">
              <ProductFormFields />
              <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end pt-6 border-t border-gray-200">
                <Button
                  type="button" variant="outline"
                  className="w-full sm:w-auto h-11"
                  disabled={isSubmitting}
                  onClick={() => { setShowEditModal(false); setEditProduct(null); resetForm(); }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto min-w-[140px] h-11 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
                >
                  {isSubmitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</> : <><Edit className="h-4 w-4 mr-2" />Save Changes</>}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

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
                  id="rating" type="number" min="0" max="5" step="0.1"
                  value={ratingData.rating.toString()}
                  onChange={e => { setRatingData(p => ({ ...p, rating: parseFloat(e.target.value) || 0 })); setRatingErrors(p => ({ ...p, rating: undefined })); }}
                  className={ratingErrors.rating ? 'border-red-400' : ''}
                />
                {ratingErrors.rating && <p className="flex items-center gap-1 text-xs text-red-600 mt-1"><AlertCircle className="h-3 w-3" />{ratingErrors.rating}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="reviews">Number of Reviews</Label>
                <Input
                  id="reviews" type="number" min="0"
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

      </div>
    </div>
  );
};

export default ProductsManager;
