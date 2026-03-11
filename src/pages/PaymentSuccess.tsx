import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useCart } from '@/context/CartContext';
import pesapalService from '@/services/pesapalService';

const PaymentSuccess = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [countdown, setCountdown] = useState(10);
    const [paymentStatus, setPaymentStatus] = useState<'verifying' | 'success' | 'failed'>('verifying');
    const { clearCart } = useCart();

    useEffect(() => {
        const verifyPayment = async () => {
            try {

                const orderTrackingId = searchParams.get('OrderTrackingId');
                const merchantReference = searchParams.get('pesapal_merchant_reference');

                console.log(' Verifying payment with PesaPal...', { orderTrackingId, merchantReference });

                if (!orderTrackingId) {
                    console.error(' No OrderTrackingId found in URL parameters');
                    setPaymentStatus('failed');
                    toast.error('Payment Verification Failed', {
                        description: 'Missing payment tracking information. Please contact support.'
                    });
                    return;
                }


                const pendingOrderData = localStorage.getItem('pendingOrder');
                if (!pendingOrderData) {
                    console.error(' No pending order data found');
                    setPaymentStatus('failed');
                    toast.error('Payment Verification Failed', {
                        description: 'Order information not found. Please contact support.'
                    });
                    return;
                }

                const pendingOrder = JSON.parse(pendingOrderData);


                const transactionData = await pesapalService.getTransactionStatus(orderTrackingId);
                console.log(' PesaPal transaction status:', transactionData);

                const status = transactionData.status || transactionData.status_code || 'unknown';
                const statusLower = status.toLowerCase();

                let isPaymentSuccessful = false;
                if (statusLower.includes('completed') || statusLower.includes('success') || statusLower.includes('paid')) {
                    isPaymentSuccessful = true;
                }

                if (isPaymentSuccessful) {
                    setPaymentStatus('success');


                    try {
                        const updateResponse = await fetch(`${import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1'}/orders/${pendingOrder.orderId}/payment-status`, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                paymentStatus: 'paid',
                                transactionId: orderTrackingId,
                                pesapalStatus: status
                            })
                        });

                        if (updateResponse.ok) {
                            console.log(' Order status updated successfully');
                            clearCart();
                            localStorage.removeItem('pendingOrder');
                        } else {
                            console.warn('️ Failed to update order status in backend');
                        }
                    } catch (updateError) {
                        console.warn('️ Failed to update order status:', updateError);
                    }

                    toast.success('Payment Successful!', {
                        description: 'Your order has been processed successfully.',
                        duration: 5000
                    });
                } else {
                    setPaymentStatus('failed');
                    toast.error('Payment Failed', {
                        description: `Payment status: ${status}. Please try again or contact support.`
                    });
                }

            } catch (error) {
                console.error(' Payment verification error:', error);
                setPaymentStatus('failed');
                toast.error('Payment Verification Error', {
                    description: 'Failed to verify payment status. Please contact support.'
                });
            }
        };

        verifyPayment();


        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    if (paymentStatus === 'success') {
                        navigate('/', { replace: true });
                    }
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [navigate, searchParams, paymentStatus, clearCart]);

    const handleGoHome = () => {
        navigate('/', { replace: true });
    };

    const renderStatusIcon = () => {
        if (paymentStatus === 'verifying') {
            return (
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-6">
                    <svg className="h-6 w-6 text-blue-600 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                    </svg>
                </div>
            );
        } else if (paymentStatus === 'success') {
            return (
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-6">
                    <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                </div>
            );
        } else {
            return (
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-6">
                    <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </div>
            );
        }
    };

    const renderStatusMessage = () => {
        if (paymentStatus === 'verifying') {
            return {
                title: 'Verifying Payment...',
                description: 'Please wait while we verify your payment with PesaPal.'
            };
        } else if (paymentStatus === 'success') {
            return {
                title: 'Payment Successful!',
                description: 'Thank you for your purchase! Your order has been processed successfully and you will receive a confirmation email shortly.'
            };
        } else {
            return {
                title: 'Payment Failed',
                description: 'Your payment could not be processed. Please try again or contact our support team.'
            };
        }
    };

    const statusMessage = renderStatusMessage();

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
                {renderStatusIcon()}
                <h1 className="text-2xl font-bold text-gray-900 mb-4">
                    {statusMessage.title}
                </h1>

                <p className="text-gray-600 mb-6">
                    {statusMessage.description}
                </p>
                {(paymentStatus === 'success' || searchParams.get('pesapal_merchant_reference')) && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                        <p className="text-sm text-gray-600">
                            Order Reference: <span className="font-medium text-gray-900">
                                {searchParams.get('pesapal_merchant_reference') || 'Processing...'}
                            </span>
                        </p>
                        {searchParams.get('OrderTrackingId') && (
                            <p className="text-sm text-gray-600 mt-2">
                                Transaction ID: <span className="font-medium text-gray-900">
                                    {searchParams.get('OrderTrackingId')}
                                </span>
                            </p>
                        )}
                        {paymentStatus === 'success' && (
                            <p className="text-sm text-gray-600 mt-2">
                                Track your order anytime using the order reference above on our{' '}
                                <button
                                    onClick={() => navigate('/track-order')}
                                    className="text-blue-600 hover:text-blue-800 underline"
                                >
                                    Track Order page
                                </button>
                            </p>
                        )}
                    </div>
                )}
                {paymentStatus === 'success' && (
                    <p className="text-sm text-gray-500 mb-6">
                        Redirecting to home page in <span className="font-medium text-blue-600">{countdown}</span> seconds
                    </p>
                )}
                <div className="space-y-3">
                    {paymentStatus === 'success' ? (
                        <>
                            <button
                                onClick={handleGoHome}
                                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                            >
                                Continue Shopping
                            </button>
                            <button
                                onClick={() => navigate('/track-order')}
                                className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                            >
                                Track My Order
                            </button>
                        </>
                    ) : paymentStatus === 'failed' ? (
                        <>
                            <button
                                onClick={() => navigate('/checkout')}
                                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                            >
                                Try Again
                            </button>
                            <button
                                onClick={() => navigate('/contact')}
                                className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                            >
                                Contact Support
                            </button>
                        </>
                    ) : (
                        <div className="w-full bg-gray-100 text-gray-500 py-3 px-4 rounded-lg font-medium">
                            Verifying payment...
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;
