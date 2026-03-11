import { createContext, useContext, useState, ReactNode, useEffect, useMemo, useCallback } from 'react';
import { Product, productService } from '@/services/productService';
import { dataLoader } from '@/lib/utils';

interface ProductsContextType {
    products: Product[];
    featuredProducts: Product[];
    filteredProducts: Product[];
    loading: boolean;
    error: string | null;
    refreshProducts: () => Promise<void>;
    refreshCategories: () => Promise<void>;
    // Filter state
    searchQuery: string;
    selectedCategory: string;
    selectedPriceRange: string;
    selectedAvailability: string;
    selectedBrand: string;
    selectedRating: string;
    // Filter setters
    setSearchQuery: (query: string) => void;
    setSelectedCategory: (category: string) => void;
    setSelectedPriceRange: (range: string) => void;
    setSelectedAvailability: (availability: string) => void;
    setSelectedBrand: (brand: string) => void;
    setSelectedRating: (rating: string) => void;
    clearFilters: () => void;
    // Available filter options
    categories: string[];
    priceRanges: { label: string; value: string }[];
    brands: string[];
    dbCategories: Array<{ _id: string; name: string; count: number }>;
}

const defaultPriceRanges = [
    { label: "Under KSh 1,000", value: "0-1000" },
    { label: "KSh 1,000 - 5,000", value: "1000-5000" },
    { label: "KSh 5,000 - 10,000", value: "5000-10000" },
    { label: "Above KSh 10,000", value: "10000+" }
];

const defaultBrands = [
    "3M",
    "Omron",
    "BD",
    "Johnson & Johnson",
    "Medtronic",
    "GE Healthcare",
    "Philips",
    "Siemens"
];

// Default categories as fallback
const defaultCategories = [
    "Diagnostic Equipment",
    "Surgical Instruments",
    "Patient Care",
    "Safety & PPE",
    "Pharmaceuticals",
    "Medical Supplies"
];

