declare module '*.jpg' {
    const value: string;
    export default value;
}

declare module '*.png' {
    const value: string;
    export default value;
}

declare module '*.svg' {
    const value: string;
    export default value;
}

interface ImportMetaEnv {
    readonly VITE_API_URL: string;
    readonly VITE_COMPANY_EMAIL: string;
    readonly VITE_PRIVACY_EMAIL: string;
    readonly VITE_WHATSAPP_NUMBER: string;
    readonly VITE_SOCIAL_FACEBOOK: string;
    readonly VITE_SOCIAL_TWITTER: string;
    readonly VITE_SOCIAL_INSTAGRAM: string;
    readonly VITE_SOCIAL_LINKEDIN: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
