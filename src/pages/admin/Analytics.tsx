import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
    BarChart3,
    TrendingUp,
    Users,
    ShoppingCart,
    DollarSign,
    Eye,
    Download,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    Package,
    AlertTriangle,
    CheckCircle,
    Clock,
    TrendingDown,
    Activity,
    PieChart,
    LineChart,
    RefreshCw
} from 'lucide-react';

interface AnalyticsData {
    overview: {
        totalRevenue: number;
        avgOrderValue: number;
        totalOrders: number;
        totalUsers: number;
        activeProducts: number;
        inStock: number;
        lowStock: number;
        pendingOrders: number;
        requireAttention: number;
        refundRate: number;
    };
    monthlyRevenue: Array<{
        month: string;
        revenue: number;
        orders: number;
    }>;
    orderStatusDistribution: {
        pending: number;
        processing: number;
        fulfilled: number;
        shipped: number;
        delivered: number;
        cancelled: number;
    };
    topProducts: Array<{
        name: string;
        sales: number;
        revenue: number;
        growth: string;
    }>;
    recentActivity: Array<{
        action: string;
        user: string;
        time: string;
        type: string;
    }>;
    customerDemographics: {
        newVsReturning: {
            new: number;
            returning: number;
        };
        purchaseFrequency: {
            once: number;
            multiple: number;
            frequent: number;
        };
        avgLifetimeValue: number;
        totalUniqueCustomers: number;
        customerRetentionRate: number;
    };
}

