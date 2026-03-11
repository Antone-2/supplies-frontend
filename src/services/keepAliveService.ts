
class KeepAliveService {
    private static instance: KeepAliveService;
    private intervalId: ReturnType<typeof setInterval> | null = null;
    private readonly PING_INTERVAL = 10 * 60 * 1000; // 10 minutes (Render sleeps after 15 min)
    private isRunning: boolean = false;

    private constructor() { }

    static getInstance(): KeepAliveService {
        if (!KeepAliveService.instance) {
            KeepAliveService.instance = new KeepAliveService();
        }
        return KeepAliveService.instance;
    }

    /**
     * Returns true when running against the local dev server
     */
    private isDev(): boolean {
        return import.meta.env.DEV === true ||
            (import.meta.env.VITE_API_URL || '').includes('localhost');
    }

    /**
     * Get the production backend base URL
     */
    private getApiUrl(): string {
        // Use the API URL directly - keep-alive is under /api/v1
        return import.meta.env.VITE_API_URL;
    }

    /**
     * Ping the server to keep it awake
     */
    async ping(): Promise<boolean> {
        try {
            // Try the routes endpoint first
            let response = await fetch(`${this.getApiUrl()}/keep-alive`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                console.log('[KeepAlive] Server is alive:', data.timestamp);
                return true;
            }

            // Fallback to direct health endpoint if keep-alive not available
            const baseUrl = this.getApiUrl().replace('/api/v1', '');
            response = await fetch(`${baseUrl}/api/health`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                console.log('[KeepAlive] Server is alive (fallback)');
                return true;
            }

            return false;
        } catch (error) {
            console.warn('[KeepAlive] Ping failed:', error);
            return false;
        }
    }

    /**
     * Health check - less frequent
     */
    async healthCheck(): Promise<boolean> {
        try {
            // Try the routes endpoint first
            const response = await fetch(`${this.getApiUrl()}/health`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) return true;

            // Fallback to server.js direct health endpoint
            const baseUrl = this.getApiUrl().replace('/api/v1', '');
            const fallbackResponse = await fetch(`${baseUrl}/api/health`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            return fallbackResponse.ok;
        } catch (error) {
            console.warn('[KeepAlive] Health check failed:', error);
            return false;
        }
    }

    /**
     * Start the keep-alive ping loop
     */
    start(): void {
        // No-op in development — local server doesn't need keep-alive pings
        if (this.isDev()) {
            console.log('[KeepAlive] Skipping in development mode');
            return;
        }

        if (this.isRunning) {
            console.log('[KeepAlive] Service already running');
            return;
        }

        // Initial ping immediately to wake up server
        this.ping();

        // Set up interval for periodic pings
        this.intervalId = setInterval(() => {
            this.ping();
        }, this.PING_INTERVAL);

        this.isRunning = true;
        console.log(`[KeepAlive] Service started (ping every ${this.PING_INTERVAL / 60000} minutes)`);
    }

    /**
     * Stop the keep-alive ping loop
     */
    stop(): void {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
        console.log('[KeepAlive] Service stopped');
    }

    /**
     * Check if service is running
     */
    getStatus(): { isRunning: boolean; intervalMinutes: number } {
        return {
            isRunning: this.isRunning,
            intervalMinutes: this.PING_INTERVAL / 60000,
        };
    }

    /**
     * Manual trigger to wake up the server
     */
    async wakeUp(): Promise<boolean> {
        console.log('[KeepAlive] Waking up server...');
        return this.ping();
    }
}

export const keepAliveService = KeepAliveService.getInstance();
export default KeepAliveService;
