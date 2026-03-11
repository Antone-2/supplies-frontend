import React, { useState, useMemo } from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface ShippingAddress {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    county: string;
    postalCode: string;
    deliveryLocation: string;
}


const Checkout = () => {
    const { cart, getTotalPrice, clearCart } = useCart();
    const items = cart;
    const total = getTotalPrice();
    const { user, token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
        fullName: user?.name || '',
        email: user?.email || '',
        phone: '',
        address: '',
        city: '',
        county: '',
        postalCode: '',
        deliveryLocation: ''
    });
    const [paymentMethod, setPaymentMethod] = useState('pesapal');
    const [shippingFee, setShippingFee] = useState<number>(0);
    const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);

    const paymentData = useMemo(() => {
        const amount = total + shippingFee;
        return {
            items: items.map(item => ({
                productId: item.product._id,
                name: item.product.name,
                quantity: item.quantity,
                price: item.product.price
            })),
            shippingAddress,
            totalAmount: amount,
            paymentMethod: 'pesapal',
            phone: shippingAddress.phone,
            email: shippingAddress.email,
            description: `Medhelm Supplies Order - ${items.length} item(s)`,
            callbackUrl: `${window.location.origin}/payment-success`,
            cancelUrl: `${window.location.origin}/payment-cancelled`
        };
    }, [items, shippingAddress, total, shippingFee]);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-KE', {
            style: 'currency',
            currency: 'KES',
            minimumFractionDigits: 0
        }).format(price);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setShippingAddress(prev => ({ ...prev, [name]: value }));


        if (name === 'deliveryLocation') {
            const freeDeliveryAreas = [
                'Nairobi CBD', 'Kiambu'
            ];
            if (freeDeliveryAreas.includes(value)) {
                setShippingFee(0);
            } else {
                setShippingFee(500);
            }
        }
    };

    const handlePaymentMethodChange = (method: string) => {
        setPaymentMethod(method);
    };

    const requiredFields = [
        'fullName', 'email', 'phone', 'address', 'city', 'county', 'deliveryLocation'
    ];

    const handlePayNowClick = async () => {
        if (isPaymentProcessing) return;

        try {
            for (const field of requiredFields) {
                const value = shippingAddress[field as keyof typeof shippingAddress];
                if (!value || (typeof value === 'string' && value.trim() === '')) {
                    toast.error('Validation Error', {
                        description: `Please fill in your ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}.`
                    });
                    return;
                }
            }

            setIsPaymentProcessing(true);
            setLoading(true);

            const orderPayload = {
                items: items.map(item => ({
                    productId: item.product._id,
                    name: item.product.name,
                    quantity: item.quantity,
                    price: item.product.price
                })),
                shippingAddress,
                totalAmount: paymentData.totalAmount,
                paymentMethod: 'pesapal',
                phone: shippingAddress.phone,
                email: shippingAddress.email,
                description: paymentData.description,
                callbackUrl: paymentData.callbackUrl,
                cancelUrl: paymentData.cancelUrl
            };

            const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            const paymentRes = await fetch(`${API_BASE_URL}/orders/initiate-payment`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderPayload)
            });

            if (!paymentRes.ok) {
                const err = await paymentRes.json().catch(() => ({}));
                throw new Error(err.message || 'Failed to create order and initiate payment');
            }

            const paymentInit = await paymentRes.json();
            if (!paymentInit.success || !paymentInit.paymentUrl || !paymentInit.orderId) {
                throw new Error(paymentInit.message || 'Order creation and payment initiation failed');
            }

            localStorage.setItem(
                'pendingOrder',
                JSON.stringify({
                    orderId: paymentInit.orderId,
                    amount: paymentData.totalAmount,
                    items,
                    shippingAddress,
                    timestamp: Date.now()
                })
            );

            clearCart();

            toast.success('Redirecting to PesaPal', {
                description: 'You will be redirected to complete your payment.'
            });

            window.location.href = paymentInit.paymentUrl;

        } catch (error) {
            console.error('Payment initiation failed:', error);

            const message =
                error instanceof Error ? error.message : 'Payment failed. Please try again.';

            toast.error('Payment Error', { description: message });

        } finally {
            setLoading(false);
            setIsPaymentProcessing(false);
        }
    };


    if (items.length === 0) {
        return (
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-2xl font-bold mb-4">Checkout</h1>
                <p>Your cart is empty. <a href="/products" className="text-blue-600">Continue shopping</a></p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <h1 className="text-3xl font-bold mb-6">Checkout</h1>
            <div className="mb-6 p-4 bg-blue-50 border border-blue-400 rounded-lg text-blue-900 text-center">
                <span className="font-semibold text-lg mb-2 block">All payments are securely processed via PesaPal.</span>
                <span>You can use M-Pesa, Airtel Money, PayPal, bank transfer, card, and more.</span>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Shipping Address</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input
                                id="fullName"
                                name="fullName"
                                value={shippingAddress.fullName}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                value={shippingAddress.email}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone</Label>
                            <Input
                                id="phone"
                                name="phone"
                                value={shippingAddress.phone}
                                onChange={handleInputChange}
                                placeholder="+2547xxxxxxxx"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="address">Address</Label>
                            <Input
                                id="address"
                                name="address"
                                value={shippingAddress.address}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Input
                                    id="city"
                                    name="city"
                                    value={shippingAddress.city}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="county">County</Label>
                                <Input
                                    id="county"
                                    name="county"
                                    value={shippingAddress.county}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="postalCode">Postal Code</Label>
                            <Input
                                id="postalCode"
                                name="postalCode"
                                value={shippingAddress.postalCode}
                                onChange={handleInputChange}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="deliveryLocation">Delivery Location</Label>
                            <select
                                id="deliveryLocation"
                                name="deliveryLocation"
                                value={shippingAddress.deliveryLocation}
                                onChange={handleInputChange}
                                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                required
                            >
                                <option value="">Select Location</option>
                                <optgroup label="Free Delivery (KES 0)">
                                    <option value="Nairobi CBD">Nairobi CBD</option>
                                    <option value="Kiambu">Kiambu</option>
                                </optgroup>
                                <optgroup label="Standard Delivery (KES 500)">
                                    <option value="Busia">Busia</option>
                                    <option value="Bungoma">Bungoma</option>
                                    <option value="El Wak">El Wak</option>
                                    <option value="Eldoret">Eldoret</option>
                                    <option value="Embu">Embu</option>
                                    <option value="Gilgil">Gilgil</option>
                                    <option value="Gigiri">Gigiri</option>
                                    <option value="Habaswein">Habaswein</option>
                                    <option value="Homa Bay">Homa Bay</option>
                                    <option value="Hurlingham">Hurlingham</option>
                                    <option value="Isiolo">Isiolo</option>
                                    <option value="Juja">Juja</option>
                                    <option value="Kakamega">Kakamega</option>
                                    <option value="Kapsabet">Kapsabet</option>
                                    <option value="Karen">Karen</option>
                                    <option value="Karuri">Karuri</option>
                                    <option value="Kenol">Kenol</option>
                                    <option value="Kericho">Kericho</option>
                                    <option value="Kikuyu">Kikuyu</option>
                                    <option value="Kileleshwa">Kileleshwa</option>
                                    <option value="Kilifi">Kilifi</option>
                                    <option value="Kilimani">Kilimani</option>
                                    <option value="Kimilili">Kimilili</option>
                                    <option value="Kiserian">Kiserian</option>
                                    <option value="Kisii">Kisii</option>
                                    <option value="Kisumu">Kisumu</option>
                                    <option value="Kitale">Kitale</option>
                                    <option value="Kitengela">Kitengela</option>
                                    <option value="Kitisuru">Kitisuru</option>
                                    <option value="Lavington">Lavington</option>
                                    <option value="Limuru">Limuru</option>
                                    <option value="Lodwar">Lodwar</option>
                                    <option value="Machakos">Machakos</option>
                                    <option value="Malindi">Malindi</option>
                                    <option value="Mandera">Mandera</option>
                                    <option value="Masalani">Masalani</option>
                                    <option value="Mavoko">Mavoko</option>
                                    <option value="Meru">Meru</option>
                                    <option value="Migori">Migori</option>
                                    <option value="Mombasa">Mombasa</option>
                                    <option value="Moyale">Moyale</option>
                                    <option value="Mtwapa">Mtwapa</option>
                                    <option value="Mumias">Mumias</option>
                                    <option value="Muranga">Muranga</option>
                                    <option value="Muthaiga">Muthaiga</option>
                                    <option value="Nakuru">Nakuru</option>
                                    <option value="Nanyuki">Nanyuki</option>
                                    <option value="Naivasha">Naivasha</option>
                                    <option value="Narok">Narok</option>
                                    <option value="Ngong">Ngong</option>
                                    <option value="Njoro">Njoro</option>
                                    <option value="Nyeri">Nyeri</option>
                                    <option value="Rosslyn">Rosslyn</option>
                                    <option value="Ruiru">Ruiru</option>
                                    <option value="Runda">Runda</option>
                                    <option value="Thika">Thika</option>
                                    <option value="Turi">Turi</option>
                                    <option value="Ukunda">Ukunda</option>
                                    <option value="Upper Hill">Upper Hill</option>
                                    <option value="Voi">Voi</option>
                                    <option value="Wajir">Wajir</option>
                                    <option value="Wanguru">Wanguru</option>
                                    <option value="Webuye">Webuye</option>
                                    <option value="Westlands">Westlands</option>
                                </optgroup>
                            </select>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Order Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-3">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Items in your order</h4>
                            {items.map((item, index) => (
                                <div key={`${item.product._id}-${index}`} className="flex items-start justify-between py-2 border-b border-gray-100 last:border-b-0">
                                    <div className="flex-1">
                                        <h5 className="font-medium text-sm leading-tight">{item.product.name}</h5>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-muted-foreground">Qty: {item.quantity}</span>
                                            <span className="text-xs text-muted-foreground">•</span>
                                            <span className="text-xs text-muted-foreground">Unit: {formatPrice(item.product.price)}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="font-semibold">{formatPrice(item.product.price * item.quantity)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Separator />
                        <div className="space-y-3">
                            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Order Summary</h4>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Subtotal ({items.reduce((sum, item) => sum + item.quantity, 0)} {items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? 'item' : 'items'})</span>
                                    <span>{formatPrice(total)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Shipping & Delivery</span>
                                    <span className={shippingFee === 0 ? 'text-green-600 font-medium' : ''}>
                                        {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
                                    </span>
                                </div>
                                <Separator />
                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total Amount</span>
                                    <span className="text-primary">{formatPrice(total + shippingFee)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm font-medium">Payment Method</Label>
                            <div className="space-y-2">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="payment"
                                        value="pesapal"
                                        checked={paymentMethod === 'pesapal'}
                                        onChange={() => handlePaymentMethodChange('pesapal')}
                                        className="rounded"
                                    />
                                    <span>PesaPal (Card/Bank/Mobile)</span>
                                </label>
                            </div>
                        </div>

                        <Button
                            className="w-full"
                            size="lg"
                            onClick={handlePayNowClick}
                            disabled={loading || isPaymentProcessing}
                            type="button"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Redirecting to PesaPal...
                                </>
                            ) : (
                                'Pay Now'
                            )}
                        </Button>

                        <p className="text-xs text-muted-foreground text-center">
                            Secure payment powered by PesaPal
                        </p>
                    </CardContent>
                </Card>
            </div>

        </div>
    );
};

export default Checkout;
