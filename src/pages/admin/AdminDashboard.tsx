import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Users,
    Package,
    ShoppingCart,
    DollarSign,
    TrendingUp,
    Activity,
    AlertCircle,
    Eye,
    CheckCircle,
    XCircle,
    Tag,
    Database
} from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';

interface DashboardStats {
    totalUsers: number;
    totalProducts: number;
    activeProducts: number;
    totalOrders: number;
    totalRevenue: number;
    totalInventoryValue: number;
    pendingOrders: number;
    newUsers: number;
    inStockProducts: number;
    outOfStockProducts: number;
    totalCategories: number;
    recentActivity: ActivityItem[];
    alerts: AlertItem[];
}

interface ActivityItem {
    id: string;
    type: 'order' | 'user' | 'product';
    message: string;
    timestamp: string;
}

interface AlertItem {
    id: string;
    type: 'warning' | 'error' | 'info';
    message: string;
    action?: string;
}

const AdminDashboard = () => {
    const { admin } = useAdminAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<DashboardStats>({
        totalUsers: 0,
        totalProducts: 0,
        activeProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        totalInventoryValue: 0,
        pendingOrders: 0,
        newUsers: 0,
        inStockProducts: 0,
        outOfStockProducts: 0,
        totalCategories: 0,
        recentActivity: [],
        alerts: []
    });

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const apiUrl = import.meta.env.VITE_API_URL;
                const response = await fetch(`${apiUrl}/admin/dashboard/stats`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    setStats(data);
                } else {
                    setStats({
                        totalUsers: 1247,
                        totalProducts: 156,
                        activeProducts: 142,
                        totalOrders: 2840,
                        totalRevenue: 125000,
                        totalInventoryValue: 2450000,
                        pendingOrders: 23,
                        newUsers: 45,
                        inStockProducts: 142,
                        outOfStockProducts: 14,
                        totalCategories: 10,
                        recentActivity: [
                            { id: '1', type: 'order', message: 'New order #12345 from John Doe', timestamp: '2 minutes ago' },
                            { id: '2', type: 'user', message: 'New user registration: jane@example.com', timestamp: '5 minutes ago' },
                            { id: '3', type: 'product', message: 'Product "Digital Thermometer" updated', timestamp: '10 minutes ago' }
                        ],
                        alerts: [
                            { id: '1', type: 'warning', message: '5 products are low in stock', action: 'View Inventory' },
                            { id: '2', type: 'info', message: '23 orders pending approval', action: 'Review Orders' }
                        ]
                    });
                }
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        const fetchProductStats = async () => {
            try {
                const apiUrl = import.meta.env.VITE_API_URL;
                const productsResponse = await fetch(`${apiUrl}/admin/products`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (productsResponse.ok) {
                    const productsData = await productsResponse.json();
                    const products = productsData.products || productsData.data || [];
                    const inStock = products.filter((p: any) => p.inStock || (p.countInStock || 0) > 0).length;
                    const active = products.filter((p: any) => p.isActive !== false).length;
                    const outOfStock = products.filter((p: any) => !p.inStock && (p.countInStock || 0) === 0).length;

                    // Calculate total inventory value
                    const inventoryValue = products.reduce((total: number, product: any) => {
                        const price = product.price || 0;
                        const quantity = product.countInStock || product.quantity || 0;
                        return total + (price * quantity);
                    }, 0);

                    setStats(prev => ({
                        ...prev,
                        totalProducts: products.length,
                        activeProducts: active,
                        inStockProducts: inStock,
                        outOfStockProducts: outOfStock,
                        totalInventoryValue: inventoryValue
                    }));
                }

                const categoriesResponse = await fetch(`${apiUrl}/categories`, {
                    headers: { 'Content-Type': 'application/json' }
                });

                if (categoriesResponse.ok) {
                    const categoriesData = await categoriesResponse.json();
                    const categories = categoriesData.data || categoriesData || [];
                    setStats(prev => ({ ...prev, totalCategories: categories.length }));
                }
            } catch (error) {
                console.error('Failed to fetch product stats:', error);
            }
        };

        fetchDashboardData();
        fetchProductStats();
    }, []);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-KE', {
            style: 'currency',
            currency: 'KES',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const getActivityIcon = (type: string) => {
        switch (type) {
            case 'order': return <ShoppingCart className="h-4 w-4 text-blue-600" />;
            case 'user': return <Users className="h-4 w-4 text-green-600" />;
            case 'product': return <Package className="h-4 w-4 text-purple-600" />;
            default: return <Activity className="h-4 w-4 text-gray-600" />;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Welcome back, {admin?.name}!</h1>
                    <p className="text-gray-600 mt-1">Here's what's happening with your Medhelm Supplies platform today.</p>
                </div>
                <Badge variant="secondary" className="flex items-center gap-1">
                    <Activity className="h-3 w-3" />
                    {admin?.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                </Badge>
            </div>

            {/* Product Stats Row - ALL CLICKABLE */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Total Products - CLICKABLE */}
                <div
                    onClick={() => window.location.href = '/admin/products'}
                    style={{ cursor: 'pointer' }}
                    className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 hover:bg-blue-100 hover:border-blue-400 active:bg-blue-200 transition-all"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-blue-700 font-medium">Total Products</span>
                        <Package className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="text-3xl font-bold text-blue-800">{stats.totalProducts.toLocaleString()}</div>
                    <div className="text-xs text-blue-600 mt-1">Click to view all →</div>
                </div>

                {/* Active - CLICKABLE */}
                <div
                    onClick={() => window.location.href = '/admin/products?filter=active'}
                    style={{ cursor: 'pointer' }}
                    className="bg-green-50 border-2 border-green-200 rounded-xl p-4 hover:bg-green-100 hover:border-green-400 active:bg-green-200 transition-all"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-green-700 font-medium">Active</span>
                        <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="text-3xl font-bold text-green-800">{stats.activeProducts.toLocaleString()}</div>
                    <div className="text-xs text-green-600 mt-1">Click to view →</div>
                </div>

                {/* In Stock - CLICKABLE */}
                <div
                    onClick={() => window.location.href = '/admin/products?filter=in-stock'}
                    style={{ cursor: 'pointer' }}
                    className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 hover:bg-emerald-100 hover:border-emerald-400 active:bg-emerald-200 transition-all"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-emerald-700 font-medium">In Stock</span>
                        <Package className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div className="text-3xl font-bold text-emerald-800">{stats.inStockProducts.toLocaleString()}</div>
                    <div className="text-xs text-emerald-600 mt-1">Click to view →</div>
                </div>

                {/* Out of Stock - CLICKABLE */}
                <div
                    onClick={() => window.location.href = '/admin/products?filter=out-of-stock'}
                    style={{ cursor: 'pointer' }}
                    className="bg-red-50 border-2 border-red-200 rounded-xl p-4 hover:bg-red-100 hover:border-red-400 active:bg-red-200 transition-all"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-red-700 font-medium">Out of Stock</span>
                        <XCircle className="h-5 w-5 text-red-600" />
                    </div>
                    <div className="text-3xl font-bold text-red-800">{stats.outOfStockProducts.toLocaleString()}</div>
                    <div className="text-xs text-red-600 mt-1">Click to view →</div>
                </div>

                {/* Categories - CLICKABLE */}
                <div
                    onClick={() => window.location.href = '/admin/categories'}
                    style={{ cursor: 'pointer' }}
                    className="bg-purple-50 border-2 border-purple-200 rounded-xl p-4 hover:bg-purple-100 hover:border-purple-400 active:bg-purple-200 transition-all"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-purple-700 font-medium">Categories</span>
                        <Tag className="h-5 w-5 text-purple-600" />
                    </div>
                    <div className="text-3xl font-bold text-purple-800">{stats.totalCategories.toLocaleString()}</div>
                    <div className="text-xs text-purple-600 mt-1">Click to view →</div>
                </div>
            </div>

            {/* Inventory Value Card - Full Width - Full Content */}
            <div
                onClick={() => window.location.href = '/admin/products'}
                style={{ cursor: 'pointer' }}
                className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4 hover:bg-orange-100 hover:border-orange-400 active:bg-orange-200 transition-all"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center">
                            <Database className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <span className="text-sm text-orange-700 font-medium block">Total Inventory Value</span>
                            <span className="text-2xl font-bold text-orange-800 whitespace-nowrap">{formatCurrency(stats.totalInventoryValue)}</span>
                        </div>
                    </div>
                    <div className="text-sm text-orange-600">View inventory →</div>
                </div>
            </div>

            {/* Top Stats Row - Users, Orders, Revenue */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                            <span className="text-green-600 font-medium">+{stats.newUsers}</span> new this month
                        </p>
                    </CardContent>
                </Card>

                <div
                    onClick={() => window.location.href = '/admin/orders'}
                    style={{ cursor: 'pointer' }}
                    className="hover:shadow-lg transition-shadow rounded-lg"
                >
                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
                            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalOrders.toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground">
                                <span className="text-yellow-600 font-medium">{stats.pendingOrders}</span> pending
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">Revenue</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
                        <p className="text-xs text-muted-foreground">
                            <TrendingUp className="inline h-3 w-3 mr-1" />Total revenue
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="h-5 w-5" />Recent Activity
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {stats.recentActivity.length > 0 ? (
                                stats.recentActivity.map((activity) => (
                                    <div key={activity.id} className="flex items-start gap-3">
                                        {getActivityIcon(activity.type)}
                                        <div className="flex-1">
                                            <p className="text-sm font-medium">{activity.message}</p>
                                            <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-muted-foreground text-center py-4">No recent activity</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <AlertCircle className="h-5 w-5" />Alerts & Notifications
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {stats.alerts.length > 0 ? (
                                stats.alerts.map((alert) => (
                                    <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="flex-1">
                                            <Badge variant={alert.type === 'error' ? 'destructive' : alert.type === 'warning' ? 'secondary' : 'default'} className="mb-2">
                                                {alert.type}
                                            </Badge>
                                            <p className="text-sm">{alert.message}</p>
                                        </div>
                                        {alert.action && (
                                            <Button variant="outline" size="sm">
                                                <Eye className="h-3 w-3 mr-1" />{alert.action}
                                            </Button>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-muted-foreground text-center py-4">No alerts at this time</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Button variant="outline" className="w-full h-20 flex flex-col gap-2" onClick={() => window.location.href = '/admin/orders'}>
                            <ShoppingCart className="h-6 w-6" /><span>Manage Orders</span>
                        </Button>
                        <Button variant="outline" className="w-full h-20 flex flex-col gap-2" onClick={() => window.location.href = '/admin/products'}>
                            <Package className="h-6 w-6" /><span>Add Product</span>
                        </Button>
                        <Button variant="outline" className="w-full h-20 flex flex-col gap-2" onClick={() => window.location.href = '/admin/users'}>
                            <Users className="h-6 w-6" /><span>User Management</span>
                        </Button>
                        <Button variant="outline" className="w-full h-20 flex flex-col gap-2" onClick={() => window.location.href = '/admin/analytics'}>
                            <TrendingUp className="h-6 w-6" /><span>View Analytics</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminDashboard;
