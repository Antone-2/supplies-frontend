const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';

export interface Product {
  _id: string;
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  categoryId?: string;
  countInStock: number;
  inStock: boolean;
  image?: string;
  images?: string[];
  rating?: number;
  reviews?: number;
  isFeatured?: boolean;
  featured?: boolean;
  discount?: number;
  isNew?: boolean;
  brand?: string;
  features?: string[];
  weight?: number;
  sku?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductsResponse {
  products: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductFilters {
  page?: number;
  limit?: number;
  category?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  inStock?: boolean;
  search?: string;
}

class ProductService {
  private cache = new Map<string, { data: any; expiry: number }>();

  private getCachedData(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && cached.expiry > Date.now()) {
      return cached.data;
    }
    if (cached) {
      this.cache.delete(key);
    }
    return null;
  }

  private setCachedData(key: string, data: any, ttlMs: number): void {
    this.cache.set(key, {
      data,
      expiry: Date.now() + ttlMs
    });
  }


  clearCache(): void {
    this.cache.clear();
  }


  clearCacheByPattern(pattern: string): void {
    for (const key of this.cache.keys()) {
      if (key.includes(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  private async makeRequest<T>(url: string, options?: RequestInit): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }


  async getProducts(filters: ProductFilters = {}): Promise<ProductsResponse> {
    const searchParams = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value.toString());
      }
    });

    const queryString = searchParams.toString();
    const url = `/products${queryString ? `?${queryString}` : ''}`;


    const cacheKey = `products_${queryString}`;


    const cached = this.getCachedData(cacheKey);
    if (cached) {
      console.log('Using cached products');
      return cached;
    }

    const response = await this.makeRequest<ProductsResponse>(url);


    this.setCachedData(cacheKey, response, 3 * 60 * 1000);

    return response;
  }


  async getFeaturedProducts(): Promise<Product[]> {
    const cacheKey = 'featured_products';


    const cached = this.getCachedData(cacheKey);
    if (cached) {
      console.log('Using cached featured products');
      return cached;
    }

    try {
      const response = await this.makeRequest<{ products: any[] }>('/products/featured/all');

      const rawProducts = response.products || [];
      const products = rawProducts.map(p => this.transformProduct(p));


      this.setCachedData(cacheKey, products, 5 * 60 * 1000);

      return products;
    } catch (error) {
      console.error('Failed to fetch featured products:', error);

      try {
        const productsResponse = await this.getProducts({ limit: 8 });
        const fallbackProducts = productsResponse.products.filter(p => p.isFeatured || p.featured).map(p => this.transformProduct(p));

        this.setCachedData(cacheKey, fallbackProducts, 2 * 60 * 1000);

        return fallbackProducts;
      } catch (fallbackError) {
        console.error('Fallback fetch also failed:', fallbackError);
        // Return empty array to prevent app crash
        return [];
      }
    }
  }


  async getProductById(id: string): Promise<Product> {
    return this.makeRequest<Product>(`/products/${id}`);
  }


