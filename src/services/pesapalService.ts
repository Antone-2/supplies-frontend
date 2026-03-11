interface TransactionStatus {
    status: string;
    status_code?: string;
    [key: string]: any;
}

class PesaPalService {
    private getAuthToken(): string {
        const consumerKey = import.meta.env.VITE_PESAPAL_CONSUMER_KEY;
        const consumerSecret = import.meta.env.VITE_PESAPAL_CONSUMER_SECRET;
        if (!consumerKey || !consumerSecret) {
            throw new Error('PesaPal credentials not configured');
        }
        const credentials = btoa(`${consumerKey}:${consumerSecret}`);
        return `Basic ${credentials}`;
    }

    async getTransactionStatus(orderTrackingId: string): Promise<TransactionStatus> {
        try {
            const baseUrl = import.meta.env.VITE_PESAPAL_BASE_URL || 'https://pay.pesapal.com/v3/api';
            const response = await fetch(`${baseUrl}/Transactions/GetTransactionStatus?orderTrackingId=${orderTrackingId}`, {
                method: 'GET',
                headers: {
                    'Authorization': this.getAuthToken(),
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`Failed to get transaction status: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching transaction status:', error);
            throw error;
        }
    }
}

const pesapalService = new PesaPalService();
export default pesapalService;