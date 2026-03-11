import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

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

interface AdminNotificationsContextType {
    notifications: Notification[];
    unreadCount: number;
    loading: boolean;
    refreshNotifications: () => Promise<void>;
}

const AdminNotificationsContext = createContext<AdminNotificationsContextType | undefined>(undefined);

export const AdminNotificationsProvider = ({ children }: { children: ReactNode }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);

    const refreshNotifications = useCallback(async () => {
        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            const token = localStorage.getItem('adminAuthToken');

            const response = await fetch(`${apiUrl}/notifications?limit=50`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...(token && { 'Authorization': `Bearer ${token}` })
                }
            });

            if (!response.ok) return;
            const data = await response.json();

            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Poll for new notifications every 30 seconds
    useEffect(() => {
        refreshNotifications();
        const interval = setInterval(refreshNotifications, 30000);
        return () => clearInterval(interval);
    }, [refreshNotifications]);

    return (
        <AdminNotificationsContext.Provider value={{ notifications, unreadCount, loading, refreshNotifications }}>
            {children}
        </AdminNotificationsContext.Provider>
    );
};

export const useAdminNotifications = () => {
    const context = useContext(AdminNotificationsContext);
    if (context === undefined) {
        throw new Error('useAdminNotifications must be used within an AdminNotificationsProvider');
    }
    return context;
};
