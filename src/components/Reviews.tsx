import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Star, User, Calendar, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generalReviewService, GeneralReview, CreateGeneralReviewData } from '@/services/generalReviewService';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';

const Reviews = () => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rating: 5,
    title: '',
    comment: ''
  });
  const [reviews, setReviews] = useState<GeneralReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const { user, isLoading: authLoading } = useAuth();
  const [canReview, setCanReview] = useState<boolean | null>(null);
  const [checkingEligibility, setCheckingEligibility] = useState(false);

  const { toast } = useToast();


  useEffect(() => {
    fetchReviews();
    checkGeneralReviewEligibility();
  }, []);

  const checkGeneralReviewEligibility = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      setCanReview(false);
      return;
    }

    try {
      setCheckingEligibility(true);
      const response = await fetch(`${API_URL}/users/general-review-eligibility`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCanReview(data.canReview);
      } else {
        setCanReview(false);
      }
    } catch (error) {
      console.error('Error checking review eligibility:', error);
      setCanReview(false);
    } finally {
      setCheckingEligibility(false);
    }
  };

  const fetchReviews = async () => {
    try {
      setLoading(true);

      const response = await generalReviewService.getGeneralReviews(1, 4);
      setReviews(response.reviews);


      const avgRating = response.reviews.length > 0
        ? response.reviews.reduce((acc, review) => acc + review.rating, 0) / response.reviews.length
        : 0;
      setAverageRating(avgRating);
      setTotalReviews(response.pagination.totalReviews);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast({
        title: "Error",
        description: "Failed to load reviews",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.title || !formData.comment) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);

    try {
      const reviewData: CreateGeneralReviewData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        rating: formData.rating,
        title: formData.title.trim(),
        comment: formData.comment.trim()
      };

      await generalReviewService.createGeneralReview(reviewData);

      toast({
        title: "Review Submitted!",
        description: "Thank you for your feedback. Your review will appear on our website shortly.",
      });


      setFormData({
        name: '',
        email: '',
        rating: 5,
        title: '',
        comment: ''
      });
      setShowForm(false);


      fetchReviews();
    } catch (error) {
      console.error('Error submitting review:', error);
      toast({
        title: "Submission Failed",
        description: error instanceof Error ? error.message : "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
          }`}
      />
    ));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded w-3/4 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-300 rounded w-2/3 mx-auto"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-medical-heading">
            Client Reviews
          </h2>
          <p className="text-medical-body text-lg max-w-2xl mx-auto mb-4">
            See what healthcare professionals say about our medical supplies and services
          </p>
          {totalReviews > 0 && (
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="text-center">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-3xl font-bold text-primary">{averageRating.toFixed(1)}</span>
                  <div className="flex">
                    {renderStars(Math.round(averageRating))}
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Based on {totalReviews} reviews
                </p>
              </div>
            </div>
          )}

          {/* Review button - only show if user can review */}
          {!checkingEligibility && !authLoading && canReview && (
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-secondary hover:bg-secondary-light text-secondary-foreground"
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              Write a Review
            </Button>
          )}
          {!checkingEligibility && !authLoading && canReview === false && (
            <div className="text-sm text-muted-foreground mt-4">
              Only customers with delivered orders can write reviews.
            </div>
          )}
          {(checkingEligibility || authLoading) && (
            <div className="text-sm text-muted-foreground mt-4">
              Checking eligibility...
            </div>
          )}
        </div>
        {showForm && (
          <Card className="max-w-2xl mx-auto mb-12">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                Share Your Experience
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Name *</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      required
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Email *</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      required
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Rating *</label>
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, rating: i + 1 }))}
                        className="p-1"
                      >
                        <Star
                          className={`h-6 w-6 ${i < formData.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                            }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Review Title *</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    required
                    placeholder="Brief title for your review"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Your Review *</label>
                  <Textarea
                    value={formData.comment}
                    onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
                    required
                    placeholder="Share your experience with our products and services..."
                    rows={4}
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    className="bg-primary hover:bg-primary-light"
                    disabled={submitting}
                  >
                    {submitting ? "Submitting..." : "Submit Review"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.slice(0, 4).map((review) => (
              <Card key={review._id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 p-2 rounded-full">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-foreground">{review.name}</h4>
                          {review.isApproved && (
                            <Badge variant="secondary" className="text-xs">
                              Verified
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {formatDate(review.createdAt)}
                        </div>
                      </div>
                    </div>
                    <div className="flex">
                      {renderStars(review.rating)}
                    </div>
                  </div>

                  <h5 className="font-medium text-foreground mb-2">{review.title}</h5>
                  <p className="text-muted-foreground leading-relaxed">{review.comment}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Reviews Yet</h3>
            <p className="text-gray-500">Be the first to share your experience!</p>
          </div>
        )}
        {reviews.length > 4 && (
          <div className="text-center mt-6">
            <Link to="/reviews">
              <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                View All Reviews ({reviews.length})
              </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default Reviews;
