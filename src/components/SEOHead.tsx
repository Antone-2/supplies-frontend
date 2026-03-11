import { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  image?: string;
}


const SEOHead = ({
  title = "Medhelm Supplies  - Quality Medical Equipment Kenya",
  description = "Premium medical supplies and equipment in Nairobi CBD, Kenya. Serving healthcare providers with quality diagnostic tools, surgical instruments, and medical supplies.",
  keywords = "medical supplies Kenya, medical equipment Nairobi CBD, healthcare supplies, surgical instruments, diagnostic tools, PPE Kenya, medical wholesale",
  canonical,
  image = "https://medhelmsupplies.co.ke/medhelm-logo.svg"
}: SEOHeadProps) => {
  const fullTitle = title.includes('Medhelm') ? title : `${title} | Medhelm Supplies `;
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const canonicalUrl = canonical || currentUrl;

  useEffect(() => {

    document.title = fullTitle;


    const setMetaTag = (name: string, content: string) => {
      let meta = document.querySelector(`meta[name="${name}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', name);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    const setPropertyTag = (property: string, content: string) => {
      let meta = document.querySelector(`meta[property="${property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };


    setMetaTag('description', description);
    setMetaTag('keywords', keywords);
    setMetaTag('google-adsense-account', 'ca-pub-3858389345779368');

    setPropertyTag('og:title', fullTitle);
    setPropertyTag('og:description', description);
    setPropertyTag('og:image', image);
    setPropertyTag('og:url', canonicalUrl);
    setPropertyTag('og:type', 'website');


    setMetaTag('twitter:card', 'summary_large_image');
    setMetaTag('twitter:title', fullTitle);
    setMetaTag('twitter:description', description);
    setMetaTag('twitter:image', image);


    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);
  }, [fullTitle, description, keywords, canonicalUrl, image]);

  return null;
};

export default SEOHead;
