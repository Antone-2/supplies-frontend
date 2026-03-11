interface ImportMetaEnv {
  readonly DEV: boolean;
  readonly PROD: boolean;
  readonly MODE: string;
  readonly VITE_API_URL?: string;
  readonly VITE_SOCIAL_FACEBOOK?: string;
  readonly VITE_SOCIAL_TWITTER?: string;
  readonly VITE_SOCIAL_INSTAGRAM?: string;
  readonly VITE_SOCIAL_LINKEDIN?: string;
  readonly VITE_COMPANY_EMAIL?: string;
  readonly VITE_WHATSAPP_NUMBER?: string;
  readonly VITE_PESAPAL_CONSUMER_KEY: string;
  readonly VITE_PESAPAL_CONSUMER_SECRET: string;
  readonly VITE_PESAPAL_BASE_URL?: string;
  readonly VITE_PESAPAL_API_PATH?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