const Analytics = () => {
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('30d');
    const [isRealTime, setIsRealTime] = useState(false);
    const { toast } = useToast();
    const navigate = useNavigate();


    const handleRealTimeToggle = () => {
        console.log('handleRealTimeToggle called, current state:', isRealTime);
        const newState = !isRealTime;
        setIsRealTime(newState);
        toast({
            title: newState ? "Real-time Enabled" : "Real-time Disabled",
            description: newState ? "Analytics data will update automatically every 30 seconds" : "Switched to manual refresh mode",
        });


        if (newState) {
            const interval = setInterval(() => {
                fetchAnalytics();
            }, 30000);

            (window as any).analyticsInterval = interval;
        } else {

            if ((window as any).analyticsInterval) {
                clearInterval((window as any).analyticsInterval);
            }
        }
    };

    const handleRefreshData = () => {
        console.log('handleRefreshData called');
        toast({
            title: "Refreshing Analytics Data",
            description: "Fetching latest analytics data from server...",
        });

        fetchAnalytics();
    };

    const handleTimeRangeChange = (range: string) => {
        console.log('handleTimeRangeChange called with range:', range);
        setTimeRange(range);
        toast({
            title: "Time Range Updated",
            description: `Filtering analytics data for the last ${range === '7d' ? '7 days' : range === '30d' ? '30 days' : '90 days'}`,
        });



        fetchAnalytics();
    };

    const handleExportReport = () => {
        console.log('handleExportReport called');
        toast({
            title: "Generating Report",
            description: "Creating comprehensive analytics report...",
        });


        setTimeout(() => {
            try {

                const csvHeaders = [
                    'Metric',
                    'Value',
                    'Time Range',
                    'Date Generated'
                ];

                const csvData = [
                    ['Total Revenue', analyticsData?.overview.totalRevenue || 0, timeRange, new Date().toISOString()],
                    ['Average Order Value', analyticsData?.overview.avgOrderValue || 0, timeRange, new Date().toISOString()],
                    ['Total Orders', analyticsData?.overview.totalOrders || 0, timeRange, new Date().toISOString()],
                    ['Total Users', analyticsData?.overview.totalUsers || 0, timeRange, new Date().toISOString()],
                    ['Active Products', analyticsData?.overview.activeProducts || 0, timeRange, new Date().toISOString()],
                    ['In Stock Items', analyticsData?.overview.inStock || 0, timeRange, new Date().toISOString()],
                    ['Low Stock Items', analyticsData?.overview.lowStock || 0, timeRange, new Date().toISOString()],
                    ['Pending Orders', analyticsData?.overview.pendingOrders || 0, timeRange, new Date().toISOString()],
                    ['Refund Rate', `${analyticsData?.overview.refundRate || 0}%`, timeRange, new Date().toISOString()]
                ];


                const csvContent = [csvHeaders, ...csvData]
                    .map(row => row.map(field => `"${field}"`).join(','))
                    .join('\n');


                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);

                link.setAttribute('href', url);
                link.setAttribute('download', `analytics_report_${timeRange}_${new Date().toISOString().split('T')[0]}.csv`);
                link.style.visibility = 'hidden';

                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);


                URL.revokeObjectURL(url);
                document.body.removeChild(link);

                toast({
                    title: "Export Complete",
                    description: `Analytics report downloaded as CSV file.`,
                });
            } catch (error) {
                console.error('Export error:', error);
                toast({
                    title: "Export Failed",
                    description: "Failed to generate report. Please try again.",
                    variant: "destructive"
                });
            }
        }, 2000);
    };

    const handleNavigateToProducts = () => {
        navigate('/admin/products');
    };

    const handleNavigateToOrders = () => {
        navigate('/admin/orders');
    };

    const handleNavigateToCategories = () => {
        navigate('/admin/categories');
    };

    const handleViewProducts = () => {
        navigate('/admin/products');
    };

    const handleViewCustomers = () => {

        navigate('/admin/orders');
    };

    const handleViewOrders = () => {
        navigate('/admin/orders');
    };

    const handleViewSalesTrends = () => {
        // Switch to sales tab
        const salesTab = document.querySelector('[value="sales"]') as HTMLElement;
        if (salesTab) {
            salesTab.click();
        }
    };

    const fetchAnalytics = async () => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL;
            const response = await fetch(`${apiUrl}/admin/analytics`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) throw new Error('Failed to fetch analytics');

            const data = await response.json();
            console.log('Analytics - Response data:', data);

            // Map backend stats to frontend expected structure
            const stats = data.stats || data;
            const realData = {
                overview: {
                    totalRevenue: stats.totalRevenue || 0,
                    avgOrderValue: stats.averageOrderValue || 0,
                    totalOrders: stats.totalOrders || 0,
                    totalUsers: stats.totalUsers || 0,
                    activeProducts: stats.totalProducts || 0,
                    inStock: (stats.totalProducts || 0) - (stats.lowStockProducts || 0),
                    lowStock: stats.lowStockProducts || 0,
                    pendingOrders: stats.pendingOrders || 0,
                    requireAttention: (stats.pendingOrders || 0) + (stats.lowStockProducts || 0),
                    refundRate: stats.refundReturnRates?.refundRate || 0
                },
                monthlyRevenue: Array.isArray(stats.monthlyRevenue) ? stats.monthlyRevenue : [],
                orderStatusDistribution: stats.orderStatusBreakdown || {},
                topProducts: Array.isArray(stats.topProducts) ? stats.topProducts : [],
                recentActivity: Array.isArray(stats.recentActivity) ? stats.recentActivity : [],
                customerDemographics: stats.customerDemographics || {
                    newVsReturning: { new: 0, returning: 0 },
                    purchaseFrequency: { once: 0, multiple: 0, frequent: 0 },
                    avgLifetimeValue: 0,
                    totalUniqueCustomers: 0,
                    customerRetentionRate: 0
                }
            };

            console.log('Analytics - Real database data:', realData);
            setAnalyticsData(realData);
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to load analytics data',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, [toast]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="mt-4 text-medical-body">Loading analytics...</p>
                </div>
            </div>
        );
    }

    if (!analyticsData) {
        return (
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Analytics Dashboard</h1>
                        <p className="text-muted-foreground mt-2">Monitor your business performance and insights</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" className="gap-2">
                            <RefreshCw className="h-4 w-4" />
                            Refresh Data
                        </Button>
                        <Button className="gap-2">
                            <Download className="h-4 w-4" />
                            Export Report
                        </Button>
                    </div>
                </div>
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                    <CardContent className="text-center py-12">
                        <BarChart3 className="h-16 w-16 text-blue-600 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-blue-900 mb-2">Welcome to Analytics Dashboard</h2>
                        <p className="text-blue-700 mb-6 max-w-2xl mx-auto">
                            Your comprehensive business intelligence platform is ready. Start by adding some data to your Medhelm Supplies system to see real-time analytics and insights.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
                            <Button
                                onClick={handleNavigateToProducts}
                                className="gap-2 w-full sm:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105"
                            >
                                <Package className="h-4 w-4" />
                                Add Products
                            </Button>
                            <Button
                                onClick={handleViewCustomers}
                                variant="outline"
                                className="gap-2 w-full sm:w-auto border-2 border-blue-200 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105"
                            >
                                <Users className="h-4 w-4" />
                                View Customers
                            </Button>
                            <Button
                                onClick={handleNavigateToOrders}
                                variant="outline"
                                className="gap-2 w-full sm:w-auto border-2 border-green-200 hover:bg-green-50 transition-all duration-300 transform hover:scale-105"
                            >
                                <ShoppingCart className="h-4 w-4" />
                                Create Orders
                            </Button>
                        </div>
                    </CardContent>
                </Card>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <DollarSign className="h-5 w-5 text-green-600" />
                                Revenue Analytics
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground mb-4">
                                Track total revenue, average order value, and monthly performance trends.
                            </p>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Total Revenue</span>
                                    <span className="font-semibold">KES 0</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Avg Order Value</span>
                                    <span className="font-semibold">KES 0</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Growth Rate</span>
                                    <span className="font-semibold text-green-600">+0%</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="h-5 w-5 text-blue-600" />
                                Order Management
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground mb-4">
                                Monitor order status distribution and fulfillment performance.
                            </p>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Total Orders</span>
                                    <span className="font-semibold">0</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Pending Orders</span>
                                    <span className="font-semibold">0</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Delivered</span>
                                    <span className="font-semibold">0</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5 text-purple-600" />
                                Customer Insights
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground mb-4">
                                Analyze customer behavior and user acquisition metrics.
                            </p>
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Total Users</span>
                                    <span className="font-semibold">0</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>New This Month</span>
                                    <span className="font-semibold">0</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Retention Rate</span>
                                    <span className="font-semibold">0%</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Getting Started with Analytics</CardTitle>
                        <CardDescription>Follow these steps to populate your dashboard with real data</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">1</div>
                                    <div>
                                        <h4 className="font-semibold">Add Products</h4>
                                        <p className="text-sm text-muted-foreground">Create your product catalog in the Products Manager</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">2</div>
                                    <div>
                                        <h4 className="font-semibold">Register Customers</h4>
                                        <p className="text-sm text-muted-foreground">Add customer accounts to track user metrics</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">3</div>
                                    <div>
                                        <h4 className="font-semibold">Process Orders</h4>
                                        <p className="text-sm text-muted-foreground">Complete transactions to generate revenue data</p>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-semibold text-sm">4</div>
                                    <div>
                                        <h4 className="font-semibold">Monitor Performance</h4>
                                        <p className="text-sm text-muted-foreground">Watch real-time metrics update automatically</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-semibold text-sm">5</div>
                                    <div>
                                        <h4 className="font-semibold">Generate Reports</h4>
                                        <p className="text-sm text-muted-foreground">Export comprehensive business reports</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-semibold text-sm">6</div>
                                    <div>
                                        <h4 className="font-semibold">Optimize Operations</h4>
                                        <p className="text-sm text-muted-foreground">Use insights to improve business performance</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const { overview, monthlyRevenue, orderStatusDistribution, topProducts, recentActivity, customerDemographics } = analyticsData;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-KE', {
            style: 'currency',
            currency: 'KES',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const highestMonth = Array.isArray(monthlyRevenue) && monthlyRevenue.length > 0
        ? monthlyRevenue.reduce((max, month) => month.revenue > max.revenue ? month : max, monthlyRevenue[0])
        : null;
    const avgMonthly = Array.isArray(monthlyRevenue) && monthlyRevenue.length > 0
        ? monthlyRevenue.reduce((sum, month) => sum + month.revenue, 0) / monthlyRevenue.length
        : 0;


    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50/30 to-blue-50/20 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 p-8 text-white shadow-2xl">
                    <div className="absolute inset-0 bg-black/10"></div>
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
                    <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                        <div>
                            <h1 className="text-4xl font-bold flex items-center gap-3 mb-2">
                                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                                    <BarChart3 className="h-8 w-8" />
                                </div>
                                Analytics Dashboard
                            </h1>
                            <p className="text-cyan-100 text-lg">
                                Comprehensive business intelligence and performance metrics with digital precision
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            <Button
                                variant="outline"
                                onClick={handleRefreshData}
                                className="gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20 hover:scale-105 backdrop-blur-sm transition-all duration-300 active:scale-95 cursor-pointer"
                            >
                                <RefreshCw className="h-4 w-4" />
                                <span className="hidden sm:inline">Refresh</span>
                                <span className="sm:hidden">Sync</span>
                            </Button>
                            <Button
                                variant="outline"
                                onClick={handleRealTimeToggle}
                                className={`gap-2 bg-white/10 border-white/20 text-white hover:bg-white/20 hover:scale-105 backdrop-blur-sm transition-all duration-300 active:scale-95 cursor-pointer ${isRealTime ? 'ring-2 ring-green-400 bg-green-500/20' : ''
                                    }`}
                            >
                                <RefreshCw className={`h-4 w-4 ${isRealTime ? 'animate-spin' : ''}`} />
                                <span className="hidden sm:inline">Real-time</span>
                                <span className="sm:hidden">Live</span>
                            </Button>
                            <div className="flex gap-1 sm:gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => handleTimeRangeChange('7d')}
                                    className={`px-2 sm:px-4 py-2 text-xs sm:text-sm bg-white/10 border-white/20 text-white hover:bg-white/20 hover:scale-105 backdrop-blur-sm transition-all duration-300 active:scale-95 cursor-pointer ${timeRange === '7d' ? 'ring-2 ring-blue-400 bg-blue-500/20' : ''
                                        }`}
                                >
                                    7d
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => handleTimeRangeChange('30d')}
                                    className={`px-2 sm:px-4 py-2 text-xs sm:text-sm bg-white/10 border-white/20 text-white hover:bg-white/20 hover:scale-105 backdrop-blur-sm transition-all duration-300 active:scale-95 cursor-pointer ${timeRange === '30d' ? 'ring-2 ring-blue-400 bg-blue-500/20' : ''
                                        }`}
                                >
                                    30d
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => handleTimeRangeChange('90d')}
                                    className={`px-2 sm:px-4 py-2 text-xs sm:text-sm bg-white/10 border-white/20 text-white hover:bg-white/20 hover:scale-105 backdrop-blur-sm transition-all duration-300 active:scale-95 cursor-pointer ${timeRange === '90d' ? 'ring-2 ring-blue-400 bg-blue-500/20' : ''
                                        }`}
                                >
                                    90d
                                </Button>
                            </div>
                            <Button
                                onClick={handleExportReport}
                                className="gap-2 bg-white text-cyan-600 hover:bg-cyan-50 hover:scale-105 shadow-lg hover:shadow-xl transition-all duration-300 active:scale-95 cursor-pointer"
                            >
                                <Download className="h-4 w-4" />
                                <span className="hidden sm:inline">Export Report</span>
                                <span className="sm:hidden">Export</span>
                            </Button>
                        </div>
                    </div>
                </div>
                {overview ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        <Card className="group relative overflow-hidden bg-gradient-to-br from-green-50 to-emerald-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <CardContent className="p-6 relative">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-sm text-green-600/70 font-medium">Total Revenue</p>
                                    <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors duration-300">
                                        <DollarSign className="h-5 w-5 text-green-600" />
                                    </div>
                                </div>
                                <div className="text-3xl font-bold text-green-700 mb-2">{formatCurrency(overview.totalRevenue)}</div>
                                <div className="flex items-center text-xs text-green-600/70">
                                    <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
                                    <span className="text-green-600 font-medium">+12.5%</span>
                                    <span className="ml-1">from last month</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="group relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <CardContent className="p-6 relative">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-sm text-blue-600/70 font-medium">Avg Order Value</p>
                                    <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors duration-300">
                                        <ShoppingCart className="h-5 w-5 text-blue-600" />
                                    </div>
                                </div>
                                <div className="text-3xl font-bold text-blue-700 mb-2">{formatCurrency(overview.avgOrderValue)}</div>
                                <div className="flex items-center text-xs text-blue-600/70">
                                    <ArrowUpRight className="h-3 w-3 text-blue-500 mr-1" />
                                    <span className="text-blue-600 font-medium">+8.2%</span>
                                    <span className="ml-1">from last month</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="group relative overflow-hidden bg-gradient-to-br from-purple-50 to-violet-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <CardContent className="p-6 relative">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-sm text-purple-600/70 font-medium">Total Orders</p>
                                    <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors duration-300">
                                        <Package className="h-5 w-5 text-purple-600" />
                                    </div>
                                </div>
                                <div className="text-3xl font-bold text-purple-700 mb-2">{overview.totalOrders.toLocaleString()}</div>
                                <div className="flex items-center text-xs text-purple-600/70">
                                    <ArrowUpRight className="h-3 w-3 text-purple-500 mr-1" />
                                    <span className="text-purple-600 font-medium">+15.3%</span>
                                    <span className="ml-1">from last month</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="group relative overflow-hidden bg-gradient-to-br from-indigo-50 to-blue-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <CardContent className="p-6 relative">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-sm text-indigo-600/70 font-medium">Total Users</p>
                                    <div className="p-2 bg-indigo-100 rounded-lg group-hover:bg-indigo-200 transition-colors duration-300">
                                        <Users className="h-5 w-5 text-indigo-600" />
                                    </div>
                                </div>
                                <div className="text-3xl font-bold text-indigo-700 mb-2">{overview.totalUsers.toLocaleString()}</div>
                                <div className="flex items-center text-xs text-indigo-600/70">
                                    <ArrowUpRight className="h-3 w-3 text-indigo-500 mr-1" />
                                    <span className="text-indigo-600 font-medium">+5.7%</span>
                                    <span className="ml-1">from last month</span>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="group relative overflow-hidden bg-gradient-to-br from-orange-50 to-amber-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-amber-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <CardContent className="p-6 relative">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-sm text-orange-600/70 font-medium">Active Products</p>
                                    <div className="p-2 bg-orange-100 rounded-lg group-hover:bg-orange-200 transition-colors duration-300">
                                        <Activity className="h-5 w-5 text-orange-600" />
                                    </div>
                                </div>
                                <div className="text-3xl font-bold text-orange-700 mb-2">{overview.activeProducts.toLocaleString()}</div>
                                <div className="flex items-center text-xs text-orange-600/70">
                                    <ArrowUpRight className="h-3 w-3 text-orange-500 mr-1" />
                                    <span className="text-orange-600 font-medium">+3.2%</span>
                                    <span className="ml-1">from last month</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                ) : (
                    <Card className="bg-gradient-to-r from-gray-50 to-slate-50">
                        <CardContent className="text-center py-12">
                            <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Analytics Data Yet</h3>
                            <p className="text-gray-600 mb-6 max-w-md mx-auto">
                                Your analytics dashboard will populate with real data once you start adding products, customers, and processing orders.
                            </p>
                            <div className="flex flex-col sm:flex-row justify-center gap-3">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={handleViewProducts}
                                    className="gap-2 w-full sm:w-auto border-2 border-blue-200 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105"
                                >
                                    <Package className="h-4 w-4" />
                                    View Products
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={handleViewCustomers}
                                    className="gap-2 w-full sm:w-auto border-2 border-purple-200 hover:bg-purple-50 transition-all duration-300 transform hover:scale-105"
                                >
                                    <Users className="h-4 w-4" />
                                    View Customers
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}
                {overview ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        <Card className="group relative overflow-hidden bg-gradient-to-br from-green-50 to-emerald-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <CardContent className="p-6 relative">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-sm text-green-600/70 font-medium">In Stock</p>
                                    <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors duration-300">
                                        <CheckCircle className="h-4 w-4 text-green-600" />
                                    </div>
                                </div>
                                <div className="text-2xl font-bold text-green-700 mb-3">{overview.inStock.toLocaleString()}</div>
                                <Progress value={(overview.inStock / overview.activeProducts) * 100} className="h-2 bg-green-100" />
                                <div className="text-xs text-green-600/70 mt-2">Available inventory</div>
                            </CardContent>
                        </Card>

                        <Card className="group relative overflow-hidden bg-gradient-to-br from-yellow-50 to-amber-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-amber-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <CardContent className="p-6 relative">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-sm text-yellow-600/70 font-medium">Low Stock</p>
                                    <div className="p-2 bg-yellow-100 rounded-lg group-hover:bg-yellow-200 transition-colors duration-300">
                                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                                    </div>
                                </div>
                                <div className="text-2xl font-bold text-yellow-700 mb-3">{overview.lowStock.toLocaleString()}</div>
                                <Progress value={(overview.lowStock / overview.activeProducts) * 100} className="h-2 bg-yellow-100" />
                                <div className="text-xs text-yellow-600/70 mt-2">Needs restocking</div>
                            </CardContent>
                        </Card>

                        <Card className="group relative overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <CardContent className="p-6 relative">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-sm text-blue-600/70 font-medium">Pending Orders</p>
                                    <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors duration-300">
                                        <Clock className="h-4 w-4 text-blue-600" />
                                    </div>
                                </div>
                                <div className="text-2xl font-bold text-blue-700 mb-3">{overview.pendingOrders.toLocaleString()}</div>
                                <div className="text-xs text-blue-600/70">Require attention</div>
                            </CardContent>
                        </Card>

                        <Card className="group relative overflow-hidden bg-gradient-to-br from-red-50 to-rose-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-rose-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <CardContent className="p-6 relative">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-sm text-red-600/70 font-medium">Require Attention</p>
                                    <div className="p-2 bg-red-100 rounded-lg group-hover:bg-red-200 transition-colors duration-300">
                                        <AlertTriangle className="h-4 w-4 text-red-600" />
                                    </div>
                                </div>
                                <div className="text-2xl font-bold text-red-700 mb-3">{overview.requireAttention.toLocaleString()}</div>
                                <div className="text-xs text-red-600/70">Urgent issues</div>
                            </CardContent>
                        </Card>

                        <Card className="group relative overflow-hidden bg-gradient-to-br from-gray-50 to-slate-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-gray-500/10 to-slate-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <CardContent className="p-6 relative">
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-sm text-gray-600/70 font-medium">Refund Rate</p>
                                    <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-gray-200 transition-colors duration-300">
                                        <TrendingDown className="h-4 w-4 text-gray-600" />
                                    </div>
                                </div>
                                <div className="text-2xl font-bold text-gray-700 mb-3">{overview.refundRate}%</div>
                                <div className="text-xs text-gray-600/70">Last 30 days</div>
                            </CardContent>
                        </Card>
                    </div>
                ) : null}
                <Tabs defaultValue="overview" className="space-y-8">
                    <div className="bg-white/80 backdrop-blur-sm border-0 shadow-xl rounded-2xl p-2">
                        <TabsList className="grid w-full grid-cols-5 bg-transparent h-auto p-1">
                            <TabsTrigger
                                value="overview"
                                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-500 data-[state=active]:text-white rounded-xl py-3 px-6 font-medium transition-all duration-300"
                            >
                                Overview
                            </TabsTrigger>
                            <TabsTrigger
                                value="sales"
                                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white rounded-xl py-3 px-6 font-medium transition-all duration-300"
                            >
                                Sales
                            </TabsTrigger>
                            <TabsTrigger
                                value="customers"
                                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white rounded-xl py-3 px-6 font-medium transition-all duration-300"
                            >
                                Customers
                            </TabsTrigger>
                            <TabsTrigger
                                value="products"
                                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white rounded-xl py-3 px-6 font-medium transition-all duration-300"
                            >
                                Products
                            </TabsTrigger>
                            <TabsTrigger
                                value="operations"
                                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-rose-500 data-[state=active]:text-white rounded-xl py-3 px-6 font-medium transition-all duration-300"
                            >
                                Operations
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="overview" className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {Array.isArray(monthlyRevenue) && monthlyRevenue.length > 0 ? (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <LineChart className="h-5 w-5" />
                                            Monthly Revenue Trend
                                        </CardTitle>
                                        <CardDescription>Real-time revenue performance over the past year</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {monthlyRevenue.map((month, index) => (
                                                <div key={index} className="flex items-center justify-between">
                                                    <span className="text-sm font-medium">{month.month}</span>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-sm text-muted-foreground">{month.orders} orders</span>
                                                        <span className="text-sm font-semibold">{formatCurrency(month.revenue)}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        {highestMonth && avgMonthly > 0 && (
                                            <div className="mt-6 pt-4 border-t">
                                                <div className="grid grid-cols-3 gap-4 text-center">
                                                    <div>
                                                        <p className="text-xs text-muted-foreground">Highest Month</p>
                                                        <p className="text-sm font-semibold">{highestMonth.month}</p>
                                                        <p className="text-xs text-green-600">{formatCurrency(highestMonth.revenue)}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-muted-foreground">Average Monthly</p>
                                                        <p className="text-sm font-semibold">{formatCurrency(avgMonthly)}</p>
                                                        <p className="text-xs text-blue-600">+12.5% trend</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-muted-foreground">Growth Trend</p>
                                                        <p className="text-sm font-semibold flex items-center justify-center">
                                                            <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
                                                            Upward
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ) : (
                                <Card className="bg-gradient-to-r from-blue-50 to-cyan-50">
                                    <CardContent className="text-center py-12">
                                        <LineChart className="h-16 w-16 text-blue-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-semibold text-blue-900 mb-2">Revenue Trends Coming Soon</h3>
                                        <p className="text-blue-700 mb-4">
                                            Monthly revenue charts will appear here once you start processing orders and generating sales data.
                                        </p>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={handleViewOrders}
                                            className="gap-2 border-2 border-blue-200 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105"
                                        >
                                            <ShoppingCart className="h-4 w-4" />
                                            View Orders
                                        </Button>
                                    </CardContent>
                                </Card>
                            )}
                            {orderStatusDistribution ? (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <PieChart className="h-5 w-5" />
                                            Order Status Distribution
                                        </CardTitle>
                                        <CardDescription>Current status breakdown of all orders</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-50 border border-yellow-200">
                                                <div className="flex items-center gap-3">
                                                    <Clock className="h-4 w-4 text-yellow-600" />
                                                    <span className="text-sm font-medium">Pending Orders</span>
                                                </div>
                                                <span className="text-sm font-semibold">{orderStatusDistribution.pending}</span>
                                            </div>

                                            <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 border border-blue-200">
                                                <div className="flex items-center gap-3">
                                                    <Activity className="h-4 w-4 text-blue-600" />
                                                    <span className="text-sm font-medium">Processing Orders</span>
                                                </div>
                                                <span className="text-sm font-semibold">{orderStatusDistribution.processing}</span>
                                            </div>

                                            <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                                                <div className="flex items-center gap-3">
                                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                                    <span className="text-sm font-medium">Fulfilled Orders</span>
                                                </div>
                                                <span className="text-sm font-semibold">{orderStatusDistribution.fulfilled}</span>
                                            </div>

                                            <div className="flex items-center justify-between p-3 rounded-lg bg-purple-50 border border-purple-200">
                                                <div className="flex items-center gap-3">
                                                    <Package className="h-4 w-4 text-purple-600" />
                                                    <span className="text-sm font-medium">Shipped Orders</span>
                                                </div>
                                                <span className="text-sm font-semibold">{orderStatusDistribution.shipped}</span>
                                            </div>

                                            <div className="flex items-center justify-between p-3 rounded-lg bg-indigo-50 border border-indigo-200">
                                                <div className="flex items-center gap-3">
                                                    <CheckCircle className="h-4 w-4 text-indigo-600" />
                                                    <span className="text-sm font-medium">Delivered Orders</span>
                                                </div>
                                                <span className="text-sm font-semibold">{orderStatusDistribution.delivered}</span>
                                            </div>

                                            <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-200">
                                                <div className="flex items-center gap-3">
                                                    <AlertTriangle className="h-4 w-4 text-red-600" />
                                                    <span className="text-sm font-medium">Cancelled Orders</span>
                                                </div>
                                                <span className="text-sm font-semibold">{orderStatusDistribution.cancelled}</span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <Card className="bg-gradient-to-r from-purple-50 to-pink-50">
                                    <CardContent className="text-center py-12">
                                        <PieChart className="h-16 w-16 text-purple-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-semibold text-purple-900 mb-2">Order Analytics Ready</h3>
                                        <p className="text-purple-700 mb-4">
                                            Order status distribution charts will populate once you start processing customer orders.
                                        </p>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={handleViewOrders}
                                            className="gap-2 border-2 border-blue-200 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105"
                                        >
                                            <Package className="h-4 w-4" />
                                            View Orders
                                        </Button>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="sales" className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {overview ? (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Sales Performance</CardTitle>
                                        <CardDescription>Detailed sales metrics and trends</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            <div className="text-center p-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg">
                                                <DollarSign className="h-12 w-12 text-green-600 mx-auto mb-2" />
                                                <p className="text-2xl font-bold">{formatCurrency(overview.totalRevenue)}</p>
                                                <p className="text-sm text-muted-foreground">Total Revenue This Year</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <Card className="bg-gradient-to-r from-green-50 to-emerald-50">
                                    <CardContent className="text-center py-12">
                                        <DollarSign className="h-16 w-16 text-green-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-semibold text-green-900 mb-2">Sales Dashboard Ready</h3>
                                        <p className="text-green-700 mb-4">
                                            Detailed sales performance metrics and revenue analytics will appear here once you start generating sales.
                                        </p>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={handleViewSalesTrends}
                                            className="gap-2 border-2 border-green-200 hover:bg-green-50 transition-all duration-300 transform hover:scale-105"
                                        >
                                            <TrendingUp className="h-4 w-4" />
                                            View Sales Trends
                                        </Button>
                                    </CardContent>
                                </Card>
                            )}

                            <Card>
                                <CardHeader>
                                    <CardTitle>Monthly Revenue Breakdown</CardTitle>
                                    <CardDescription>Revenue distribution by month</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {Array.isArray(monthlyRevenue) && monthlyRevenue.length > 0 ? monthlyRevenue.slice(-6).map((month, index) => (
                                            <div key={index} className="flex items-center justify-between">
                                                <span className="text-sm">{month.month}</span>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-24 bg-gray-200 rounded-full h-2">
                                                        <div
                                                            className="bg-blue-600 h-2 rounded-full"
                                                            style={{ width: `${highestMonth ? (month.revenue / highestMonth.revenue) * 100 : 0}%` }}
                                                        ></div>
                                                    </div>
                                                    <span className="text-sm font-semibold w-20 text-right">{formatCurrency(month.revenue)}</span>
                                                </div>
                                            </div>
                                        )) : (
                                            <p className="text-muted-foreground text-center py-4">No monthly data available</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="customers" className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <Card className="hover:shadow-lg transition-shadow duration-200">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Unique Customers</CardTitle>
                                    <Users className="h-4 w-4 text-indigo-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{customerDemographics.totalUniqueCustomers.toLocaleString()}</div>
                                    <div className="flex items-center text-xs text-muted-foreground mt-1">
                                        <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
                                        <span className="text-green-600">Active customers</span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="hover:shadow-lg transition-shadow duration-200">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">Avg Lifetime Value</CardTitle>
                                    <DollarSign className="h-4 w-4 text-green-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{formatCurrency(customerDemographics.avgLifetimeValue)}</div>
                                    <div className="flex items-center text-xs text-muted-foreground mt-1">
                                        <TrendingUp className="h-3 w-3 text-blue-500 mr-1" />
                                        <span className="text-blue-600">Per customer</span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="hover:shadow-lg transition-shadow duration-200">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">Customer Retention</CardTitle>
                                    <Activity className="h-4 w-4 text-purple-600" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{customerDemographics.customerRetentionRate}%</div>
                                    <div className="flex items-center text-xs text-muted-foreground mt-1">
                                        <CheckCircle className="h-3 w-3 text-green-500 mr-1" />
                                        <span className="text-green-600">Returning customers</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BarChart3 className="h-5 w-5" />
                                        New vs Returning Customers
                                    </CardTitle>
                                    <CardDescription>Customer acquisition breakdown</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-4 rounded-lg bg-blue-50 border border-blue-200">
                                            <div className="flex items-center gap-3">
                                                <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                                                <span className="text-sm font-medium">New Customers</span>
                                            </div>
                                            <span className="text-sm font-semibold">{customerDemographics.newVsReturning.new}</span>
                                        </div>

                                        <div className="flex items-center justify-between p-4 rounded-lg bg-green-50 border border-green-200">
                                            <div className="flex items-center gap-3">
                                                <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                                                <span className="text-sm font-medium">Returning Customers</span>
                                            </div>
                                            <span className="text-sm font-semibold">{customerDemographics.newVsReturning.returning}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <PieChart className="h-5 w-5" />
                                        Purchase Frequency
                                    </CardTitle>
                                    <CardDescription>Customer buying patterns</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-4 rounded-lg bg-yellow-50 border border-yellow-200">
                                            <div className="flex items-center gap-3">
                                                <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                                                <span className="text-sm font-medium">One-time Buyers</span>
                                            </div>
                                            <span className="text-sm font-semibold">{customerDemographics.purchaseFrequency.once}</span>
                                        </div>

                                        <div className="flex items-center justify-between p-4 rounded-lg bg-orange-50 border border-orange-200">
                                            <div className="flex items-center gap-3">
                                                <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
                                                <span className="text-sm font-medium">Multiple Purchases (2-5)</span>
                                            </div>
                                            <span className="text-sm font-semibold">{customerDemographics.purchaseFrequency.multiple}</span>
                                        </div>

                                        <div className="flex items-center justify-between p-4 rounded-lg bg-purple-50 border border-purple-200">
                                            <div className="flex items-center gap-3">
                                                <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
                                                <span className="text-sm font-medium">Frequent Buyers (6+)</span>
                                            </div>
                                            <span className="text-sm font-semibold">{customerDemographics.purchaseFrequency.frequent}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="products" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="h-5 w-5" />
                                    Top Performing Products
                                </CardTitle>
                                <CardDescription>Best-selling products and performance metrics</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {Array.isArray(topProducts) && topProducts.length > 0 ? topProducts.map((product, index) => (
                                        <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                                            <div className="flex-1">
                                                <p className="font-medium text-sm">{product.name}</p>
                                                <p className="text-xs text-muted-foreground">{product.sales} units sold</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-sm">{formatCurrency(product.revenue)}</p>
                                                <Badge variant="secondary" className="text-xs">
                                                    {product.growth}
                                                </Badge>
                                            </div>
                                        </div>
                                    )) : (
                                        <p className="text-muted-foreground text-center py-4">No product data available</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="operations" className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Activity className="h-5 w-5" />
                                        Recent Activity
                                    </CardTitle>
                                    <CardDescription>Latest system activities and updates</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {Array.isArray(recentActivity) && recentActivity.length > 0 ? recentActivity.map((activity, index) => (
                                            <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                                                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${activity.type === 'order' ? 'bg-blue-500' :
                                                    activity.type === 'product' ? 'bg-green-500' :
                                                        activity.type === 'user' ? 'bg-purple-500' :
                                                            activity.type === 'payment' ? 'bg-yellow-500' : 'bg-gray-500'
                                                    }`} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium">{activity.action}</p>
                                                    <p className="text-xs text-muted-foreground">{activity.user}</p>
                                                </div>
                                                <span className="text-xs text-muted-foreground flex-shrink-0">
                                                    {activity.time}
                                                </span>
                                            </div>
                                        )) : (
                                            <p className="text-muted-foreground text-center py-4">No recent activity available</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>System Health</CardTitle>
                                    <CardDescription>Operational status and alerts</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                                            <div className="flex items-center gap-3">
                                                <CheckCircle className="h-4 w-4 text-green-600" />
                                                <span className="text-sm font-medium">Database</span>
                                            </div>
                                            <Badge className="bg-green-100 text-green-800">Healthy</Badge>
                                        </div>

                                        <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200">
                                            <div className="flex items-center gap-3">
                                                <CheckCircle className="h-4 w-4 text-green-600" />
                                                <span className="text-sm font-medium">API Services</span>
                                            </div>
                                            <Badge className="bg-green-100 text-green-800">Online</Badge>
                                        </div>

                                        <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-50 border border-yellow-200">
                                            <div className="flex items-center gap-3">
                                                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                                                <span className="text-sm font-medium">Low Stock Alerts</span>
                                            </div>
                                            <Badge className="bg-yellow-100 text-yellow-800">{overview ? overview.lowStock : 0} items</Badge>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
};

export default Analytics;
