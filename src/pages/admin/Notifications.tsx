import { useState, useEffect } from 'react';
import { Bell, Check, Trash2, Filter, RefreshCw, Mail, Smartphone, Settings, CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';

interface Notification {
    _id: string;
    type: string;
    title: string;
    message: string;
    status: 'unread' | 'read';
    priority: 'low' | 'medium' | 'high';
    actionUrl?: string;
    createdAt: string;
    metadata?: Record<string, any>;
}

const Notifications = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);
    const [filter, setFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [lastNotificationId, setLastNotificationId] = useState<string>('');
    const { toast } = useToast();

    const fetchNotifications = async () => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            const token = localStorage.getItem('adminAuthToken');

            const params = new URLSearchParams();
            if (filter === 'unread') params.append('status', 'unread');
            if (typeFilter !== 'all') params.append('type', typeFilter);

            const response = await fetch(`${apiUrl}/admin/notifications?${params}`, {
                headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) }
            });

            if (!response.ok) throw new Error('Failed to fetch notifications');
            const data = await response.json();

            const newNotifications = data.notifications || [];

            // Check for unread notifications and show toast for each on page load
            if (!loading && newNotifications.length > 0) {
                const unreadNotifications = newNotifications.filter((n: Notification) => n.status === 'unread');
                // Show toast for each unread notification (limit to 3 to avoid spam)
                unreadNotifications.slice(0, 3).forEach((notification: Notification, index: number) => {
                    setTimeout(() => {
                        toast({
                            title: notification.title,
                            description: notification.message,
                            variant: notification.priority === 'high' ? 'destructive' : 'default',
                            duration: 5000,
                        });
                    }, index * 500); // Stagger toasts by 500ms
                });
            }

            setNotifications(newNotifications);
            setUnreadCount(data.unreadCount || 0);
        } catch (error) {
            console.error('Error fetching notifications:', error);
            toast({ title: 'Error', description: 'Failed to load notifications', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };

    // Real-time polling for new notifications (every 30 seconds)
    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [filter, typeFilter]);

    const markAsRead = async (id: string) => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            const token = localStorage.getItem('adminAuthToken');

            await fetch(`${apiUrl}/admin/notifications/${id}/read`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) }
            });

            setNotifications(prev => prev.map(n => n._id === id ? { ...n, status: 'read' } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            const token = localStorage.getItem('adminAuthToken');

            await fetch(`${apiUrl}/admin/notifications/read-all`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) }
            });

            setNotifications(prev => prev.map(n => ({ ...n, status: 'read' })));
            setUnreadCount(0);
            toast({ title: 'Success', description: 'All notifications marked as read' });
        } catch (error) {
            console.error('Error marking all as read:', error);
        }
    };

    const deleteNotification = async (id: string) => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            const token = localStorage.getItem('adminAuthToken');

            await fetch(`${apiUrl}/admin/notifications/${id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) }
            });

            setNotifications(prev => prev.filter(n => n._id !== id));
            toast({ title: 'Deleted', description: 'Notification deleted' });
        } catch (error) {
            console.error('Error deleting notification:', error);
        }
    };

    const deleteMultiple = async (ids: string[]) => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            const token = localStorage.getItem('adminAuthToken');

            await fetch(`${apiUrl}/notifications`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) },
                body: JSON.stringify({ ids })
            });

            setNotifications(prev => prev.filter(n => !ids.includes(n._id)));
            toast({ title: 'Deleted', description: `${ids.length} notifications deleted` });
        } catch (error) {
            console.error('Error deleting notifications:', error);
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'order': return <Package className="h-4 w-4 text-blue-500" />;
            case 'payment': return <DollarSign className="h-4 w-4 text-green-500" />;
            case 'inventory': return <AlertCircle className="h-4 w-4 text-orange-500" />;
            case 'system': return <Settings className="h-4 w-4 text-gray-500" />;
            default: return <Bell className="h-4 w-4 text-gray-500" />;
        }
    };

    const getPriorityBadge = (priority: string) => {
        const variants = {
            low: 'bg-gray-100 text-gray-700',
            medium: 'bg-blue-100 text-blue-700',
            high: 'bg-red-100 text-red-700'
        };
        return <Badge className={variants[priority as keyof typeof variants]}>{priority}</Badge>;
    };

    const filteredNotifications = notifications.filter(n => {
        if (filter === 'unread') return n.status === 'unread';
        return true;
    });

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center"><div className="text-center"><RefreshCw className="h-8 w-8 animate-spin mx-auto" /><p className="mt-4">Loading notifications...</p></div></div>;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-6">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3">
                            <div className="p-2 bg-emerald-500 rounded-xl"><Bell className="h-6 w-6 text-white" /></div>
                            Notifications Center
                        </h1>
                        <p className="text-gray-600 mt-1">Manage all your notifications in one place</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {unreadCount > 0 && (
                            <Button onClick={markAllAsRead} variant="outline" className="flex items-center gap-2">
                                <CheckCircle className="h-4 w-4" /> Mark All as Read
                            </Button>
                        )}
                        <Button onClick={fetchNotifications} variant="ghost" size="icon">
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0 shadow-lg">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div><p className="text-sm text-emerald-600/70">Total</p><p className="text-3xl font-bold text-emerald-700">{notifications.length}</p></div>
                                <div className="p-3 bg-emerald-100 rounded-xl"><Bell className="h-6 w-6 text-emerald-600" /></div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-yellow-50 to-amber-50 border-0 shadow-lg">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div><p className="text-sm text-yellow-600/70">Unread</p><p className="text-3xl font-bold text-yellow-700">{unreadCount}</p></div>
                                <div className="p-3 bg-yellow-100 rounded-xl"><AlertCircle className="h-6 w-6 text-yellow-600" /></div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div><p className="text-sm text-blue-600/70">This Week</p><p className="text-3xl font-bold text-blue-700">{notifications.filter(n => new Date(n.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}</p></div>
                                <div className="p-3 bg-blue-100 rounded-xl"><Info className="h-6 w-6 text-blue-600" /></div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                    <CardHeader className="border-b">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div><CardTitle>All Notifications</CardTitle><CardDescription>You have {unreadCount} unread notifications</CardDescription></div>
                            <div className="flex gap-3">
                                <Select value={filter} onValueChange={setFilter}>
                                    <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        <SelectItem value="unread">Unread</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Select value={typeFilter} onValueChange={setTypeFilter}>
                                    <SelectTrigger className="w-40"><SelectValue placeholder="Type" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="order">Orders</SelectItem>
                                        <SelectItem value="payment">Payments</SelectItem>
                                        <SelectItem value="inventory">Inventory</SelectItem>
                                        <SelectItem value="system">System</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        {filteredNotifications.length === 0 ? (
                            <div className="p-12 text-center text-gray-500">
                                <Bell className="h-12 w-12 mx-auto mb-4 opacity-30" />
                                <p>No notifications found</p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {filteredNotifications.map((notification) => (
                                    <div key={notification._id} className={`p-4 hover:bg-gray-50 transition-colors ${notification.status === 'unread' ? 'bg-blue-50/30' : ''}`}>
                                        <div className="flex items-start gap-4">
                                            <div className={`p-2 rounded-lg ${notification.status === 'unread' ? 'bg-blue-100' : 'bg-gray-100'}`}>
                                                {getTypeIcon(notification.type)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="font-semibold text-gray-900">{notification.title}</span>
                                                    {getPriorityBadge(notification.priority)}
                                                    {notification.status === 'unread' && <span className="w-2 h-2 bg-blue-500 rounded-full"></span>}
                                                </div>
                                                <p className="text-gray-600 text-sm">{notification.message}</p>
                                                <p className="text-gray-400 text-xs mt-2">{formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {notification.status === 'unread' && (
                                                    <Button variant="ghost" size="sm" onClick={() => markAsRead(notification._id)} title="Mark as read">
                                                        <Check className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                <Button variant="ghost" size="sm" onClick={() => deleteNotification(notification._id)} title="Delete">
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

// Helper imports
import { Package, DollarSign } from 'lucide-react';

export default Notifications;
