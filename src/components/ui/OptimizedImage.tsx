import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    aspectRatio?: 'square' | 'video' | 'portrait' | 'landscape';
    priority?: boolean;
    objectFit?: 'cover' | 'contain' | 'fill';
    className?: string;
    showSkeleton?: boolean;
    sizes?: string; // Add sizes attribute for responsive images
}

const aspectRatioClasses = {
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]',
    landscape: 'aspect-[4/3]',
};

const objectFitClasses = {
    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
};

const OptimizedImage = ({
    src,
    alt,
    width,
    height,
    aspectRatio = 'square',
    priority = false,
    objectFit = 'cover',
    className,
    showSkeleton = true,
    onLoad,
    ...props
}: OptimizedImageProps) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [isInView, setIsInView] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);

    // Use Intersection Observer for lazy loading
    useEffect(() => {
        if (priority) {
            setIsInView(true);
            return;
        }

        // If the element is already visible (e.g. inside a dialog/modal) mark it in-view immediately
        if (imgRef.current) {
            const rect = imgRef.current.getBoundingClientRect();
            if (rect.width > 0 || rect.height > 0) {
                setIsInView(true);
                return;
            }
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsInView(true);
                        observer.disconnect();
                    }
                });
            },
            {
                rootMargin: '100px',
                threshold: 0.01,
            }
        );

        if (imgRef.current) {
            observer.observe(imgRef.current);
        }

        return () => observer.disconnect();
    }, [priority, src]);

    const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        setIsLoaded(true);
        if (onLoad) onLoad(e);
    };

    const handleError = () => {
        setHasError(true);
        setIsLoaded(true);
        // Try to use fallback image if the main image fails
        if (src !== '/placeholder.svg') {
            // Keep the broken image src but mark as error for placeholder display
        }
    };

    // Default placeholder dimensions based on aspect ratio
    const getDefaultDimensions = () => {
        if (width && height) return { width, height };
        switch (aspectRatio) {
            case 'square':
                return { width: 400, height: 400 };
            case 'video':
                return { width: 640, height: 360 };
            case 'portrait':
                return { width: 300, height: 400 };
            case 'landscape':
                return { width: 400, height: 300 };
            default:
                return { width: 400, height: 400 };
        }
    };

    const dims = getDefaultDimensions();

    return (
        <div
            ref={imgRef}
            className={cn(
                'relative overflow-hidden bg-gray-100',
                aspectRatioClasses[aspectRatio],
                className
            )}
            style={{
                width: width ? `${width}px` : '100%',
                height: height ? `${height}px` : 'auto',
            }}
        >
            {/* Loading skeleton */}
            {showSkeleton && !isLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse">
                    <Loader2 className="h-8 w-8 text-gray-300 animate-spin" />
                </div>
            )}

            {/* Error placeholder */}
            {hasError && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <svg
                        className="h-16 w-16 text-gray-300"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                    </svg>
                </div>
            )}

            {/* Actual image */}
            {isInView && !hasError && (
                <img
                    src={src}
                    alt={alt}
                    width={width || dims.width}
                    height={height || dims.height}
                    loading={priority ? 'eager' : 'lazy'}
                    decoding="async"
                    onLoad={handleLoad}
                    onError={handleError}
                    className={cn(
                        'w-full h-full transition-opacity duration-300',
                        objectFitClasses[objectFit],
                        isLoaded ? 'opacity-100' : 'opacity-0'
                    )}
                    {...props}
                />
            )}
        </div>
    );
};

export default OptimizedImage;
