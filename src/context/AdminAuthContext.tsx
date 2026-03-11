import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';

interface AdminUser {
    id: string;
    email: string;
    name: string;
    role: 'admin' | 'super_admin';
    permissions: string[];
    lastLogin: string;
    active: boolean;
}

interface AdminAuthContextType {
    admin: AdminUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    token: string | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    refreshToken: () => Promise<void>;
    hasPermission: (permission: string) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';

export function AdminAuthProvider({ children }: { children: ReactNode }) {
    const [admin, setAdmin] = useState<AdminUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [token, setToken] = useState<string | null>(
        localStorage.getItem('adminAuthToken')
    );


    useEffect(() => {
        const initAuth = async () => {
            const storedToken = localStorage.getItem('adminAuthToken');

            if (storedToken) {
                try {
                    const adminData = await getCurrentAdmin(storedToken);
                    setToken(storedToken);
                } catch (error) {
                    console.error('Admin auto-login failed:', error);

                    localStorage.removeItem('adminAuthToken');
                }
            }
            setIsLoading(false);
        };
        initAuth();
    }, []);

    const getCurrentAdmin = async (authToken: string) => {

        try {
            const response = await fetch(`${API_URL}/admin/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Token expired or invalid');
                }
                throw new Error('Failed to get admin info');
            }

            const data = await response.json();
            console.log('Admin me response:', data);

            let adminData;

            if (data.admin) {
                adminData = data.admin;
            } else if (data.user) {
                adminData = data.user;
            } else if (data.data) {
                adminData = data.data;
            } else {
                adminData = data;
            }

            if (!adminData || !adminData.role) {
                throw new Error('Invalid admin data received');
            }

            setAdmin(adminData);
            return adminData;
        } catch (apiError) {
            console.error('API call failed:', apiError);
            throw apiError;
        }
    };

    const login = async (email: string, password: string) => {
        setIsLoading(true);

        try {
            const response = await fetch(`${API_URL}/admin/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            console.log('Admin login response:', data);

            if (!response.ok) {
                throw new Error(data.message || data.error || 'Admin login failed');
            }


            let adminData, authToken;

            if (data.admin && data.token) {
                adminData = data.admin;
                authToken = data.token;
            } else if (data.user && data.token) {
                adminData = data.user;
                authToken = data.token;
            } else if (data.data && data.data.token) {
                adminData = data.data;
                authToken = data.data.token;
            } else if (data.token && data.role) {
                adminData = data;
                authToken = data.token;
            } else {
                const { token, ...adminInfo } = data;
                adminData = adminInfo;
                authToken = token || data.token;
            }

            if (!adminData) {
                throw new Error('Invalid response: Admin data not found');
            }

            if (!adminData.role || (adminData.role !== 'admin' && adminData.role !== 'super_admin')) {
                throw new Error('Access denied. Admin privileges required.');
            }

            if (!authToken) {
                throw new Error('Invalid response: Authentication token not found');
            }

            setAdmin(adminData);
            setToken(authToken);
            localStorage.setItem('adminAuthToken', authToken);

            toast.success('Welcome back, Admin!', {
                description: `Logged in as ${adminData.name || adminData.email || 'Admin'}`,
            });

        } catch (error) {
            console.error('Admin login failed:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const refreshToken = async () => {
        const refreshToken = localStorage.getItem('adminRefreshToken');
        if (!refreshToken) {
            throw new Error('No refresh token available');
        }

        try {
            const response = await fetch(`${API_URL}/admin/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ refreshToken })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error('Token refresh failed');
            }

            setToken(data.token);
            localStorage.setItem('adminAuthToken', data.token);

            return data.token;
        } catch (error) {
            logout();
            throw error;
        }
    };

    const logout = () => {
        setAdmin(null);
        setToken(null);
        localStorage.removeItem('adminAuthToken');
        localStorage.removeItem('adminRefreshToken');

        toast.info('Logged out', {
            description: 'You have been logged out of the admin panel.',
        });
    };

    const hasPermission = (permission: string): boolean => {
        if (!admin) return false;
        if (admin.role === 'super_admin') return true;
        return admin.permissions.includes(permission);
    };

    const value: AdminAuthContextType = {
        admin,
        isAuthenticated: !!admin && !!token,
        isLoading,
        token,
        login,
        logout,
        refreshToken,
        hasPermission
    };

    return (
        <AdminAuthContext.Provider value={value}>
            {children}
        </AdminAuthContext.Provider>
    );
}

export function useAdminAuth() {
    const context = useContext(AdminAuthContext);
    if (context === undefined) {
        throw new Error('useAdminAuth must be used within an AdminAuthProvider');
    }
    return context;
}
