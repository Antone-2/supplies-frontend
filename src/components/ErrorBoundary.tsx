import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { dataLoader } from '@/lib/utils';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
    onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
    hasError: boolean;
    error?: Error;
    isRetrying: boolean;
    retryCount: number;
    isOnline: boolean;
}

class ErrorBoundary extends Component<Props, State> {
    private maxRetries = 3;
    private retryTimeout: NodeJS.Timeout | null = null;

    public state: State = {
        hasError: false,
        isRetrying: false,
        retryCount: 0,
        isOnline: navigator.onLine
    };

    public static getDerivedStateFromError(error: Error): State {
        return {
            hasError: true,
            error,
            isRetrying: false,
            retryCount: 0,
            isOnline: navigator.onLine
        };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);


        this.props.onError?.(error, errorInfo);


        if (this.isNetworkError(error) && this.state.retryCount < this.maxRetries) {
            this.handleAutoRetry();
        }
    }

    private isNetworkError(error: Error): boolean {
        const networkErrorMessages = [
            'fetch',
            'network',
            'connection',
            'timeout',
            'offline',
            'Failed to fetch'
        ];

        return networkErrorMessages.some(msg =>
            error.message.toLowerCase().includes(msg.toLowerCase())
        );
    }

    private handleAutoRetry = () => {
        this.setState(prevState => ({
            isRetrying: true,
            retryCount: prevState.retryCount + 1
        }));


        this.retryTimeout = setTimeout(async () => {
            const networkAvailable = await dataLoader.waitForNetwork(5000);

            if (networkAvailable) {

                this.setState({
                    hasError: false,
                    error: undefined,
                    isRetrying: false
                });
            } else {
                this.setState({ isRetrying: false });
            }
        }, 2000);
    };

    private handleManualRetry = () => {
        window.location.reload();
    };

    private handleGoOffline = () => {

        console.log('Switching to offline mode...');

    };

    componentDidMount() {

        window.addEventListener('online', this.handleOnline);
        window.addEventListener('offline', this.handleOffline);
    }

    componentWillUnmount() {
        window.removeEventListener('online', this.handleOnline);
        window.removeEventListener('offline', this.handleOffline);

        if (this.retryTimeout) {
            clearTimeout(this.retryTimeout);
        }
    }

    private handleOnline = () => {
        this.setState({ isOnline: true });
        if (this.state.hasError && this.state.error && this.isNetworkError(this.state.error)) {
            this.handleAutoRetry();
        }
    };

    private handleOffline = () => {
        this.setState({ isOnline: false });
    };

    public render() {
        if (this.state.hasError) {

            if (this.props.fallback) {
                return this.props.fallback;
            }

            const isNetworkError = this.state.error && this.isNetworkError(this.state.error);

            return (
                <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 p-4">
                    <Card className="max-w-md w-full shadow-xl border-0">
                        <CardHeader className="text-center pb-4">
                            <div className="mx-auto mb-4 p-3 bg-red-100 rounded-full w-fit">
                                {isNetworkError ? (
                                    this.state.isOnline ? <Wifi className="h-8 w-8 text-red-600" /> : <WifiOff className="h-8 w-8 text-red-600" />
                                ) : (
                                    <AlertTriangle className="h-8 w-8 text-red-600" />
                                )}
                            </div>
                            <CardTitle className="text-xl font-semibold text-gray-900">
                                {isNetworkError ? 'Connection Problem' : 'Something went wrong'}
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            <p className="text-gray-600 text-center leading-relaxed">
                                {isNetworkError ? (
                                    this.state.isOnline ?
                                        'Unable to connect to our servers. Please check your connection and try again.' :
                                        'You appear to be offline. Please check your internet connection.'
                                ) : (
                                    'We encountered an unexpected error. Our team has been notified.'
                                )}
                            </p>

                            {this.state.isRetrying && (
                                <div className="flex items-center justify-center gap-2 text-sm text-blue-600">
                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                    Retrying connection... ({this.state.retryCount}/{this.maxRetries})
                                </div>
                            )}

                            <div className="flex gap-3">
                                <Button
                                    onClick={this.handleManualRetry}
                                    className="flex-1"
                                    disabled={this.state.isRetrying}
                                >
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Try Again
                                </Button>

                                {isNetworkError && !this.state.isOnline && (
                                    <Button
                                        variant="outline"
                                        onClick={this.handleGoOffline}
                                        className="flex-1"
                                    >
                                        Go Offline
                                    </Button>
                                )}
                            </div>

                            {process.env.NODE_ENV === 'development' && this.state.error && (
                                <details className="mt-4 p-3 bg-gray-50 rounded-lg text-xs">
                                    <summary className="cursor-pointer font-medium text-gray-700">
                                        Error Details (Development)
                                    </summary>
                                    <pre className="mt-2 text-red-600 whitespace-pre-wrap">
                                        {this.state.error.message}
                                        {this.state.error.stack && `\n\n${this.state.error.stack}`}
                                    </pre>
                                </details>
                            )}
                        </CardContent>
                    </Card>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
