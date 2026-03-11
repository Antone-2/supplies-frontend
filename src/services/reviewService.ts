import { dataLoader } from '@/lib/utils';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';

if (!import.meta.env.VITE_API_URL) {
  console.warn('VITE_API_URL is not set in environment variables — using default backend URL.');
}

export interface Review {
  _id?: string;
  product: string;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReviewData {
  productId: string;
  rating: number;
  comment: string;
}

class ReviewService {
  private async makeRequest<T>(url: string, options?: RequestInit): Promise<T> {
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
          ...options?.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Review API request failed:', error);
      throw error;
    }
  }


  async createReview(reviewData: CreateReviewData): Promise<{ message: string; review: Review }> {
    return this.makeRequest<{ message: string; review: Review }>('/users/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });
  }


  async getProductReviews(productId: string): Promise<Review[]> {
    return dataLoader.loadWithGuarantee(
      () => this.makeRequest<{ reviews: Review[] }>(`/products/${productId}/reviews`).then(res => res.reviews || []),
      [() => []],
      { cacheKey: `reviews_${productId}`, retries: 2 }
    );
  }


  async getUserReviews(): Promise<Review[]> {
    const response = await this.makeRequest<{ reviews: Review[] }>('/users/reviews');
    return response.reviews || [];
  }


  async updateReview(reviewId: string, reviewData: Partial<CreateReviewData>): Promise<Review> {
    return this.makeRequest<Review>(`/reviews/${reviewId}`, {
      method: 'PUT',
      body: JSON.stringify(reviewData),
    });
  }


  async deleteReview(reviewId: string): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/reviews/${reviewId}`, {
      method: 'DELETE',
    });
  }


  async hasUserReviewedProduct(productId: string): Promise<boolean> {
    try {
      const userReviews = await this.getUserReviews();
      return userReviews.some(review => review.product === productId);
    } catch (error) {
      console.error('Error checking user review status:', error);
      return false;
    }
  }


  async hasUserPurchasedProduct(productId: string): Promise<boolean> {
    try {
      const response = await this.makeRequest<{ hasPurchased: boolean; orderNumber?: string; debug?: any }>(`/users/purchase-verification/${productId}`);
      console.log('[ReviewService] Purchase verification response:', response);
      return response.hasPurchased || false;
    } catch (error) {
      console.error('Error checking user purchase status:', error);
      return false;
    }
  }
}

export const reviewService = new ReviewService();
