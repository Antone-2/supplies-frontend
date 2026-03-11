import { Button } from '@/components/ui/button';
import { Link } from "react-router-dom";
import {
  Facebook,
  Instagram,
  Linkedin,
  Phone,
  Mail,
  MapPin,
  Clock
} from 'lucide-react';


const XIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="currentColor"
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);


const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="currentColor"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893A11.821 11.821 0 0020.525 3.488" />
  </svg>
);
import MedhelmLogo from '@/assets/medhelm-logo.svg';
import NewsletterSubscription from '@/components/NewsletterSubscription';

const Footer = () => {
  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="py-4 md:py-6 lg:py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto mb-3 md:mb-4 lg:mb-6">
            <NewsletterSubscription />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <img src={MedhelmLogo} alt="Medhelm Supplies" className="h-28 w-28 md:h-32 md:w-32 lg:h-56 lg:w-56" />

              </div>
              <p className="text-primary-foreground/80 mb-4 leading-relaxed">
                Your trusted partner for quality medical supplies and equipment in Kenya.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="hover:bg-white/10 p-2"
                  asChild
                >
                  <a href={import.meta.env.VITE_SOCIAL_FACEBOOK} target="_blank" rel="noopener noreferrer">
                    <Facebook className="icon-fixed h-4 w-4" />
                  </a>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hover:bg-white/10 p-2"
                  asChild
                >
                  <a href={import.meta.env.VITE_SOCIAL_TWITTER} target="_blank" rel="noopener noreferrer">
                    <XIcon className="icon-fixed h-4 w-4" />
                  </a>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hover:bg-white/10 p-2"
                  asChild
                >
                  <a href={import.meta.env.VITE_SOCIAL_INSTAGRAM} target="_blank" rel="noopener noreferrer">
                    <Instagram className="icon-fixed h-4 w-4" />
                  </a>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hover:bg-white/10 p-2"
                  asChild
                >
                  <a href={import.meta.env.VITE_SOCIAL_LINKEDIN} target="_blank" rel="noopener noreferrer">
                    <Linkedin className="icon-fixed h-4 w-4" />
                  </a>
                </Button>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-3 md:mb-4 lg:mb-5 text-white font-playfair">Quick Links</h4>
              <ul className="space-y-2 md:space-y-3">
                <li><Link to="/" className="text-primary-foreground/80 hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/products" className="text-primary-foreground/80 hover:text-white transition-colors">Products</Link></li>
                <li><Link to="/categories" className="text-primary-foreground/80 hover:text-white transition-colors">Categories</Link></li>
                <li><Link to="/reviews" className="text-primary-foreground/80 hover:text-white transition-colors">Reviews</Link></li>
              </ul>
            </div>
            <div className="px-4">
              <h4 className="text-lg font-semibold mb-3 md:mb-4 lg:mb-5 text-white font-playfair">Customer Service</h4>
              <ul className="space-y-2 md:space-y-3">
                <li><Link to="/track-order" className="text-primary-foreground/80 hover:text-white transition-colors">Track Your Order</Link></li>
                <li><Link to="/returns" className="text-primary-foreground/80 hover:text-white transition-colors">Returns & Refunds</Link></li>
                <li><Link to="/delivery-policy" className="text-primary-foreground/80 hover:text-white transition-colors">Delivery Policy</Link></li>
                <li><Link to="/terms" className="text-primary-foreground/80 hover:text-white transition-colors">Terms & Conditions</Link></li>
                <li><Link to="/privacy" className="text-primary-foreground/80 hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="/cookies" className="text-primary-foreground/80 hover:text-white transition-colors">Cookie Notice</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-3 md:mb-4 lg:mb-5 text-white font-playfair">Contact Us</h4>
              <div className="space-y-3 md:space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="icon-fixed h-5 w-5 mt-1 text-white" />
                  <div>
                    <p className="text-primary-foreground/80">
                      Nairobi CBD<br />
                      Tsavo Road Benjoe House, 2nd Floor Shop C6
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="icon-fixed h-5 w-5 text-white" />
                  <p className="text-primary-foreground/80">+254 746 020 323</p>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="icon-fixed h-5 w-5 text-white" />
                  <p className="text-primary-foreground/80">{import.meta.env.VITE_COMPANY_EMAIL || 'info@medhelmsupplies.com'}</p>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="icon-fixed h-5 w-5 mt-1 text-white" />
                  <div>
                    <p className="text-primary-foreground/80">
                      Mon - Fri: 8:00 AM - 6:00 PM<br />
                      Sat: 9:00 AM - 4:00 PM<br />
                      Sun: Emergency only
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-primary text-primary-foreground border-t border-white/10 py-6 md:py-8 lg:py-10">
            <div className="container mx-auto px-4">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 lg:gap-8">
                <div className="flex-shrink-0">
                  <p className="text-primary-foreground/60 text-sm font-inter font-medium">
                    © 2025 Medhelm Supplies. All rights reserved.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 lg:gap-8 w-full lg:w-auto">
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-sm text-primary-foreground/60 font-semibold">Developer</span>
                    <div className="flex gap-2">
                      <a
                        href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '254726238126'}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-foreground/60 hover:text-green-400 transition-colors"
                        title="WhatsApp"
                      >
                        <WhatsAppIcon className="icon-fixed h-4 w-4" />
                      </a>
                      <a
                        href="mailto:onyangoantone1@gmail.com"
                        className="text-primary-foreground/60 hover:text-red-400 transition-colors"
                        title="Gmail"
                      >
                        <Mail className="icon-fixed h-4 w-4" />
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 text-sm text-primary-foreground/60">
                    <span className="font-semibold flex-shrink-0">Payments:</span>
                    <div className="flex flex-wrap gap-3 sm:gap-4">
                      <span className="flex items-center gap-1">
                        <Phone className="icon-fixed h-4 w-4" />
                        <span>M-Pesa</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="icon-fixed h-4 w-4" />
                        <span>Airtel Money</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Mail className="icon-fixed h-4 w-4" />
                        <span>PayPal</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="icon-fixed h-4 w-4" />
                        <span>Bank Transfer</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;