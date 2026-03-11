import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Search,
  X,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProducts } from '@/context/ProductsContext';

const SearchFilter = () => {
  const {
    searchQuery,
    selectedCategory,
    selectedPriceRange,
    selectedAvailability,
    selectedBrand,
    selectedRating,
    setSearchQuery,
    setSelectedCategory,
    setSelectedPriceRange,
    setSelectedAvailability,
    setSelectedBrand,
    setSelectedRating,
    clearFilters,
    priceRanges,
    brands,
    categories
  } = useProducts();

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Calculate active filter count
  const activeFilterCount = [
    selectedCategory,
    selectedPriceRange,
    selectedAvailability,
    selectedBrand,
    selectedRating
  ].filter(Boolean).length;

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
  }, [setSearchQuery]);

  const handlePriceRangeSelect = useCallback((range: string) => {
    setSelectedPriceRange(range === 'all' ? '' : range);
  }, [setSelectedPriceRange]);

  const handleAvailabilitySelect = useCallback((availability: string) => {
    setSelectedAvailability(availability === 'all' ? '' : availability);
  }, [setSelectedAvailability]);

  const handleBrandSelect = useCallback((brand: string) => {
    setSelectedBrand(brand === 'all' ? '' : brand);
  }, [setSelectedBrand]);

  const handleRatingSelect = useCallback((rating: string) => {
    setSelectedRating(rating === 'all' ? '' : rating);
  }, [setSelectedRating]);

  const handleCategorySelect = useCallback((category: string) => {
    setSelectedCategory(category === 'all' ? '' : category);
  }, [setSelectedCategory]);

  const removeFilter = useCallback((filterType: string, value: string) => {
    switch (filterType) {
      case 'category':
        setSelectedCategory('');
        break;
      case 'price':
        setSelectedPriceRange('');
        break;
      case 'availability':
        setSelectedAvailability('');
        break;
      case 'brand':
        setSelectedBrand('');
        break;
      case 'rating':
        setSelectedRating('');
        break;
    }
  }, [setSelectedCategory, setSelectedPriceRange, setSelectedAvailability, setSelectedBrand, setSelectedRating]);

  const handleClearAll = useCallback(() => {
    clearFilters();
  }, [clearFilters]);

  // Get filter label for display
  const getFilterLabel = (type: string, value: string): string => {
    switch (type) {
      case 'category': return value;
      case 'price':
        const range = priceRanges.find(r => r.value === value);
        return range?.label || value;
      case 'availability':
        switch (value) {
          case 'in-stock': return 'In Stock';
          case 'out-of-stock': return 'Out of Stock';
          default: return value;
        }
      case 'brand': return value;
      case 'rating': return `${value}+ Stars`;
      default: return value;
    }
  };

  return (
    <div className="bg-white border-b border-gray-100 py-4 md:py-6 shadow-sm">
      <div className="container mx-auto px-4">
        {/* Search Bar - Modern and prominent */}
        <div className="relative mb-4 md:mb-6">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search for medical supplies, equipment, medications..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-12 pr-12 py-3 md:py-4 text-base md:text-lg bg-gray-50 border-2 border-gray-200 rounded-xl md:rounded-2xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-300 placeholder:text-gray-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-20 flex items-center pr-2"
            >
              <X className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
            </button>
          )}
          <button
            className="absolute inset-y-0 right-2 top-1/2 -translate-y-1/2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg md:rounded-xl font-medium transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2"
          >
            <span className="hidden sm:inline">Search</span>
            <Search className="h-4 w-4 sm:hidden" />
          </button>
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch">
          {/* Category Dropdown - Always Visible */}
          <div className="w-full sm:w-56">
            <Select value={selectedCategory || 'all'} onValueChange={handleCategorySelect}>
              <SelectTrigger className="w-full h-11 md:h-12 bg-white border-2 border-gray-200 rounded-lg focus:border-primary hover:border-primary/50 transition-colors">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent className="max-h-60">
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Price Range - Always Visible */}
          <div className="w-full sm:w-56">
            <Select value={selectedPriceRange || 'all'} onValueChange={handlePriceRangeSelect}>
              <SelectTrigger className="w-full h-11 md:h-12 bg-white border-2 border-gray-200 rounded-lg focus:border-primary hover:border-primary/50 transition-colors">
                <SelectValue placeholder="Select Price" />
              </SelectTrigger>
              <SelectContent className="max-h-60">
                <SelectItem value="all">All Prices</SelectItem>
                {priceRanges.map((range) => (
                  <SelectItem key={range.value} value={range.value}>
                    {range.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* More Filters Popover */}
          <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full sm:w-auto gap-2 h-11 md:h-12 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-colors justify-start"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center bg-primary text-white">
                    {activeFilterCount}
                  </Badge>
                )}
                <ChevronDown className="h-4 w-4 ml-auto" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 md:w-96 p-4" align="start">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-lg">Filter Products</h4>
                  {activeFilterCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleClearAll}
                      className="text-primary hover:text-primary/80 text-sm"
                    >
                      Clear All
                    </Button>
                  )}
                </div>

                <div className="grid gap-4">
                  {/* Availability */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Availability</label>
                    <Select value={selectedAvailability || 'all'} onValueChange={handleAvailabilitySelect}>
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="All items" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All items</SelectItem>
                        <SelectItem value="in-stock">In Stock</SelectItem>
                        <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Brand */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Brand</label>
                    <Select value={selectedBrand || 'all'} onValueChange={handleBrandSelect}>
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="All brands" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All brands</SelectItem>
                        {brands.map((brand) => (
                          <SelectItem key={brand} value={brand}>
                            {brand}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Rating */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Rating</label>
                    <Select value={selectedRating || 'all'} onValueChange={handleRatingSelect}>
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="All ratings" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All ratings</SelectItem>
                        <SelectItem value="5">5 Stars</SelectItem>
                        <SelectItem value="4">4+ Stars</SelectItem>
                        <SelectItem value="3">3+ Stars</SelectItem>
                        <SelectItem value="2">2+ Stars</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  onClick={() => setIsFilterOpen(false)}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  Apply Filters
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          {/* Clear All Button - Only show when filters active */}
          {(selectedCategory || selectedPriceRange || selectedAvailability || selectedBrand || selectedRating) && (
            <Button
              variant="ghost"
              onClick={handleClearAll}
              className="gap-2 text-gray-500 hover:text-red-500 transition-colors h-11 md:h-12 px-3"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">Clear All</span>
            </Button>
          )}
        </div>

        {/* Active Filter Pills */}
        {(selectedCategory || selectedPriceRange || selectedAvailability || selectedBrand || selectedRating) && (
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-gray-100">
            <span className="text-sm text-gray-500 mr-2">Active:</span>
            {selectedCategory && (
              <Badge
                variant="secondary"
                className="gap-1 bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1 cursor-pointer transition-colors"
                onClick={() => removeFilter('category', selectedCategory)}
              >
                {getFilterLabel('category', selectedCategory)}
                <X className="h-3 w-3" />
              </Badge>
            )}
            {selectedPriceRange && (
              <Badge
                variant="secondary"
                className="gap-1 bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1 cursor-pointer transition-colors"
                onClick={() => removeFilter('price', selectedPriceRange)}
              >
                {getFilterLabel('price', selectedPriceRange)}
                <X className="h-3 w-3" />
              </Badge>
            )}
            {selectedAvailability && (
              <Badge
                variant="secondary"
                className="gap-1 bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1 cursor-pointer transition-colors"
                onClick={() => removeFilter('availability', selectedAvailability)}
              >
                {getFilterLabel('availability', selectedAvailability)}
                <X className="h-3 w-3" />
              </Badge>
            )}
            {selectedBrand && (
              <Badge
                variant="secondary"
                className="gap-1 bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1 cursor-pointer transition-colors"
                onClick={() => removeFilter('brand', selectedBrand)}
              >
                {getFilterLabel('brand', selectedBrand)}
                <X className="h-3 w-3" />
              </Badge>
            )}
            {selectedRating && (
              <Badge
                variant="secondary"
                className="gap-1 bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1 cursor-pointer transition-colors"
                onClick={() => removeFilter('rating', selectedRating)}
              >
                {getFilterLabel('rating', selectedRating)}
                <X className="h-3 w-3" />
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchFilter;
