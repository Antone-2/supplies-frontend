import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose, DialogFooter } from '@/components/ui/dialog';
import * as React from 'react';
import {
  Search,
  Eye,
  Edit,
  Package,
  Calendar,
  DollarSign,
  User,
  MoreVertical,
  Download,
  Trash2,
  FileText,
  RefreshCw,
  Truck,
  CheckCircle,
  XCircle,
  Send,
  CreditCard,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Order, OrderStatus, PaymentStatus } from '@/types/admin';

const OrdersManager = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<string>('');
  const [refreshing, setRefreshing] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchOrders = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const token = localStorage.getItem('adminAuthToken');

      const response = await fetch(`${apiUrl}/admin/orders`, {
        headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) }
      });

      if (!response.ok) throw new Error('Failed to fetch orders');
      const data = await response.json();

      let ordersArray = [];
      if (data.orders && Array.isArray(data.orders)) {
        ordersArray = data.orders;
      } else if (Array.isArray(data)) {
        ordersArray = data;
      }

      const mappedOrders = ordersArray.map((order: any) => ({
        ...order,
        items: order.items.map((item: any, index: number) => ({
          id: `${order.id}-item-${index}`,
          productId: item.productId,
          productName: item.name || item.productName || 'Unknown Product',
          productImage: item.image || '',
          quantity: item.quantity,
          price: item.price,
          total: item.quantity * item.price
        }))
      }));

      setOrders(mappedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast({ title: 'Error', description: 'Failed to load orders', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [toast]);

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !selectedStatus || order.status === selectedStatus;
    const matchesPaymentStatus = !selectedPaymentStatus || order.paymentStatus === selectedPaymentStatus;

    return matchesSearch && matchesStatus && matchesPaymentStatus;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', minimumFractionDigits: 0 }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getStatusBadge = (status: OrderStatus) => {
    const variants: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      processing: 'bg-blue-100 text-blue-800 border-blue-200',
      shipped: 'bg-purple-100 text-purple-800 border-purple-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      refunded: 'bg-gray-100 text-gray-800 border-gray-200',
      fulfilled: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      ready: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      picked_up: 'bg-cyan-100 text-cyan-800 border-cyan-200'
    };
    return <Badge className={`${variants[status] || 'bg-gray-100'} border`}>{status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}</Badge>;
  };

  const getPaymentStatusBadge = (status: PaymentStatus) => {
    const variants = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      paid: 'bg-green-100 text-green-800 border-green-200',
      failed: 'bg-red-100 text-red-800 border-red-200',
      refunded: 'bg-gray-100 text-gray-800 border-gray-200',
      partially_refunded: 'bg-orange-100 text-orange-800 border-orange-200'
    };
    return <Badge className={`${variants[status] || 'bg-gray-100'} border`}>{status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</Badge>;
  };

  // Dialog states
  const [showViewModal, setShowViewModal] = useState(false);
  // Unused states - kept for future modal implementations
  // const [showPaymentModal, setShowPaymentModal] = useState(false);
  // const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editPaymentStatus, setEditPaymentStatus] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');

  const handleViewOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId) || null;
    setSelectedOrder(order);
    setShowViewModal(true);
  };

  const handleDownloadInvoice = async (orderId: string) => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const token = localStorage.getItem('adminAuthToken');

      const response = await fetch(`${apiUrl}/invoices/order/${orderId}/pdf`, {
        headers: { ...(token && { 'Authorization': `Bearer ${token}` }) }
      });

      if (!response.ok) throw new Error('Failed to generate invoice');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast({ title: 'Invoice Downloaded', description: 'Invoice PDF has been downloaded.' });
    } catch (error) {
      console.error('Invoice download error:', error);
      toast({ title: 'Error', description: 'Failed to download invoice', variant: 'destructive' });
    }
  };

  const handleEmailInvoice = async (orderId: string) => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const token = localStorage.getItem('adminAuthToken');

      const response = await fetch(`${apiUrl}/invoices/order/${orderId}/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) },
        body: JSON.stringify({})
      });

      if (!response.ok) throw new Error('Failed to send invoice');

      toast({ title: 'Invoice Sent', description: 'Invoice has been sent to customer.' });
    } catch (error) {
      console.error('Email invoice error:', error);
      toast({ title: 'Error', description: 'Failed to send invoice', variant: 'destructive' });
    }
  };

  const handleProcessRefund = async () => {
    if (!selectedOrder) return;

    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const token = localStorage.getItem('adminAuthToken');

      const response = await fetch(`${apiUrl}/refunds/order/${selectedOrder.id}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) },
        body: JSON.stringify({
          amount: parseFloat(refundAmount) || selectedOrder.total,
          reason: refundReason,
          notifyCustomer: true
        })
      });

      if (!response.ok) throw new Error('Failed to process refund');

      toast({ title: 'Refund Processed', description: 'Refund has been processed successfully.' });
      setShowRefundModal(false);
      fetchOrders();
    } catch (error) {
      console.error('Refund error:', error);
      toast({ title: 'Error', description: 'Failed to process refund', variant: 'destructive' });
    }
  };

  const handleStatusAction = async (orderId: string, action: string, extraData?: any) => {
    setRefreshing(orderId);
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const token = localStorage.getItem('adminAuthToken');

      const response = await fetch(`${apiUrl}/admin/orders/${orderId}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) },
        body: extraData ? JSON.stringify(extraData) : undefined
      });

      if (!response.ok) throw new Error(`Failed to ${action} order`);

      toast({ title: 'Success', description: `Order ${action}ed successfully.` });
      fetchOrders();
    } catch (error) {
      console.error('Status action error:', error);
      toast({ title: 'Error', description: `Failed to ${action} order`, variant: 'destructive' });
    } finally {
      setRefreshing(null);
    }
  };

  const handleRefreshPayment = async (orderId: string) => {
    setRefreshing(orderId);
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const token = localStorage.getItem('adminAuthToken');

      const response = await fetch(`${apiUrl}/admin/orders/${orderId}/refresh-payment`, {
        method: 'POST',
        headers: { ...(token && { 'Authorization': `Bearer ${token}` }) }
      });

      if (!response.ok) throw new Error('Failed to refresh payment');

      toast({ title: 'Payment Refreshed', description: 'Payment status has been updated.' });
      fetchOrders();
    } catch (error) {
      console.error('Payment refresh error:', error);
      toast({ title: 'Error', description: 'Failed to refresh payment status', variant: 'destructive' });
    } finally {
      setRefreshing(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const confirmed = window.confirm(`Are you sure you want to delete order ${order.orderNumber}? This action cannot be undone.`);
    if (!confirmed) return;

    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const token = localStorage.getItem('adminAuthToken');

      const response = await fetch(`${apiUrl}/admin/orders/${orderId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) }
      });

      if (!response.ok) throw new Error('Failed to delete order');

      setOrders(prev => prev.filter(o => o.id !== orderId));
      toast({ title: 'Order Deleted', description: `Order ${order.orderNumber} has been removed.` });
    } catch (error) {
      console.error('Delete order error:', error);
      toast({ title: 'Error', description: 'Failed to delete order', variant: 'destructive' });
    }
  };

  const handleSaveOrderUpdate = async () => {
    if (!selectedOrder) return;
    try {
      const apiUrl = import.meta.env.VITE_API_URL;
      const token = localStorage.getItem('adminAuthToken');

      const response = await fetch(`${apiUrl}/admin/orders/${selectedOrder.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...(token && { 'Authorization': `Bearer ${token}` }) },
        body: JSON.stringify({ orderStatus: editStatus, paymentStatus: editPaymentStatus })
      });

      if (!response.ok) throw new Error('Failed to update order');

      toast({ title: 'Order Updated', description: 'Order status has been updated.' });
      setShowEditModal(false);
      setSelectedOrder(null);
      fetchOrders();
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to update order', variant: 'destructive' });
    }
  };

  const handleExport = () => {
    const csvHeaders = ['Order Number', 'Customer Name', 'Customer Email', 'Items Count', 'Total Amount', 'Order Status', 'Payment Status', 'Order Date', 'Tracking Number'];
    const csvData = filteredOrders.map(order => [
      order.orderNumber, order.customerName, order.customerEmail, order.items.length.toString(), order.total.toString(),
      order.status, order.paymentStatus, formatDate(order.createdAt), order.trackingNumber || ''
    ]);

    const csvContent = [csvHeaders, ...csvData].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `orders_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({ title: 'Export Successful', description: `Exported ${filteredOrders.length} orders to CSV.` });
  };

  const openRefundModal = (order: Order) => {
    setSelectedOrder(order);
    setRefundAmount(order.total.toString());
    setRefundReason('');
    setShowRefundModal(true);
  };

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const processingOrders = orders.filter(o => o.status === 'processing').length;
  const totalRevenue = orders.filter(o => o.paymentStatus === 'paid').reduce((sum, order) => sum + order.total, 0);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="text-center"><p className="mt-4 text-medical-body">Loading orders...</p></div></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-8 text-white shadow-2xl">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div>
              <h1 className="text-4xl font-bold flex items-center gap-3 mb-2">
                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm"><Package className="h-8 w-8" /></div>
                Orders Management
              </h1>
              <p className="text-emerald-100 text-lg">Manage customer orders and track fulfillment with precision</p>
            </div>
            <div className="flex gap-3">
              <Button onClick={fetchOrders} variant="secondary" className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4" /> Refresh
              </Button>
              <Button onClick={handleExport} className="flex items-center gap-2 bg-white text-emerald-600 hover:bg-emerald-50">
                <Download className="h-4 w-4" /> Export
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div><p className="text-sm text-emerald-600/70 font-medium mb-1">Total Orders</p><p className="text-3xl font-bold text-emerald-700">{totalOrders}</p></div>
                <div className="p-3 bg-emerald-100 rounded-xl"><Package className="h-6 w-6 text-emerald-600" /></div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-50 to-amber-50 border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div><p className="text-sm text-yellow-600/70 font-medium mb-1">Pending Orders</p><p className="text-3xl font-bold text-yellow-700">{pendingOrders}</p></div>
                <div className="p-3 bg-yellow-100 rounded-xl"><Calendar className="h-6 w-6 text-yellow-600" /></div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div><p className="text-sm text-blue-600/70 font-medium mb-1">Processing</p><p className="text-3xl font-bold text-blue-700">{processingOrders}</p></div>
                <div className="p-3 bg-blue-100 rounded-xl"><RefreshCw className="h-6 w-6 text-blue-600" /></div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div><p className="text-sm text-green-600/70 font-medium mb-1">Total Revenue</p><p className="text-3xl font-bold text-green-700">{formatCurrency(totalRevenue)}</p></div>
                <div className="p-3 bg-green-100 rounded-xl"><DollarSign className="h-6 w-6 text-green-600" /></div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardContent className="p-8">
            <div className="flex flex-col sm:flex-row gap-6">
              <div className="relative flex-1">
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Search Orders</Label>
                <div className="relative group">
                  <Search className="absolute inset-y-0 left-0 pl-4 h-12 flex items-center text-gray-400" />
                  <Input placeholder="Search by order number, customer name, or email..." value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                    className="pl-12 h-12 border-2 border-gray-200 rounded-xl focus:border-emerald-500 bg-white/50" />
                </div>
              </div>
              <div className="sm:w-48">
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Order Status</Label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="h-12 border-2 border-gray-200 rounded-xl"><SelectValue placeholder="All Statuses" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="fulfilled">Fulfilled</SelectItem>
                    <SelectItem value="ready">Ready</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:w-48">
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Payment Status</Label>
                <Select value={selectedPaymentStatus} onValueChange={setSelectedPaymentStatus}>
                  <SelectTrigger className="h-12 border-2 border-gray-200 rounded-xl"><SelectValue placeholder="All Payments" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                    <SelectItem value="partially_refunded">Partially Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100/50 border-b">
            <div className="flex items-center justify-between">
              <div><CardTitle className="text-2xl font-bold text-gray-800">Orders List</CardTitle><CardDescription>{filteredOrders.length} of {orders.length} orders</CardDescription></div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50/80">
                  <TableRow>
                    <TableHead className="font-semibold text-gray-700">Order Number</TableHead>
                    <TableHead className="font-semibold text-gray-700">Customer</TableHead>
                    <TableHead className="font-semibold text-gray-700">Items</TableHead>
                    <TableHead className="font-semibold text-gray-700">Total</TableHead>
                    <TableHead className="font-semibold text-gray-700">Status</TableHead>
                    <TableHead className="font-semibold text-gray-700">Payment</TableHead>
                    <TableHead className="font-semibold text-gray-700">Date</TableHead>
                    <TableHead className="text-right font-semibold text-gray-700">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-emerald-50/30 transition-all">
                      <TableCell className="py-4">
                        <div className="font-semibold text-gray-900">{order.orderNumber}</div>
                        {order.trackingNumber && <div className="text-sm text-gray-500 mt-1">Tracking: <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{order.trackingNumber}</span></div>}
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-100 rounded-lg"><User className="h-4 w-4 text-emerald-600" /></div>
                          <div><div className="font-semibold text-gray-900">{order.customerName}</div><div className="text-sm text-gray-500">{order.customerEmail}</div></div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4"><span className="font-medium text-gray-700">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span></TableCell>
                      <TableCell className="py-4"><div className="font-bold text-gray-900 text-lg">{formatCurrency(order.total)}</div></TableCell>
                      <TableCell className="py-4">{getStatusBadge(order.status)}</TableCell>
                      <TableCell className="py-4">{getPaymentStatusBadge(order.paymentStatus)}</TableCell>
                      <TableCell className="py-4"><div className="text-sm text-gray-600">{formatDate(order.createdAt)}</div></TableCell>
                      <TableCell className="text-right py-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-9 w-9 p-0 hover:bg-emerald-100">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuItem onClick={() => handleViewOrder(order.id)}><Eye className="h-4 w-4 mr-2" />View Details</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDownloadInvoice(order.id)}><FileText className="h-4 w-4 mr-2" />Download Invoice</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEmailInvoice(order.id)}><Send className="h-4 w-4 mr-2" />Email Invoice</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {order.paymentStatus === 'paid' && (
                              <DropdownMenuItem onClick={() => openRefundModal(order)}><CreditCard className="h-4 w-4 mr-2" />Process Refund</DropdownMenuItem>
                            )}
                            {order.paymentStatus === 'pending' && (
                              <DropdownMenuItem onClick={() => handleRefreshPayment(order.id)}><RefreshCw className="h-4 w-4 mr-2" />Refresh Payment</DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleStatusAction(order.id, 'process')} disabled={order.paymentStatus !== 'paid' || order.status !== 'pending'}>
                              <CheckCircle className="h-4 w-4 mr-2" />Process Order
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusAction(order.id, 'ship')} disabled={order.paymentStatus !== 'paid' || !['processing', 'fulfilled'].includes(order.status)}>
                              <Truck className="h-4 w-4 mr-2" />Ship Order
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusAction(order.id, 'deliver')} disabled={order.status !== 'shipped'}>
                              <Package className="h-4 w-4 mr-2" />Mark Delivered
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusAction(order.id, 'cancel')} disabled={['delivered', 'cancelled'].includes(order.status)} className="text-red-600">
                              <XCircle className="h-4 w-4 mr-2" />Cancel Order
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => { setSelectedOrder(order); setEditStatus(order.status); setEditPaymentStatus(order.paymentStatus); setShowEditModal(true); }}>
                              <Edit className="h-4 w-4 mr-2" />Edit Status
                            </DropdownMenuItem>
                            {order.paymentStatus !== 'paid' && (
                              <DropdownMenuItem onClick={() => handleDeleteOrder(order.id)} className="text-red-600"><Trash2 className="h-4 w-4 mr-2" />Delete Order</DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* View Order Modal */}
        <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>Order Details</DialogTitle></DialogHeader>
            {selectedOrder && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><strong>Order Number:</strong> {selectedOrder.orderNumber}</div>
                  <div><strong>Customer:</strong> {selectedOrder.customerName} ({selectedOrder.customerEmail})</div>
                  <div><strong>Status:</strong> {getStatusBadge(selectedOrder.status)}</div>
                  <div><strong>Payment:</strong> {getPaymentStatusBadge(selectedOrder.paymentStatus)}</div>
                  <div><strong>Total:</strong> {formatCurrency(selectedOrder.total)}</div>
                  <div><strong>Date:</strong> {formatDate(selectedOrder.createdAt)}</div>
                </div>
                <div><strong>Items:</strong>
                  <ul className="list-disc pl-5 mt-2">
                    {selectedOrder.items.map((item, idx) => (
                      <li key={idx}>{item.productName} x {item.quantity} ({formatCurrency(item.total)})</li>
                    ))}
                  </ul>
                </div>
                <DialogClose asChild><Button variant="outline">Close</Button></DialogClose>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Refund Modal */}
        <Dialog open={showRefundModal} onOpenChange={setShowRefundModal}>
          <DialogContent>
            <DialogHeader><DialogTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-orange-500" />Process Refund</DialogTitle></DialogHeader>
            {selectedOrder && (
              <div className="space-y-4">
                <div className="p-4 bg-orange-50 rounded-lg">
                  <p className="text-sm text-orange-800">Order: <strong>{selectedOrder.orderNumber}</strong></p>
                  <p className="text-sm text-orange-800">Total Amount: <strong>{formatCurrency(selectedOrder.total)}</strong></p>
                </div>
                <div>
                  <Label>Refund Amount</Label>
                  <Input type="number" value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} max={selectedOrder.total} />
                </div>
                <div>
                  <Label>Reason for Refund</Label>
                  <Input value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="Customer request, damaged item, etc." />
                </div>
                <DialogFooter>
                  <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                  <Button onClick={handleProcessRefund} className="bg-orange-500 hover:bg-orange-600">Process Refund</Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Order Modal */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent>
            <DialogHeader><DialogTitle>Update Order Status</DialogTitle></DialogHeader>
            {selectedOrder && (
              <div className="space-y-4">
                <div>
                  <Label>Order Status</Label>
                  <Select value={editStatus} onValueChange={setEditStatus}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="fulfilled">Fulfilled</SelectItem>
                      <SelectItem value="ready">Ready</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Payment Status</Label>
                  <Select value={editPaymentStatus} onValueChange={setEditPaymentStatus}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                      <SelectItem value="refunded">Refunded</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                  <Button onClick={handleSaveOrderUpdate}>Save Changes</Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default OrdersManager;
