import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminLayout from './AdminLayout';
import { AdminNotificationsProvider } from '../../context/AdminNotificationsContext';
import Dashboard from '../../pages/admin/Dashboard';
import ProductsManager from '../../pages/admin/ProductsManager';
import OrdersManager from '../../pages/admin/OrdersManager';
import UsersManager from '../../pages/admin/UsersManager';
import CategoriesManager from '../../pages/admin/CategoriesManager';
import Analytics from '../../pages/admin/Analytics';
import System from '../../pages/admin/System';
import Notifications from '../../pages/admin/Notifications';
import Settings from '../../pages/admin/Settings';

const AdminRoutes: React.FC = () => {
    return (
        <AdminNotificationsProvider>
            <Routes>
                <Route path="/" element={<AdminLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="products" element={<ProductsManager />} />
                    <Route path="orders" element={<OrdersManager />} />
                    <Route path="categories" element={<CategoriesManager />} />
                    <Route path="users" element={<UsersManager />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="system" element={<System />} />
                    <Route path="notifications" element={<Notifications />} />
                    <Route path="settings" element={<Settings />} />
                </Route>
            </Routes>
        </AdminNotificationsProvider>
    );
};

export default AdminRoutes;
