import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Wifi, WifiOff, User, Mail, Phone, Calendar, Crown, Shield, Users, Trash2, Eye, Search, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';


const UsersManager = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRole, setSelectedRole] = useState<string>('');
    const [selectedStatus, setSelectedStatus] = useState<string>('');
    const { toast } = useToast();

    // Filter users based on search and filters
    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            // Search filter
            const matchesSearch = !searchQuery ||
                user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (user.phone && user.phone.includes(searchQuery));

            // Role filter
            const matchesRole = !selectedRole || selectedRole === 'all' || user.role === selectedRole;

            // Status filter
            const matchesStatus = !selectedStatus || selectedStatus === 'all' ||
                (selectedStatus === 'active' && user.active) ||
                (selectedStatus === 'inactive' && !user.active);

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, searchQuery, selectedRole, selectedStatus]);

    // Clear all filters
    const clearFilters = () => {
        setSearchQuery('');
        setSelectedRole('');
        setSelectedStatus('');
    };

    const testApiCall = async () => {
        console.log(' Manual API test triggered');
        const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
        const token = localStorage.getItem('adminAuthToken');
        console.log('API URL:', apiUrl);
        console.log('Token present:', !!token);

        try {
            const response = await fetch(`${apiUrl}/admin/users`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            console.log('Response status:', response.status);
            const data = await response.json();
            console.log('Response data:', data);
        } catch (error) {
            console.error('Manual API test error:', error);
        }
    };


    (window as any).testUsersApi = testApiCall;

    const handleDeleteUser = async (user: any) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete user "${user.name}"?\n\nThis action cannot be undone and will permanently remove the user from the system.`
        );

        if (!confirmed) return;

        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            const token = localStorage.getItem('adminAuthToken');

            const response = await fetch(`${apiUrl}/admin/users/${user.id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) throw new Error('Failed to delete user');

            setUsers(prev => prev.filter(u => u.id !== user.id));

            toast({
                title: 'User Deleted',
                description: `User "${user.name}" has been permanently removed from the system.`,
                duration: 4000,
                className: 'bg-orange-50 border-orange-200 text-orange-800 border-l-4 border-l-orange-500',
            });
        } catch (error) {
            console.error('Error deleting user:', error);
            toast({
                title: 'Delete Failed',
                description: 'Unable to delete the user. Please try again.',
                duration: 5000,
                variant: 'destructive',
                className: 'border-l-4 border-l-red-500',
            });
        }
    };

    useEffect(() => {
        console.log(' UsersManager useEffect triggered');

        const fetchUsers = async () => {
            console.log(' Starting fetchUsers function');
            try {
                const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
                const token = localStorage.getItem('adminAuthToken');

                console.log(' Fetching users from:', `${apiUrl}/admin/users`);
                console.log(' Admin token present:', !!token);
                console.log(' Admin token value:', token ? token.substring(0, 20) + '...' : 'null');


                console.log(' Making fetch request...');
                const response = await fetch(`${apiUrl}/admin/users`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });

                console.log(' Response received, status:', response.status);

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error(' API Error:', response.status, errorText);
                    throw new Error(`HTTP ${response.status}: ${errorText}`);
                }

                const data = await response.json();
                console.log(' Raw API Response:', data);


                let usersArray: any[] = [];

                if (data.users && Array.isArray(data.users)) {
                    usersArray = data.users;
                    console.log(' Found users array in data.users');
                } else if (data.data && Array.isArray(data.data)) {
                    usersArray = data.data;
                    console.log(' Found users array in data.data');
                } else if (Array.isArray(data)) {
                    usersArray = data;
                    console.log(' Found users array as root data');
                } else {
                    console.warn('️ Unexpected response structure:', Object.keys(data));
                    usersArray = [];
                }

                console.log(' Users Array Length:', usersArray.length);


                const mappedUsers = usersArray.map((user: any, index: number) => {
                    console.log(` Mapping user ${index + 1}:`, user.name || user.email);
                    console.log('Raw user data:', user);

                    return {
                        id: user._id || user.id || `temp-${index}`,
                        name: user.name || user.email || 'Unknown User',
                        email: user.email || '',
                        role: user.role || 'user',
                        active: user.active !== undefined ? user.active : true,
                        createdAt: user.createdAt || user.created_at || new Date().toISOString(),
                        lastLogin: user.lastLogin || user.lastActive || user.last_login,
                        orders: user.orders || user.totalOrders || 0,
                        totalSpent: user.totalSpent || user.total_spent || user.totalAmount || 0,
                        phone: user.phone || user.phoneNumber || '',
                        verified: user.verified || user.emailVerified || user.verified_email || user.isVerified || false
                    };
                });

                console.log(' Mapped Users:', mappedUsers.length, 'users');
                console.log(' Sample user data:', mappedUsers.slice(0, 2));

                setUsers(mappedUsers);
                setConnectionStatus('connected');

                if (mappedUsers.length === 0) {
                    console.log(' No users found in database');
                    toast({
                        title: 'No Users Found',
                        description: 'The database contains no user records. This is normal for a new installation.',
                    });
                } else {
                    console.log(` Successfully loaded ${mappedUsers.length} users from database`);
                    toast({
                        title: 'Users Loaded Successfully',
                        description: `Loaded ${mappedUsers.length} users from database.`,
                    });
                }
            } catch (error: any) {
                console.error(' Error fetching users:', error);
                console.error(' Error details:', {
                    name: error.name,
                    message: error.message,
                    stack: error.stack
                });

                toast({
                    title: 'Failed to Load Users',
                    description: error.message || 'Unable to connect to the database. Please check your backend configuration.',
                    variant: 'destructive'
                });


                setUsers([]);
                setConnectionStatus('disconnected');
            } finally {
                console.log(' Finally block - setting loading to false');
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);


    return (
        <div className="w-full max-w-[1600px] mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                        Users Management
                        {filteredUsers.length > 0 && (
                            <Badge variant="secondary" className="ml-2">
                                {filteredUsers.length} users
                            </Badge>
                        )}
                        {connectionStatus === 'connected' && (
                            <Badge className="ml-2 bg-green-100 text-green-800 border-green-200">
                                <Wifi className="h-3 w-3 mr-1" />
                                Connected
                            </Badge>
                        )}
                        {connectionStatus === 'disconnected' && (
                            <Badge className="ml-2 bg-red-100 text-red-800 border-red-200">
                                <WifiOff className="h-3 w-3 mr-1" />
                                Disconnected
                            </Badge>
                        )}
                    </h1>
                    <p className="text-muted-foreground">
                        Manage your users, customers, and staff
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        onClick={testApiCall}
                        className="gap-2"
                    >
                        Test API
                    </Button>
                </div>
            </div>

            {loading ? (
                <Card>
                    <CardContent className="p-12">
                        <div className="text-center space-y-4">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                            <div>
                                <p className="text-lg text-muted-foreground">Loading users from database...</p>
                                <p className="text-sm text-muted-foreground mt-2">
                                    Check the browser console (F12) for detailed logs.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-6">
                    {/* Search and Filters */}
                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
                        <CardContent className="p-6">
                            <div className="flex flex-col lg:flex-row gap-4">
                                <div className="flex-1 relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <Input
                                        id="search-users"
                                        name="searchUsers"
                                        placeholder="Search by name, email, or phone..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10 h-11 border-2 border-gray-200 rounded-xl focus:border-primary"
                                    />
                                </div>
                                <div className="flex gap-2 flex-wrap">
                                    <Select value={selectedRole} onValueChange={setSelectedRole}>
                                        <SelectTrigger className="w-[140px] h-11">
                                            <SelectValue placeholder="All Roles" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Roles</SelectItem>
                                            <SelectItem value="user">User</SelectItem>
                                            <SelectItem value="admin">Admin</SelectItem>
                                            <SelectItem value="super_admin">Super Admin</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                                        <SelectTrigger className="w-[140px] h-11">
                                            <SelectValue placeholder="All Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Status</SelectItem>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="inactive">Inactive</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {(searchQuery || selectedRole || selectedStatus) && (
                                        <Button variant="ghost" onClick={clearFilters} className="h-11 gap-2">
                                            <X className="h-4 w-4" />
                                            Clear
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-blue-600">Total Users</p>
                                        <p className="text-2xl font-bold text-blue-900">{filteredUsers.length}</p>
                                    </div>
                                    <Users className="h-6 w-6 text-blue-600" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-green-600">Active</p>
                                        <p className="text-2xl font-bold text-green-900">
                                            {filteredUsers.filter(u => u.active).length}
                                        </p>
                                    </div>
                                    <div className="h-6 w-6 bg-green-500 rounded-full flex items-center justify-center">
                                        <User className="h-3 w-3 text-white" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-purple-600">Admins</p>
                                        <p className="text-2xl font-bold text-purple-900">
                                            {filteredUsers.filter(u => u.role === 'admin' || u.role === 'super_admin').length}
                                        </p>
                                    </div>
                                    <Shield className="h-6 w-6 text-purple-600" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
                            <CardContent className="p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-orange-600">Verified</p>
                                        <p className="text-2xl font-bold text-orange-900">
                                            {filteredUsers.filter(u => u.verified).length}
                                        </p>
                                    </div>
                                    <Crown className="h-6 w-6 text-orange-600" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {filteredUsers.length === 0 ? (
                        <Card className="text-center py-12">
                            <CardContent>
                                <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                                    {searchQuery || selectedRole || selectedStatus ? 'No Users Found' : 'No Users Yet'}
                                </h3>
                                <p className="text-muted-foreground">
                                    {searchQuery || selectedRole || selectedStatus
                                        ? 'Try adjusting your search or filters.'
                                        : 'No users are currently registered in the system.'}
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {filteredUsers.map((user, index) => (
                                <Card key={user.id || index} className="hover:shadow-md transition-all duration-200 border-l-4 border-l-blue-500 relative">
                                    <CardContent className="p-4">
                                        <div className="absolute top-2 right-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDeleteUser(user)}
                                                className="h-8 w-8 p-0 hover:bg-red-100 hover:text-red-700 transition-all duration-300"
                                                title="Delete User"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                        <div className="flex items-center space-x-3 mb-3 pr-10">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={user.avatar} alt={user.name} />
                                                <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold text-sm">
                                                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-sm truncate">{user.name}</h3>
                                                <div className="flex items-center gap-1 mt-1">
                                                    {user.role === 'super_admin' && (
                                                        <Badge className="bg-purple-100 text-purple-800 border-purple-200 text-xs px-1 py-0">
                                                            <Crown className="h-2 w-2 mr-1" />
                                                            Super
                                                        </Badge>
                                                    )}
                                                    {user.role === 'admin' && (
                                                        <Badge className="bg-blue-100 text-blue-800 border-blue-200 text-xs px-1 py-0">
                                                            <Shield className="h-2 w-2 mr-1" />
                                                            Admin
                                                        </Badge>
                                                    )}
                                                    {user.role === 'user' && (
                                                        <Badge variant="secondary" className="text-xs px-1 py-0">
                                                            <User className="h-2 w-2 mr-1" />
                                                            User
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2 text-xs">
                                            <div className="flex items-center text-muted-foreground">
                                                <Mail className="h-3 w-3 mr-2 text-blue-500 flex-shrink-0" />
                                                <span className="truncate">{user.email}</span>
                                            </div>

                                            {user.phone && (
                                                <div className="flex items-center text-muted-foreground">
                                                    <Phone className="h-3 w-3 mr-2 text-green-500 flex-shrink-0" />
                                                    <span className="truncate">{user.phone}</span>
                                                </div>
                                            )}

                                            <div className="flex items-center text-muted-foreground">
                                                <Calendar className="h-3 w-3 mr-2 text-orange-500 flex-shrink-0" />
                                                <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                                            </div>

                                            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                                                <div className="text-center">
                                                    <p className="text-muted-foreground text-xs">Orders</p>
                                                    <p className="font-semibold text-sm">{user.orders || 0}</p>
                                                </div>
                                                <div className="text-center">
                                                    <p className="text-muted-foreground text-xs">Spent</p>
                                                    <p className="font-semibold text-sm">KES {(user.totalSpent || 0).toLocaleString()}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                {user.active ? (
                                                    <Badge className="bg-green-100 text-green-800 border-green-200 text-xs px-2 py-0">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-red-100 text-red-800 border-red-200 text-xs px-2 py-0">
                                                        Inactive
                                                    </Badge>
                                                )}

                                                {user.verified && (
                                                    <div className="flex items-center text-green-600">
                                                        <Crown className="h-3 w-3" />
                                                    </div>
                                                )}
                                            </div>

                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="w-full mt-3 text-xs"
                                                disabled
                                            >
                                                <Eye className="h-3 w-3 mr-1" />
                                                View Orders ({user.orders || 0})
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default UsersManager;