export const ProductsProvider = ({ children }: { children: ReactNode }) => {

    const [products, setProducts] = useState<Product[]>([]);
    const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [dbCategories, setDbCategories] = useState<Array<{ _id: string; name: string; count: number }>>([]);

    // Filter state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedPriceRange, setSelectedPriceRange] = useState('');
    const [selectedAvailability, setSelectedAvailability] = useState('');
    const [selectedBrand, setSelectedBrand] = useState('');
    const [selectedRating, setSelectedRating] = useState('');

    // Build category mapping: ID -> Name and Name -> ID
    const categoryIdToName = useMemo(() => {
        const map = new Map<string, string>();
        dbCategories.forEach(cat => {
            map.set(cat._id, cat.name);
            map.set(cat._id.toLowerCase(), cat.name);
            map.set(cat.name.toLowerCase(), cat.name);
        });
        return map;
    }, [dbCategories]);

    // Build name to ID mapping for category lookup
    const categoryNameToId = useMemo(() => {
        const map = new Map<string, string>();
        dbCategories.forEach(cat => {
            map.set(cat.name.toLowerCase(), cat._id);
        });
        return map;
    }, [dbCategories]);

    // Extract unique category names for dropdown
    const categories = useMemo(() => {
        if (dbCategories.length > 0) {
            // Get unique category names, filtering out any ObjectIDs that weren't resolved to names
            const categoryNames = dbCategories
                .map(c => c.name)
                .filter(name => name && !/^[0-9a-fA-F]{24}$/.test(name))
                .sort();
            return categoryNames;
        }

        // Fallback: extract from products
        const categorySet = new Set<string>();
        products.forEach(p => {
            if (p.category && typeof p.category === 'string' && !/^[0-9a-fA-F]{24}$/.test(p.category)) {
                categorySet.add(p.category);
            }
        });
        return Array.from(categorySet).sort();
    }, [dbCategories, products]);

    const brands = useMemo(() => {
        const brandSet = new Set(products.map(p => p.brand).filter(Boolean));
        return defaultBrands.filter(b => brandSet.has(b));
    }, [products]);

    // Filtered products based on all filter criteria
    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(product =>
                product.name.toLowerCase().includes(query) ||
                (product.description && product.description.toLowerCase().includes(query)) ||
                (product.category && product.category.toLowerCase().includes(query)) ||
                (product.brand && product.brand.toLowerCase().includes(query))
            );
        }

        // Category filter - handle both category name and category ID
        if (selectedCategory && selectedCategory !== 'all') {
            const lowerSelected = selectedCategory.toLowerCase();
            // Get the category ID for the selected category name
            const categoryId = categoryNameToId.get(lowerSelected);
            result = result.filter(product => {
                const productCategory = product.category;
                if (!productCategory) return false;
                const lowerProductCategory = productCategory.toLowerCase();
                // Check if product category matches by name OR by ID
                return lowerProductCategory === lowerSelected ||
                    (categoryId && lowerProductCategory === categoryId.toLowerCase());
            });
        }

        // Price range filter
        if (selectedPriceRange && selectedPriceRange !== 'all') {
            result = result.filter(product => {
                switch (selectedPriceRange) {
                    case '0-1000': return product.price < 1000;
                    case '1000-5000': return product.price >= 1000 && product.price <= 5000;
                    case '5000-10000': return product.price > 5000 && product.price <= 10000;
                    case '10000+': return product.price > 10000;
                    default: return true;
                }
            });
        }

        // Availability filter
        if (selectedAvailability && selectedAvailability !== 'all') {
            switch (selectedAvailability) {
                case 'in-stock':
                    result = result.filter(product => product.inStock);
                    break;
                case 'out-of-stock':
                    result = result.filter(product => !product.inStock);
                    break;
            }
        }

        // Brand filter
        if (selectedBrand && selectedBrand !== 'all') {
            result = result.filter(product =>
                product.brand && product.brand.toLowerCase() === selectedBrand.toLowerCase()
            );
        }

        // Rating filter
        if (selectedRating && selectedRating !== 'all') {
            const minRating = parseInt(selectedRating);
            result = result.filter(product => (product.rating || 0) >= minRating);
        }

        return result;
    }, [products, searchQuery, selectedCategory, selectedPriceRange, selectedAvailability, selectedBrand, selectedRating]);

    // Clear all filters
    const clearFilters = () => {
        setSearchQuery('');
        setSelectedCategory('');
        setSelectedPriceRange('');
        setSelectedAvailability('');
        setSelectedBrand('');
        setSelectedRating('');
    };

    // Fetch categories from public API
    const fetchCategoriesFromAPI = useCallback(async () => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            // Try the category module endpoint first
            let response = await fetch(`${apiUrl}/categories`);

            if (response.ok) {
                const data = await response.json();
                // Handle different response formats
                if (Array.isArray(data)) {
                    return data;
                }
                if (data.data && Array.isArray(data.data)) {
                    return data.data;
                }
                if (data.categories && Array.isArray(data.categories)) {
                    return data.categories;
                }
            }

            // Fallback to products/categories endpoint
            response = await fetch(`${apiUrl}/products/categories`);
            if (response.ok) {
                const data = await response.json();
                if (data.categories && Array.isArray(data.categories)) {
                    // Products have ObjectIDs as categories, we need to return them
                    // and they'll be matched with product categories
                    return data.categories;
                }
            }

            throw new Error('Failed to fetch categories');
        } catch (error) {
            console.log('Categories endpoint failed:', error);
            return null;
        }
    }, []);

    // Transform a raw product to have proper category name
    const transformProduct = useCallback((rawProduct: any): Product => {
        let categoryName = '';
        let categoryId = '';
        const rawCategory = rawProduct.category;

        // Check if category is already a string (name or ID)
        if (typeof rawCategory === 'string') {
            const catValue = rawCategory;
            // Check if it's a MongoDB ObjectID
            if (/^[0-9a-fA-F]{24}$/.test(catValue)) {
                // It's an ObjectID - look up the name
                categoryId = catValue;
                categoryName = categoryIdToName.get(catValue) || categoryIdToName.get(catValue.toLowerCase()) || '';
            } else {
                // It's already a name
                categoryName = catValue;
                // Look up the ID from the name
                categoryId = categoryNameToId.get(catValue.toLowerCase()) || '';
            }
        } else if (rawCategory && typeof rawCategory === 'object') {
            // Category is an object with name and possibly _id
            categoryName = rawCategory.name || '';
            categoryId = rawCategory._id || categoryNameToId.get(categoryName.toLowerCase()) || '';
        }

        const normalizedImgs: string[] = Array.isArray(rawProduct.images)
            ? rawProduct.images.map((img: any) => (typeof img === 'string' ? img : img?.url || img?.secure_url || '')).filter(Boolean)
            : [];
        const primaryImg = rawProduct.image || normalizedImgs[0] || '/placeholder-product.jpg';

        const transformed = {
            ...rawProduct,
            id: rawProduct._id || rawProduct.id || '',
            category: categoryName || rawCategory || '',
            categoryId: categoryId,
            image: primaryImg,
            images: normalizedImgs.length > 0 ? normalizedImgs : [primaryImg],
            rating: rawProduct.rating || 0,
            reviews: rawProduct.numReviews || rawProduct.reviews || 0,
            inStock: rawProduct.inStock ?? ((rawProduct.countInStock || 0) > 0),
            originalPrice: rawProduct.discount > 0 ? rawProduct.price / (1 - (rawProduct.discount || 0) / 100) : rawProduct.price,
            price: rawProduct.price || 0,
            discount: rawProduct.discount || 0,
            isNew: rawProduct.isNew || false,
            brand: rawProduct.brand || '',
            description: rawProduct.description || '',
            features: rawProduct.features || [],
            countInStock: rawProduct.countInStock ?? 0,
        };
        return transformed;
    }, [categoryIdToName, categoryNameToId]);

    const loadProducts = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch products first to get actual product data
            const productsResponse = await dataLoader.loadWithGuarantee(
                () => productService.getProducts({ limit: 100 }),
                [() => ({ products: [], page: 1, limit: 100, total: 0, totalPages: 0 })],
                { cacheKey: 'products', retries: 3 }
            );

            // Extract unique categories from products
            const categoryMap = new Map<string, { name: string; count: number }>();
            const categoryIdToInfo = new Map<string, { name: string }>();

            if (productsResponse.products.length > 0) {
                productsResponse.products.forEach((p: any) => {
                    const cat = p.category;
                    if (typeof cat === 'string') {
                        // Check if it's a MongoDB ObjectID
                        if (/^[0-9a-fA-F]{24}$/.test(cat)) {
                            // It's an ObjectID
                            if (!categoryIdToInfo.has(cat)) {
                                categoryIdToInfo.set(cat, { name: cat });
                            }
                            if (!categoryMap.has(cat)) {
                                categoryMap.set(cat, { name: cat, count: 0 });
                            }
                            categoryMap.get(cat)!.count++;
                        } else if (cat.trim()) {
                            // It's a category name
                            if (!categoryMap.has(cat)) {
                                categoryMap.set(cat, { name: cat, count: 0 });
                            }
                            categoryMap.get(cat)!.count++;
                        }
                    } else if (cat && typeof cat === 'object' && cat.name) {
                        // Category is populated with name
                        if (!categoryMap.has(cat.name)) {
                            categoryMap.set(cat.name, { name: cat.name, count: 0 });
                        }
                        categoryMap.get(cat.name)!.count++;
                        if (cat._id) {
                            categoryIdToInfo.set(cat._id.toString(), { name: cat.name });
                        }
                    }
                });
            }

            // Try to get categories with proper names
            const categoriesData = await fetchCategoriesFromAPI();

            let finalDbCategories: Array<{ _id: string; name: string; count: number }> = [];

            if (categoriesData && categoriesData.length > 0) {
                // Check if we got category objects with _id and name
                const firstCat = categoriesData[0];
                if (firstCat && firstCat._id && firstCat.name) {
                    // Categories from category module
                    finalDbCategories = categoriesData.map((cat: any) => ({
                        _id: cat._id,
                        name: cat.name,
                        count: categoryMap.get(cat._id)?.count ?? categoryMap.get(cat._id.toLowerCase())?.count ?? 0
                    }));

                    // Update categoryIdToInfo with proper names
                    categoriesData.forEach((cat: any) => {
                        categoryIdToInfo.set(cat._id.toString(), { name: cat.name });
                        categoryIdToInfo.set(cat._id.toLowerCase(), { name: cat.name });
                    });
                } else {
                    // Categories are just strings (likely ObjectIDs from products)
                    finalDbCategories = (categoriesData as string[]).map((catId: string) => ({
                        _id: catId,
                        name: categoryIdToInfo.get(catId)?.name ?? catId.substring(0, 8) + '...',
                        count: categoryMap.get(catId)?.count ?? 0
                    }));
                }
                setDbCategories(finalDbCategories);
            } else if (categoryMap.size > 0) {
                // Use extracted categories from products
                finalDbCategories = Array.from(categoryMap.entries()).map(([key, value]) => ({
                    _id: key,
                    name: value.name,
                    count: value.count
                }));
                setDbCategories(finalDbCategories);
            }

            // Transform products - try to resolve category names
            const productsData: Product[] = productsResponse.products.map((p: any) => {
                let categoryName = '';
                let categoryId = '';
                const rawCategory = p.category;

                if (typeof rawCategory === 'string') {
                    if (/^[0-9a-fA-F]{24}$/.test(rawCategory)) {
                        categoryId = rawCategory;
                        // Try to find name from our mapping
                        const info = categoryIdToInfo.get(rawCategory) || categoryIdToInfo.get(rawCategory.toLowerCase());
                        categoryName = info?.name || '';
                    } else {
                        categoryName = rawCategory;
                        categoryId = '';
                    }
                } else if (rawCategory && typeof rawCategory === 'object') {
                    categoryName = rawCategory.name || '';
                    categoryId = rawCategory._id?.toString() || '';
                }

                const normalizedImages: string[] = Array.isArray(p.images)
                    ? p.images.map((img: any) => (typeof img === 'string' ? img : img?.url || img?.secure_url || '')).filter(Boolean)
                    : [];
                const primaryImage = p.image || normalizedImages[0] || '/placeholder-product.jpg';

                return {
                    ...p,
                    id: p._id || p.id || '',
                    category: categoryName || rawCategory || '',
                    categoryId: categoryId,
                    image: primaryImage,
                    images: normalizedImages.length > 0 ? normalizedImages : [primaryImage],
                    rating: p.rating || 0,
                    reviews: p.numReviews || p.reviews || 0,
                    inStock: p.inStock ?? ((p.countInStock || 0) > 0),
                    originalPrice: p.discount > 0 ? p.price / (1 - (p.discount || 0) / 100) : p.price,
                    price: p.price || 0,
                    discount: p.discount || 0,
                    isNew: p.isNew || false,
                    brand: p.brand || '',
                    description: p.description || '',
                    features: p.features || [],
                    countInStock: p.countInStock ?? 0,
                };
            });

            // Also fetch featured products
            const featuredResponse = await dataLoader.loadWithGuarantee(
                () => productService.getFeaturedProducts(),
                [() => []],
                { cacheKey: 'featured_products', retries: 3 }
            );

            // Transform featured products
            const transformedFeatured = featuredResponse.map((p: any) => {
                let categoryName = '';
                let categoryId = '';
                const rawCategory = p.category;

                if (typeof rawCategory === 'string') {
                    if (/^[0-9a-fA-F]{24}$/.test(rawCategory)) {
                        categoryId = rawCategory;
                        const info = categoryIdToInfo.get(rawCategory) || categoryIdToInfo.get(rawCategory.toLowerCase());
                        categoryName = info?.name || '';
                    } else {
                        categoryName = rawCategory;
                    }
                } else if (rawCategory && typeof rawCategory === 'object') {
                    categoryName = rawCategory.name || '';
                    categoryId = rawCategory._id?.toString() || '';
                }

                return {
                    ...p,
                    id: p._id || p.id || '',
                    category: categoryName || rawCategory || '',
                    categoryId: categoryId,
                    // Preserve already-normalized image fields from productService.transformProduct
                    image: p.image || '/placeholder-product.jpg',
                    images: Array.isArray(p.images) && p.images.length > 0 ? p.images : [p.image || '/placeholder-product.jpg'],
                };
            });

            setProducts(productsData);
            setFeaturedProducts(transformedFeatured);
            setError(null);

        } catch (err) {
            console.error('Failed to load products:', err);
            setError(err instanceof Error ? err.message : 'Failed to load products');
            setProducts([]);
            setFeaturedProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const refreshProducts = async () => {
        productService.clearCache();
        await loadProducts();
    };

    const refreshCategories = async () => {
        const categoriesData = await fetchCategoriesFromAPI();
        if (categoriesData && categoriesData.length > 0) {
            const firstCat = categoriesData[0];
            if (firstCat && firstCat._id && firstCat.name) {
                setDbCategories(categoriesData.map((cat: any) => ({
                    _id: cat._id,
                    name: cat.name,
                    count: cat.count ?? 0,
                })));
            } else {
                setDbCategories((categoriesData as string[]).map((catId: string) => ({
                    _id: catId,
                    name: catId,
                    count: 0,
                })));
            }
        }
    };


    useEffect(() => {
        loadProducts();
    }, []);

    const value = {
        products,
        featuredProducts,
        filteredProducts,
        loading,
        error,
        refreshProducts,
        refreshCategories,
        // Filter state
        searchQuery,
        selectedCategory,
        selectedPriceRange,
        selectedAvailability,
        selectedBrand,
        selectedRating,
        // Filter setters
        setSearchQuery,
        setSelectedCategory,
        setSelectedPriceRange,
        setSelectedAvailability,
        setSelectedBrand,
        setSelectedRating,
        clearFilters,
        // Available filter options
        categories,
        priceRanges: defaultPriceRanges,
        brands,
        dbCategories
    };

    return (
        <ProductsContext.Provider value={value}>
            {children}
        </ProductsContext.Provider>
    );
};

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

export const useProducts = () => {
    const context = useContext(ProductsContext);
    if (context === undefined) {
        throw new Error('useProducts must be used within a ProductsProvider');
    }
    return context;
};