  async getProductsByCategory(category: string, filters: ProductFilters = {}): Promise<ProductsResponse> {
    const searchParams = new URLSearchParams();
    searchParams.append('category', category);

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value.toString());
      }
    });

    const queryString = searchParams.toString();
    return this.makeRequest<ProductsResponse>(`/products?${queryString}`);
  }


  async getCategories(): Promise<string[]> {
    try {
      const response = await this.makeRequest<{ categories: string[] }>('/products/categories');

      // Check if response has categories array
      if (response && Array.isArray(response.categories)) {
        return response.categories;
      }

      // If response itself is the array (non-standard format)
      if (response && Array.isArray(response)) {
        return response;
      }

      console.log('Categories endpoint returned unexpected format:', response);
      return [];
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      return [];
    }
  }


  async getCategoriesWithCounts(): Promise<Array<{ _id: string; name: string; count: number }>> {
    try {
      const response = await this.makeRequest<{ success: boolean; data: Array<{ _id: string; name: string; count: number }>; total: number }>('/products/categories/counts');

      // Check if response has data array
      if (response && Array.isArray(response.data)) {
        return response.data;
      }

      // If response itself is the array (non-standard format)
      if (response && Array.isArray(response)) {
        return response;
      }

      console.log('Categories endpoint returned unexpected format:', response);
      return [];
    } catch (error) {
      console.error('Failed to fetch categories with counts:', error);
      // Fallback: try the simple categories endpoint
      try {
        const simpleResponse = await this.makeRequest<{ categories: string[] }>('/products/categories');
        if (simpleResponse.categories && Array.isArray(simpleResponse.categories)) {
          return simpleResponse.categories.map(name => ({
            _id: name.toLowerCase().replace(/\s+/g, '-'),
            name: name,
            count: 0
          }));
        }
      } catch (fallbackError) {
        console.error('Fallback categories endpoint also failed:', fallbackError);
      }
      return [];
    }
  }


  async createProduct(product: Partial<Product>, token: string): Promise<Product> {
    return this.makeRequest<Product>('/products', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(product),
    });
  }

  async updateProduct(id: string, product: Partial<Product>, token: string): Promise<Product> {
    return this.makeRequest<Product>(`/products/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(product),
    });
  }

  async deleteProduct(id: string, token: string): Promise<void> {
    return this.makeRequest<void>(`/products/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
  }


  async searchProducts(query: string, filters: ProductFilters = {}): Promise<ProductsResponse> {
    const searchParams = new URLSearchParams();
    searchParams.append('search', query);

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value.toString());
      }
    });

    const queryString = searchParams.toString();
    return this.makeRequest<ProductsResponse>(`/products?${queryString}`);
  }


  transformProduct(apiProduct: any, categoryMap?: Map<string, string>): Product {
    const discount = apiProduct.discount || 0;
    const basePrice = apiProduct.price || 0;

    // Extract category - try different formats
    let category = '';
    let categoryId = '';

    if (typeof apiProduct.category === 'string') {
      // Category is already a string - could be ObjectID or name
      category = apiProduct.category;
      categoryId = apiProduct.category;
    } else if (apiProduct.category?.name) {
      // Category is an object with name property
      category = String(apiProduct.category.name);
      categoryId = apiProduct.category._id || '';
    }

    // If we have a category map, try to resolve the category name
    if (categoryMap && categoryId && categoryMap.has(categoryId)) {
      // Try to find by ID first
      category = categoryMap.get(categoryId) || category;
    } else if (categoryMap && category) {
      // Try to find by name (case-insensitive)
      const lowerCategory = category.toLowerCase();
      for (const [key, value] of categoryMap.entries()) {
        if (key.toLowerCase() === lowerCategory) {
          category = value;
          break;
        }
      }
    }

    // Normalize images array to plain URL strings regardless of API shape
    const normalizedImages: string[] = Array.isArray(apiProduct.images)
      ? apiProduct.images
        .map((img: any) => (typeof img === 'string' ? img : img?.url || img?.secure_url || ''))
        .filter(Boolean)
      : [];

    const primaryImage =
      apiProduct.image ||
      normalizedImages[0] ||
      '/placeholder-product.jpg';

    return {
      ...apiProduct,
      id: apiProduct._id || apiProduct.id || '',
      image: primaryImage,
      images: normalizedImages.length > 0 ? normalizedImages : [primaryImage],
      rating: apiProduct.rating || 0,
      reviews: apiProduct.numReviews || apiProduct.reviews || 0,
      numReviews: apiProduct.numReviews || apiProduct.reviews || 0,
      inStock: apiProduct.inStock ?? ((apiProduct.isFeatured || apiProduct.featured) ? true : (apiProduct.countInStock || 0) > 0),
      originalPrice: discount > 0 ? basePrice / (1 - discount / 100) : basePrice,
      price: basePrice,
      discount: discount,
      isNew: apiProduct.isNew || false,
      category: category,
      categoryId: categoryId,
      brand: apiProduct.brand || '',
      description: apiProduct.description || '',
      features: apiProduct.features || [],
      countInStock: apiProduct.countInStock || 0,
    };
  }
}


export const productService = new ProductService();


export const getFeaturedProducts = async (): Promise<Product[]> => {
  try {
    // getFeaturedProducts() already applies transformProduct internally — do not re-transform
    return await productService.getFeaturedProducts();
  } catch (error) {
    console.error('Error fetching featured products:', error);
    return [];
  }
};

export const getProducts = async (filters?: ProductFilters): Promise<Product[]> => {
  try {
    const response = await productService.getProducts(filters);
    return response.products.map(p => productService.transformProduct(p));
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
};

export const getProductById = async (id: string): Promise<Product | null> => {
  try {
    const product = await productService.getProductById(id);
    return productService.transformProduct(product);
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    return null;
  }
};
