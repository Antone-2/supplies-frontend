import { Routes, Route } from 'react-router-dom';
import { AdminAuthProvider } from '@/context/AdminAuthContext';
import AdminProtectedRoute from '@/components/admin/AdminProtectedRoute';
import AdminLayout from '@/layouts/AdminLayout';
import AdminLogin from '@/pages/admin/AdminLogin';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import UsersManager from '@/pages/admin/UsersManager';
import OrdersManager from '@/pages/admin/OrdersManager';


const AdminRoutes = () => {
    return (
        <AdminAuthProvider>
            <Routes>
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={
                    <AdminProtectedRoute>
                        <AdminLayout />
                    </AdminProtectedRoute>
                }>
                    <Route index element={<AdminDashboard />} />
                    <Route path="dashboard" element={<AdminDashboard />} />

                    <Route
                        path="users"
                        element={
                            <AdminProtectedRoute requiredPermission="manage_users">
                                <UsersManager />
                            </AdminProtectedRoute>
                        }
                    />

                    <Route
                        path="orders"
                        element={
                            <AdminProtectedRoute requiredPermission="manage_orders">
                                <OrdersManager />
                            </AdminProtectedRoute>
                        }
                    />
                </Route>
            </Routes>
        </AdminAuthProvider>
    );
};

export default AdminRoutes;
