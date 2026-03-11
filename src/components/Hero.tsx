import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Truck,
  ChevronRight,
  Star,
  Shield,
  Clock,
  Heart
} from 'lucide-react';
import blackFridayImage from '@/assets/black-friday.jpg';
import christmasOfferImage from '@/assets/christmas-offer.jpg';
import deliveryVehicleImage from '@/assets/delivery-vehicle.jpg';
import discountOffersImage from '@/assets/discount-offers.jpg';
import OrthopedicImage from '@/assets/Orthopedic.png';
import StethoscopeImage from '@/assets/Stethoscope.png';

const Hero = () => {
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const getCurrentDate = () => {
    const now = new Date();
    return {
      month: now.getMonth() + 1,
      day: now.getDate(),
      year: now.getFullYear()
    };
  };

  const currentDate = getCurrentDate();

  const isDateInRange = (startMonth: number, startDay: number, endMonth: number, endDay: number) => {
    const current = new Date(currentDate.year, currentDate.month - 1, currentDate.day);
    const start = new Date(currentDate.year, startMonth - 1, startDay);
    const end = new Date(currentDate.year, endMonth - 1, endDay);

    if (end < start) {
      return current >= start || current <= end;
    }

    return current >= start && current <= end;
  };

  const allHeroSlides = [
    {
      src: OrthopedicImage,
      alt: "Orthopedic Medical Equipment",
      badge: "Premium Quality",
      badgeColor: "bg-emerald-500",
      bgGradient: "from-emerald-50 via-white to-slate-50",
      heading: "Professional Orthopedic",
      subheading: ["Medical Equipment"],
      description: "Your trusted partner for orthopedic supplies and rehabilitation equipment. Quality you can rely on.",
      cta: {
        label: "Shop Now",
        onClick: () => navigate('/products')
      },
      features: [
        { icon: Shield, text: "ISO Certified" },
        { icon: Heart, text: "Patient Focused" }
      ]
    },
    {
      src: StethoscopeImage,
      alt: "Diagnostic Medical Equipment",
      badge: "Advanced Diagnostics",
      badgeColor: "bg-blue-500",
      bgGradient: "from-blue-50 via-white to-slate-50",
      heading: "Diagnostic Excellence",
      subheading: ["Medical Tools"],
      description: "State-of-the-art diagnostic equipment for accurate patient assessment. Precision in every detail.",
      cta: {
        label: "Shop Now",
        onClick: () => navigate('/products')
      },
      features: [
        { icon: Clock, text: "24/7 Support" }
      ]
    },
    {
      src: deliveryVehicleImage,
      alt: "Medical Delivery Service",
      badge: "Fast Delivery",
      badgeColor: "bg-orange-500",
      bgGradient: "from-orange-50 via-white to-slate-50",
      heading: "Nationwide Medical",
      subheading: ["Delivery Services"],
      description: "Fast and reliable delivery across Kenya. Same-day delivery available in Nairobi CBD.",
      cta: {
        label: "Learn More",
        onClick: () => navigate('/contact')
      },
      features: [
        { icon: Clock, text: "Same Day" },
        { icon: Shield, text: "Secure Handling" }
      ]
    },
    {
      src: blackFridayImage,
      alt: "Black Friday Medical Sale",
      badge: "BLACK FRIDAY",
      badgeColor: "bg-red-600",
      bgGradient: "from-red-50 via-white to-slate-50",
      heading: "Massive Savings",
      subheading: ["Up to 50% Off"],
      description: "Limited time offer on premium medical equipment. Don't miss out on our biggest sale of the year!",
      cta: {
        label: "Shop Now",
        onClick: () => navigate('/products')
      },
      dateRange: { startMonth: 11, startDay: 23, endMonth: 11, endDay: 30 },
      features: [
        { icon: Star, text: "Premium Brands" },
        { icon: Heart, text: "Best Value" }
      ]
    },
    {
      src: christmasOfferImage,
      alt: "Christmas Healthcare Promotion",
      badge: "CHRISTMAS SPECIAL",
      badgeColor: "bg-green-600",
      bgGradient: "from-green-50 via-white to-slate-50",
      heading: "Holiday Healthcare",
      subheading: ["Gift Medical Supplies"],
      description: "Special holiday pricing on medical equipment. Perfect gifts for healthcare professionals.",
      cta: {
        label: "Shop Now",
        onClick: () => navigate('/products')
      },
      dateRange: { startMonth: 12, startDay: 1, endMonth: 12, endDay: 31 },
      features: [
        { icon: Heart, text: "Gift Wrapping" },
        { icon: Star, text: "Special Prices" }
      ]
    },
    {
      src: discountOffersImage,
      alt: "Special Discount Offers",
      badge: "SPECIAL OFFERS",
      badgeColor: "bg-pink-500",
      bgGradient: "from-pink-50 via-white to-slate-50",
      heading: "Exclusive Deals",
      subheading: ["On Medical Supplies"],
      description: "Special discounts on essential medical supplies. Bulk pricing available for institutions.",
      cta: {
        label: "Shop Now",
        onClick: () => navigate('/products')
      },
      features: [
        { icon: Star, text: "Bulk Discounts" },
        { icon: Shield, text: "Quality Assured" }
      ]
    }
  ];

  const heroSlides = allHeroSlides.filter((slide) => {
    if (slide.dateRange === null) return true;
    if (slide.dateRange) {
      return isDateInRange(slide.dateRange.startMonth, slide.dateRange.startDay, slide.dateRange.endMonth, slide.dateRange.endDay);
    }
    return true;
  });

  const goToSlide = useCallback((index: number) => {
    setIsAnimating(true);
    setCurrentImageIndex(index);
    setTimeout(() => setIsAnimating(false), 500);
  }, []);

  // Auto-change slides every 6 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setCurrentImageIndex((prevIndex) =>
        prevIndex === heroSlides.length - 1 ? 0 : prevIndex + 1
      );
      setTimeout(() => setIsAnimating(false), 500);
    }, 6000);

    return () => clearInterval(interval);
  }, [heroSlides.length]);

  const currentSlide = heroSlides[currentImageIndex];

  return (
    <section className="relative w-full overflow-hidden">
      {/* Main Hero Container */}
      <div className={`relative w-full md:h-[75vh] lg:h-[85vh] overflow-hidden bg-gradient-to-r ${currentSlide.bgGradient} transition-all duration-700`}>

        {/* Mobile: Compact Hero with Image on Top, Text Below */}
        <div className="lg:hidden h-[55vh] sm:h-[60vh] flex flex-col">
          {/* Image Container - Top Half */}
          <div className="flex-1 relative flex items-center justify-center bg-slate-100 overflow-hidden">
            <img
              key={currentSlide.src}
              src={currentSlide.src}
              alt={currentSlide.alt}
              className="max-w-full max-h-full object-contain p-4"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = '/placeholder.svg';
                target.alt = 'Image not available';
              }}
            />
            {/* Badge overlay on image */}
            <div className={`absolute top-4 left-4 transform transition-all duration-500 ${isAnimating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
              <span className={`inline-flex items-center gap-1.5 ${currentSlide.badgeColor} text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg`}>
                <Star className="h-3 w-3" />
                {currentSlide.badge}
              </span>
            </div>
          </div>

          {/* Text Content - Bottom Below Image */}
          <div className="bg-white px-4 py-4 border-t border-slate-200">
            <h1 className={`text-xl sm:text-2xl font-bold text-slate-900 leading-tight mb-2 transform transition-all duration-500 delay-100 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
              {currentSlide.heading}
              <span className="block text-blue-600">{currentSlide.subheading[0]}</span>
            </h1>
            <p className={`text-sm text-slate-600 mb-3 line-clamp-2 transform transition-all duration-500 delay-150 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
              {currentSlide.description}
            </p>
            <div className={`flex flex-wrap items-center gap-2 transform transition-all duration-500 delay-200 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
              {currentSlide.cta && (
                <Button
                  size="lg"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg transition-all duration-300"
                  onClick={currentSlide.cta?.onClick}
                >
                  {currentSlide.cta?.label}
                  <ChevronRight className="ml-1.5 h-4 w-4" />
                </Button>
              )}
              <span className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white font-medium px-4 py-2 rounded-xl shadow-lg transition-all duration-300 cursor-pointer" onClick={() => navigate('/contact')}>
                <Truck className="h-4 w-4" />
                Same Day
              </span>
            </div>
          </div>
        </div>

        {/* Desktop: Side-by-Side Layout */}
        <div className="hidden lg:flex lg:flex-row h-full relative">
          {/* Left Side - Text Content */}
          <div className="w-[45%] xl:w-[42%] flex flex-col justify-center px-10 xl:px-16 py-12 relative z-10">
            <div className="max-w-xl">
              {/* Animated Badge */}
              <div className={`mb-4 transform transition-all duration-500 ${isAnimating ? 'opacity-0 -translate-x-4' : 'opacity-100 translate-x-0'}`}>
                <span className={`inline-flex items-center gap-2 ${currentSlide.badgeColor} text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg`}>
                  <Star className="h-4 w-4" />
                  {currentSlide.badge}
                </span>
              </div>

              {/* Animated Heading */}
              <h1 className={`text-4xl xl:text-5.5xl 2xl:text-6xl font-bold leading-tight mb-4 transform transition-all duration-500 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
                <span className="text-slate-900">
                  {currentSlide.heading}
                </span>
                <span className="block bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 bg-clip-text text-transparent">
                  {currentSlide.subheading[0]}
                </span>
              </h1>

              {/* Animated Description */}
              <p className={`text-lg xl:text-xl text-slate-600 mb-6 max-w-md leading-relaxed transform transition-all duration-500 delay-100 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
                {currentSlide.description}
              </p>

              {/* Feature Points */}
              <div className={`flex flex-wrap gap-3 mb-6 transform transition-all duration-500 delay-150 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
                {currentSlide.features?.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm border border-slate-200/50">
                    <feature.icon className="h-4 w-4 text-slate-600" />
                    <span className="text-sm font-medium text-slate-700">{feature.text}</span>
                  </div>
                ))}
              </div>

              {/* CTA Button and Delivery Badge Row */}
              <div className={`flex flex-wrap items-center gap-4 transform transition-all duration-500 delay-200 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
                {currentSlide.cta && (
                  <Button
                    size="lg"
                    className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-6 py-3 rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 group"
                    onClick={currentSlide.cta?.onClick}
                  >
                    {currentSlide.cta?.label}
                    <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                )}

                {/* Fast Delivery Badge - Same size as CTA */}
                <span className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl shadow-xl transition-all duration-300 cursor-pointer" onClick={() => navigate('/contact')}>
                  <Truck className="h-5 w-5" />
                  Nairobi CBD - Same Day
                </span>
              </div>
            </div>
          </div>

          {/* Right Side - Image */}
          <div className="w-[55%] xl:w-[58%] relative flex items-center justify-center p-8">
            {/* Decorative Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-br from-blue-100/50 to-transparent rounded-full blur-3xl"></div>
              <div className="absolute bottom-1/4 right-1/3 w-64 h-64 bg-gradient-to-tl from-emerald-100/50 to-transparent rounded-full blur-3xl"></div>
            </div>

            {/* Main Image Container with Animation */}
            <div className={`relative transform transition-all duration-700 ${isAnimating ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
              {/* Image Frame/Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-emerald-500/20 rounded-3xl blur-2xl transform scale-105"></div>

              {/* Main Image */}
              <img
                src={currentSlide.src}
                alt={currentSlide.alt}
                className="relative z-10 max-w-full max-h-[500px] xl:max-h-[600px] object-contain drop-shadow-2xl"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = '/placeholder.svg';
                  target.alt = 'Image not available';
                }}
              />

              {/* Floating Certified Badge - Top Right */}
              <div className="absolute -top-4 -right-4 z-20 bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-white/50 animate-bounce" style={{ animationDuration: '3s' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Certified</p>
                    <p className="text-xs text-slate-500">Medical Grade</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Background Decorative Elements (Desktop Only) */}
        <div className="hidden lg:block absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 left-10 w-40 h-40 bg-primary/5 rounded-full"></div>
          <div className="absolute bottom-20 right-10 w-48 h-48 bg-accent/5 rounded-full"></div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
