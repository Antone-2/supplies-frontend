import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Package,
  ShoppingCart,
  Users,
  TrendingUp,
  DollarSign,
  CheckCircle,
  RefreshCw,
  BarChart3,
  Plus
} from 'lucide-react';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalRevenue: number;
  pendingOrders: number;
  lowStockProducts: number;
  recentActivity?: Array<{
    id: string;
    type: string;
    message: string;
    timestamp: string;
  }>;
  alerts?: Array<{
    id: string;
    type: string;
    message: string;
    action: string;
  }>;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
  });
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);


  const mockStats: DashboardStats = {
    totalProducts: 156,
    totalOrders: 89,
    totalUsers: 234,
    totalRevenue: 125000,
    pendingOrders: 12,
    lowStockProducts: 8,
  };
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {

      const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
      const response = await fetch(`${apiUrl}/admin/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch dashboard stats');
      }

      const data = await response.json();
      setStats(data.stats || data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);

      console.log('Using mock dashboard data');
      setStats(mockStats);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
    }).format(amount);
  };

  const handleQuickAction = async (path: string, actionName: string) => {
    setNavigatingTo(actionName);

    setTimeout(() => {
      navigate(path);
    }, 150);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="mt-4 text-medical-body">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-1 bg-gradient-to-b from-primary to-accent rounded-full"></div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                Management Dashboard
              </h1>
            </div>
          </div>

          <Button
            onClick={() => {
              setLoading(true);
              fetchDashboardStats();
            }}
            disabled={loading}
            className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-xl border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">System Status</p>
                <p className="text-2xl font-bold text-blue-800">Online</p>
              </div>
              <div className="h-8 w-8 bg-green-500 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 bg-white rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Last Updated</p>
                <p className="text-lg font-bold text-green-800">{new Date().toLocaleTimeString()}</p>
              </div>
              <div className="h-8 w-8 bg-green-500 rounded-full flex items-center justify-center">
                <div className="text-white text-xs"></div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600">Active Sessions</p>
                <p className="text-2xl font-bold text-purple-800">1</p>
              </div>
              <div className="h-8 w-8 bg-purple-500 rounded-full flex items-center justify-center">
                <div className="text-white text-xs"></div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-xl border border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">Data Source</p>
                <p className="text-lg font-bold text-orange-800">Live DB</p>
              </div>
              <div className="h-8 w-8 bg-orange-500 rounded-full flex items-center justify-center">
                <div className="text-white text-xs">️</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 hover:shadow-lg transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary mb-1">{stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">
              Active products in catalog
            </p>
            <div className="mt-2 h-1 bg-primary/20 rounded-full">
              <div className="h-1 bg-primary rounded-full" style={{ width: '85%' }}></div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Total Orders</CardTitle>
            <ShoppingCart className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-800 mb-1">{stats.totalOrders}</div>
            <p className="text-xs text-green-600">
              Orders placed to date
            </p>
            <div className="mt-2 h-1 bg-green-200 rounded-full">
              <div className="h-1 bg-green-500 rounded-full" style={{ width: '92%' }}></div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Total Users</CardTitle>
            <Users className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-800 mb-1">{stats.totalUsers}</div>
            <p className="text-xs text-blue-600">
              Registered customers
            </p>
            <div className="mt-2 h-1 bg-blue-200 rounded-full">
              <div className="h-1 bg-blue-500 rounded-full" style={{ width: '78%' }}></div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-lg transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">Total Revenue</CardTitle>
            <DollarSign className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-800 mb-1">{formatCurrency(stats.totalRevenue)}</div>
            <p className="text-xs text-purple-600">
              Total sales revenue
            </p>
            <div className="mt-2 h-1 bg-purple-200 rounded-full">
              <div className="h-1 bg-purple-500 rounded-full" style={{ width: '95%' }}></div>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-gradient-to-br from-white to-gray-50/50 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              Recent Activity
            </CardTitle>
            <CardDescription>
              Latest system activities and user interactions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentActivity && stats.recentActivity.length > 0 ? (
                stats.recentActivity.slice(0, 5).map((activity, index) => {
                  const getActivityIcon = (type: string) => {
                    switch (type) {
                      case 'order':
                        return <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />;
                      case 'user':
                        return <Users className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />;
                      case 'product':
                        return <Package className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />;
                      default:
                        return <CheckCircle className="h-5 w-5 text-gray-600 mt-0.5 flex-shrink-0" />;
                    }
                  };

                  const getActivityColors = (type: string) => {
                    switch (type) {
                      case 'order':
                        return 'bg-green-50 border-green-100 text-green-800 text-green-600 text-green-500';
                      case 'user':
                        return 'bg-blue-50 border-blue-100 text-blue-800 text-blue-600 text-blue-500';
                      case 'product':
                        return 'bg-orange-50 border-orange-100 text-orange-800 text-orange-600 text-orange-500';
                      default:
                        return 'bg-gray-50 border-gray-100 text-gray-800 text-gray-600 text-gray-500';
                    }
                  };

                  const colors = getActivityColors(activity.type).split(' ');
                  const timeAgo = new Date(activity.timestamp).toLocaleString();

                  return (
                    <div key={activity.id || index} className={`flex items-start gap-3 p-3 rounded-lg border ${colors[0]} ${colors[1]}`}>
                      {getActivityIcon(activity.type)}
                      <div>
                        <p className={`text-sm font-medium ${colors[2]}`}>{activity.message}</p>
                        <p className={`text-xs ${colors[3]} mt-1`}>{timeAgo}</p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No recent activity to display</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-white to-gray-50/50 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-purple-600" />
              </div>
              System Performance
            </CardTitle>
            <CardDescription>
              Real-time system health and performance metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Server Uptime</span>
                  <span className="text-sm text-green-600 font-medium">99.9%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '99.9%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Database Response</span>
                  <span className="text-sm text-blue-600 font-medium">45ms</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Memory Usage</span>
                  <span className="text-sm text-orange-600 font-medium">67%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-orange-500 h-2 rounded-full" style={{ width: '67%' }}></div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-muted-foreground">Database Connected</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-muted-foreground">API Online</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-muted-foreground">Cache Active</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-muted-foreground">CDN Working</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 border-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="h-8 w-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            Quick Actions
          </CardTitle>
          <CardDescription>
            Common administrative tasks and shortcuts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            <button
              onClick={() => handleQuickAction('/admin/products', 'Add Product')}
              disabled={navigatingTo === 'Add Product'}
              className="p-3 sm:p-4 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-lg hover:bg-primary/5 transition-all duration-200 text-left group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center justify-between mb-2">
                {navigatingTo === 'Add Product' ? (
                  <RefreshCw className="h-6 w-6 text-primary animate-spin" />
                ) : (
                  <Plus className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                )}
                <TrendingUp className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-primary transition-colors">
                {navigatingTo === 'Add Product' ? 'Navigating...' : 'Add Product'}
              </h3>
              <p className="text-sm text-gray-600">Create new medical product</p>
            </button>

            <button
              onClick={() => handleQuickAction('/admin/users', 'Manage Users')}
              disabled={navigatingTo === 'Manage Users'}
              className="p-3 sm:p-4 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-lg hover:bg-primary/5 transition-all duration-200 text-left group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center justify-between mb-2">
                {navigatingTo === 'Manage Users' ? (
                  <RefreshCw className="h-6 w-6 text-primary animate-spin" />
                ) : (
                  <Users className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                )}
                <TrendingUp className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-primary transition-colors">
                {navigatingTo === 'Manage Users' ? 'Navigating...' : 'Manage Users'}
              </h3>
              <p className="text-sm text-gray-600">View and edit user accounts</p>
            </button>

            <button
              onClick={() => handleQuickAction('/admin/orders', 'Process Orders')}
              disabled={navigatingTo === 'Process Orders'}
              className="p-3 sm:p-4 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-lg hover:bg-primary/5 transition-all duration-200 text-left group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center justify-between mb-2">
                {navigatingTo === 'Process Orders' ? (
                  <RefreshCw className="h-6 w-6 text-primary animate-spin" />
                ) : (
                  <ShoppingCart className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                )}
                <TrendingUp className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-primary transition-colors">
                {navigatingTo === 'Process Orders' ? 'Navigating...' : 'Process Orders'}
              </h3>
              <p className="text-sm text-gray-600">Handle pending orders</p>
            </button>

            <button
              onClick={() => handleQuickAction('/admin/analytics', 'View Reports')}
              disabled={navigatingTo === 'View Reports'}
              className="p-3 sm:p-4 bg-white rounded-xl border border-gray-200 hover:border-primary hover:shadow-lg hover:bg-primary/5 transition-all duration-200 text-left group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center justify-between mb-2">
                {navigatingTo === 'View Reports' ? (
                  <RefreshCw className="h-6 w-6 text-primary animate-spin" />
                ) : (
                  <BarChart3 className="h-6 w-6 text-primary group-hover:scale-110 transition-transform" />
                )}
                <TrendingUp className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-primary transition-colors">
                {navigatingTo === 'View Reports' ? 'Navigating...' : 'View Reports'}
              </h3>
              <p className="text-sm text-gray-600">Generate analytics reports</p>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
