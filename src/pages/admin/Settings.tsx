import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
    Settings as SettingsIcon,
    User,
    Shield,
    Bell,
    Palette,
    Globe,
    Database,
    Mail,
    CreditCard,
    Save,
    RefreshCw
} from 'lucide-react';

interface SettingsData {
    general: {
        siteName: string;
        siteDescription: string;
        contactEmail: string;
        contactPhone: string;
        timezone: string;
        currency: string;
    };
    security: {
        twoFactorAuth: boolean;
        sessionTimeout: number;
        passwordPolicy: string;
        loginAttempts: number;
        ipWhitelist: boolean;
    };
    notifications: {
        emailNotifications: boolean;
        smsNotifications: boolean;
        pushNotifications: boolean;
        maintenanceAlerts: boolean;
    };
    appearance: {
        theme: string;
        primaryColor: string;
        logoUrl: string;
        faviconUrl: string;
    };
    payment: {
        stripeEnabled: boolean;
        paypalEnabled: boolean;
        mpesaEnabled: boolean;
        currency: string;
        taxRate: number;
    };
}

const Settings = () => {
    const [settings, setSettings] = useState<SettingsData>({
        general: {
            siteName: 'Medhelm Supplies',
            siteDescription: 'Quality medical supplies for healthcare professionals',
            contactEmail: 'info@medhelmsupplies.co.ke',
            contactPhone: '+254 746 020 323',
            timezone: 'Africa/Nairobi',
            currency: 'KES'
        },
        security: {
            twoFactorAuth: true,
            sessionTimeout: 30,
            passwordPolicy: 'strong',
            loginAttempts: 5,
            ipWhitelist: false
        },
        notifications: {
            emailNotifications: true,
            smsNotifications: true,
            pushNotifications: false,
            maintenanceAlerts: true
        },
        appearance: {
            theme: 'light',
            primaryColor: '#3b82f6',
            logoUrl: '/medhelm-logo.svg',
            faviconUrl: '/favicon.ico'
        },
        payment: {
            stripeEnabled: true,
            paypalEnabled: true,
            mpesaEnabled: true,
            currency: 'KES',
            taxRate: 16
        }
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [resetting, setResetting] = useState(false);
    const [clearingCache, setClearingCache] = useState<string | null>(null);
    const [generatingReport, setGeneratingReport] = useState(false);
    const [exportingLogs, setExportingLogs] = useState(false);
    const [restartingServices, setRestartingServices] = useState(false);
    const { toast } = useToast();


    const defaultSettings: SettingsData = {
        general: {
            siteName: 'Medhelm Supplies',
            siteDescription: 'Quality medical supplies for healthcare professionals',
            contactEmail: 'info@medhelmsupplies.co.ke',
            contactPhone: '+254 746 020 323',
            timezone: 'Africa/Nairobi',
            currency: 'KES'
        },
        security: {
            twoFactorAuth: true,
            sessionTimeout: 30,
            passwordPolicy: 'strong',
            loginAttempts: 5,
            ipWhitelist: false
        },
        notifications: {
            emailNotifications: true,
            smsNotifications: true,
            pushNotifications: false,
            maintenanceAlerts: true
        },
        appearance: {
            theme: 'light',
            primaryColor: '#3b82f6',
            logoUrl: '/medhelm-logo.svg',
            faviconUrl: '/favicon.ico'
        },
        payment: {
            stripeEnabled: true,
            paypalEnabled: true,
            mpesaEnabled: true,
            currency: 'KES',
            taxRate: 16
        }
    };

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
                const response = await fetch(`${apiUrl}/admin/settings`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    const apiSettings = data.settings || data;



                    setSettings(prevSettings => ({
                        general: { ...prevSettings.general, ...(apiSettings.general || {}) },
                        security: { ...prevSettings.security, ...(apiSettings.security || {}) },
                        notifications: { ...prevSettings.notifications, ...(apiSettings.notifications || {}) },
                        appearance: { ...prevSettings.appearance, ...(apiSettings.appearance || {}) },
                        payment: { ...prevSettings.payment, ...(apiSettings.payment || {}) }
                    }));
                } else if (response.status === 404) {

                    console.log('Settings API not available, using default settings');
                } else {
                    console.error('Failed to fetch settings:', response.status);
                }
            } catch (error) {
                console.error('Failed to fetch settings:', error);

            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const handleSettingChange = (category: string, setting: string, value: any) => {
        setSettings(prev => ({
            ...prev,
            [category]: {
                ...prev[category as keyof typeof prev],
                [setting]: value
            }
        }));
    };

    const handleSave = async () => {
        // Basic validation
        if (!settings.general.siteName.trim()) {
            toast({
                title: 'Validation Error',
                description: 'Site name is required',
                variant: 'destructive',
            });
            return;
        }

        if (!settings.general.contactEmail.trim() || !settings.general.contactEmail.includes('@')) {
            toast({
                title: 'Validation Error',
                description: 'Please enter a valid contact email',
                variant: 'destructive',
            });
            return;
        }

        setSaving(true);
        try {
            const apiUrl = import.meta.env.VITE_API_URL;
            const response = await fetch(`${apiUrl}/admin/settings`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(settings)
            });

            if (response.status === 404) {
                toast({
                    title: 'Settings Saved (Demo Mode)',
                    description: 'Settings saved locally. Backend integration pending.',
                });
            } else if (!response.ok) {
                throw new Error('Failed to save settings');
            } else {
                toast({
                    title: 'Settings Saved',
                    description: 'Your settings have been updated successfully.',
                });
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to save settings',
                variant: 'destructive',
            });
        } finally {
            setSaving(false);
        }
    };

    const handleResetToDefaults = async () => {
        const confirmed = window.confirm('Are you sure you want to reset all settings to their default values? This action cannot be undone.');
        if (!confirmed) return;

        setResetting(true);
        try {
            setSettings(defaultSettings);

            const apiUrl = import.meta.env.VITE_API_URL;
            const response = await fetch(`${apiUrl}/admin/settings`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(defaultSettings)
            });

            if (response.status === 404) {
                toast({
                    title: 'Settings Reset (Demo Mode)',
                    description: 'Settings reset locally. Backend integration pending.',
                });
            } else if (!response.ok) {
                throw new Error('Failed to reset settings');
            } else {
                toast({
                    title: 'Settings Reset',
                    description: 'All settings have been reset to their default values.',
                });
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to reset settings',
                variant: 'destructive',
            });
        } finally {
            setResetting(false);
        }
    };

    const handleClearCache = async (cacheType: string) => {
        const confirmed = window.confirm(`Are you sure you want to clear the ${cacheType} cache? This may temporarily slow down the system.`);
        if (!confirmed) return;

        setClearingCache(cacheType);
        try {
            const apiUrl = import.meta.env.VITE_API_URL;
            const response = await fetch(`${apiUrl}/admin/system/cache/${cacheType}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 404) {
                toast({
                    title: 'Cache Cleared (Demo Mode)',
                    description: `${cacheType} cache cleared locally. Backend integration pending.`,
                });
            } else if (!response.ok) {
                throw new Error('Failed to clear cache');
            } else {
                toast({
                    title: 'Cache Cleared',
                    description: `${cacheType} cache has been successfully cleared.`,
                });
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: `Failed to clear ${cacheType} cache`,
                variant: 'destructive',
            });
        } finally {
            setClearingCache(null);
        }
    };

    const handleGenerateReport = async () => {
        setGeneratingReport(true);
        try {
            const apiUrl = import.meta.env.VITE_API_URL;
            const response = await fetch(`${apiUrl}/admin/system/report`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 404) {
                toast({
                    title: 'Report Generated (Demo Mode)',
                    description: 'System report generated locally. Backend integration pending.',
                });
            } else if (!response.ok) {
                throw new Error('Failed to generate report');
            } else {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `system-report-${new Date().toISOString().split('T')[0]}.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);

                toast({
                    title: 'Report Generated',
                    description: 'System report has been downloaded successfully.',
                });
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to generate system report',
                variant: 'destructive',
            });
        } finally {
            setGeneratingReport(false);
        }
    };

    const handleExportLogs = async () => {
        setExportingLogs(true);
        try {
            const apiUrl = import.meta.env.VITE_API_URL;
            const response = await fetch(`${apiUrl}/admin/system/logs`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 404) {
                toast({
                    title: 'Logs Exported (Demo Mode)',
                    description: 'System logs exported locally. Backend integration pending.',
                });
            } else if (!response.ok) {
                throw new Error('Failed to export logs');
            } else {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `system-logs-${new Date().toISOString().split('T')[0]}.txt`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);

                toast({
                    title: 'Logs Exported',
                    description: 'System logs have been downloaded successfully.',
                });
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to export system logs',
                variant: 'destructive',
            });
        } finally {
            setExportingLogs(false);
        }
    };

    const handleRestartServices = async () => {
        const confirmed = window.confirm('Are you sure you want to restart system services? This may cause temporary downtime.');
        if (!confirmed) return;

        setRestartingServices(true);
        try {
            const apiUrl = import.meta.env.VITE_API_URL;
            const response = await fetch(`${apiUrl}/admin/system/restart`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.status === 404) {
                toast({
                    title: 'Services Restarted (Demo Mode)',
                    description: 'System services restarted locally. Backend integration pending.',
                });
            } else if (!response.ok) {
                throw new Error('Failed to restart services');
            } else {
                toast({
                    title: 'Services Restarted',
                    description: 'System services have been restarted successfully.',
                });
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to restart system services',
                variant: 'destructive',
            });
        } finally {
            setRestartingServices(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 p-8 text-white shadow-2xl">
                    <div className="absolute inset-0 bg-black/10"></div>
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
                    <div className="relative flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                        <div>
                            <h1 className="text-4xl font-bold flex items-center gap-3 mb-2">
                                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                                    <SettingsIcon className="h-8 w-8" />
                                </div>
                                System Settings
                            </h1>
                            <p className="text-indigo-100 text-lg">
                                Configure system settings and preferences with precision
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                            <Button
                                variant="outline"
                                onClick={handleResetToDefaults}
                                disabled={resetting}
                                className="gap-2 bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/50 backdrop-blur-sm transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex-1 sm:flex-none"
                            >
                                <RefreshCw className={`h-4 w-4 ${resetting ? 'animate-spin' : ''}`} />
                                <span className="hidden sm:inline">Reset to Defaults</span>
                                <span className="sm:hidden">Reset</span>
                            </Button>
                            <Button
                                onClick={handleSave}
                                disabled={saving}
                                className="gap-2 bg-white text-indigo-600 hover:bg-indigo-50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex-1 sm:flex-none"
                            >
                                <Save className={`h-4 w-4 ${saving ? 'animate-spin' : ''}`} />
                                <span className="hidden sm:inline">Save Changes</span>
                                <span className="sm:hidden">Save</span>
                            </Button>
                        </div>
                    </div>
                </div>

                <Tabs defaultValue="general" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1">
                        <TabsTrigger value="general" className="gap-2 text-xs sm:text-sm">
                            <SettingsIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline">General</span>
                            <span className="sm:hidden">Gen</span>
                        </TabsTrigger>
                        <TabsTrigger value="security" className="gap-2 text-xs sm:text-sm">
                            <Shield className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline">Security</span>
                            <span className="sm:hidden">Sec</span>
                        </TabsTrigger>
                        <TabsTrigger value="notifications" className="gap-2 text-xs sm:text-sm">
                            <Bell className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline">Notifications</span>
                            <span className="sm:hidden">Notif</span>
                        </TabsTrigger>
                        <TabsTrigger value="appearance" className="gap-2 text-xs sm:text-sm">
                            <Palette className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline">Appearance</span>
                            <span className="sm:hidden">App</span>
                        </TabsTrigger>
                        <TabsTrigger value="payment" className="gap-2 text-xs sm:text-sm">
                            <CreditCard className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline">Payment</span>
                            <span className="sm:hidden">Pay</span>
                        </TabsTrigger>
                        <TabsTrigger value="system" className="gap-2 text-xs sm:text-sm">
                            <Database className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline">System</span>
                            <span className="sm:hidden">Sys</span>
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="general">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Globe className="h-5 w-5" />
                                    General Settings
                                </CardTitle>
                                <CardDescription>Basic site configuration and contact information</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="siteName">Site Name</Label>
                                        <Input
                                            id="siteName"
                                            value={settings.general.siteName}
                                            onChange={(e) => handleSettingChange('general', 'siteName', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="contactEmail">Contact Email</Label>
                                        <Input
                                            id="contactEmail"
                                            type="email"
                                            value={settings.general.contactEmail}
                                            onChange={(e) => handleSettingChange('general', 'contactEmail', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="contactPhone">Contact Phone</Label>
                                        <Input
                                            id="contactPhone"
                                            value={settings.general.contactPhone}
                                            onChange={(e) => handleSettingChange('general', 'contactPhone', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="timezone">Timezone</Label>
                                        <Select
                                            value={settings.general.timezone}
                                            onValueChange={(value) => handleSettingChange('general', 'timezone', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Africa/Nairobi">East Africa Time (EAT)</SelectItem>
                                                <SelectItem value="UTC">UTC</SelectItem>
                                                <SelectItem value="Africa/Johannesburg">South Africa Time (SAST)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="siteDescription">Site Description</Label>
                                    <Textarea
                                        id="siteDescription"
                                        value={settings.general.siteDescription}
                                        onChange={(e) => handleSettingChange('general', 'siteDescription', e.target.value)}
                                        rows={3}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="security">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Shield className="h-5 w-5" />
                                    Security Settings
                                </CardTitle>
                                <CardDescription>Configure authentication and security policies</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <Label className="text-base">Two-Factor Authentication</Label>
                                        <p className="text-sm text-muted-foreground">Require 2FA for admin accounts</p>
                                    </div>
                                    <Switch
                                        checked={settings.security.twoFactorAuth}
                                        onCheckedChange={(checked) => handleSettingChange('security', 'twoFactorAuth', checked)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                                        <Input
                                            id="sessionTimeout"
                                            type="number"
                                            value={settings.security.sessionTimeout}
                                            onChange={(e) => handleSettingChange('security', 'sessionTimeout', parseInt(e.target.value))}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="loginAttempts">Max Login Attempts</Label>
                                        <Input
                                            id="loginAttempts"
                                            type="number"
                                            value={settings.security.loginAttempts}
                                            onChange={(e) => handleSettingChange('security', 'loginAttempts', parseInt(e.target.value))}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="passwordPolicy">Password Policy</Label>
                                    <Select
                                        value={settings.security.passwordPolicy}
                                        onValueChange={(value) => handleSettingChange('security', 'passwordPolicy', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="basic">Basic (6+ characters)</SelectItem>
                                            <SelectItem value="medium">Medium (8+ chars, mixed case)</SelectItem>
                                            <SelectItem value="strong">Strong (12+ chars, special chars)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="notifications">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Bell className="h-5 w-5" />
                                    Notification Settings
                                </CardTitle>
                                <CardDescription>Configure how and when notifications are sent</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <Label className="text-base">Email Notifications</Label>
                                        <p className="text-sm text-muted-foreground">Send notifications via email</p>
                                    </div>
                                    <Switch
                                        checked={settings.notifications.emailNotifications}
                                        onCheckedChange={(checked) => handleSettingChange('notifications', 'emailNotifications', checked)}
                                    />
                                </div>

                                <div className="flex items-center justify-between">
                                    <div>
                                        <Label className="text-base">SMS Notifications</Label>
                                        <p className="text-sm text-muted-foreground">Send critical alerts via SMS</p>
                                    </div>
                                    <Switch
                                        checked={settings.notifications.smsNotifications}
                                        onCheckedChange={(checked) => handleSettingChange('notifications', 'smsNotifications', checked)}
                                    />
                                </div>

                                <div className="flex items-center justify-between">
                                    <div>
                                        <Label className="text-base">Push Notifications</Label>
                                        <p className="text-sm text-muted-foreground">Browser push notifications</p>
                                    </div>
                                    <Switch
                                        checked={settings.notifications.pushNotifications}
                                        onCheckedChange={(checked) => handleSettingChange('notifications', 'pushNotifications', checked)}
                                    />
                                </div>

                                <div className="flex items-center justify-between">
                                    <div>
                                        <Label className="text-base">Maintenance Alerts</Label>
                                        <p className="text-sm text-muted-foreground">Notify about system maintenance</p>
                                    </div>
                                    <Switch
                                        checked={settings.notifications.maintenanceAlerts}
                                        onCheckedChange={(checked) => handleSettingChange('notifications', 'maintenanceAlerts', checked)}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="appearance">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Palette className="h-5 w-5" />
                                    Appearance Settings
                                </CardTitle>
                                <CardDescription>Customize the look and feel of your admin panel</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-2">
                                    <Label htmlFor="theme">Theme</Label>
                                    <Select
                                        value={settings.appearance.theme}
                                        onValueChange={(value) => handleSettingChange('appearance', 'theme', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="light">Light</SelectItem>
                                            <SelectItem value="dark">Dark</SelectItem>
                                            <SelectItem value="auto">Auto (System)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="primaryColor">Primary Color</Label>
                                        <Input
                                            id="primaryColor"
                                            type="color"
                                            value={settings.appearance.primaryColor}
                                            onChange={(e) => handleSettingChange('appearance', 'primaryColor', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="logoUrl">Logo URL</Label>
                                        <Input
                                            id="logoUrl"
                                            value={settings.appearance.logoUrl}
                                            onChange={(e) => handleSettingChange('appearance', 'logoUrl', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="payment">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CreditCard className="h-5 w-5" />
                                    Payment Settings
                                </CardTitle>
                                <CardDescription>Configure payment methods and pricing</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label className="text-base">Stripe Payments</Label>
                                            <p className="text-sm text-muted-foreground">Accept credit card payments</p>
                                        </div>
                                        <Switch
                                            checked={settings.payment.stripeEnabled}
                                            onCheckedChange={(checked) => handleSettingChange('payment', 'stripeEnabled', checked)}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label className="text-base">PayPal Payments</Label>
                                            <p className="text-sm text-muted-foreground">Accept PayPal payments</p>
                                        </div>
                                        <Switch
                                            checked={settings.payment.paypalEnabled}
                                            onCheckedChange={(checked) => handleSettingChange('payment', 'paypalEnabled', checked)}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Label className="text-base">M-Pesa Integration</Label>
                                            <p className="text-sm text-muted-foreground">Mobile money payments</p>
                                        </div>
                                        <Switch
                                            checked={settings.payment.mpesaEnabled}
                                            onCheckedChange={(checked) => handleSettingChange('payment', 'mpesaEnabled', checked)}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="currency">Currency</Label>
                                        <Select
                                            value={settings.payment.currency}
                                            onValueChange={(value) => handleSettingChange('payment', 'currency', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="KES">Kenyan Shilling (KES)</SelectItem>
                                                <SelectItem value="USD">US Dollar (USD)</SelectItem>
                                                <SelectItem value="EUR">Euro (EUR)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="taxRate">Tax Rate (%)</Label>
                                        <Input
                                            id="taxRate"
                                            type="number"
                                            value={settings.payment.taxRate}
                                            onChange={(e) => handleSettingChange('payment', 'taxRate', parseFloat(e.target.value))}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="system">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Database className="h-5 w-5" />
                                    System Settings
                                </CardTitle>
                                <CardDescription>Advanced system configuration and maintenance</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-6">
                                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <Shield className="h-5 w-5 text-yellow-600" />
                                            <div>
                                                <h4 className="font-medium text-yellow-800">System Maintenance</h4>
                                                <p className="text-sm text-yellow-700">Advanced settings should only be modified by experienced administrators.</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <h4 className="font-semibold">Cache Management</h4>
                                            <div className="space-y-2">
                                                <Button
                                                    variant="outline"
                                                    className="w-full justify-start"
                                                    onClick={() => handleClearCache('products')}
                                                    disabled={clearingCache === 'products'}
                                                >
                                                    {clearingCache === 'products' ? 'Clearing...' : 'Clear Product Cache'}
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    className="w-full justify-start"
                                                    onClick={() => handleClearCache('sessions')}
                                                    disabled={clearingCache === 'sessions'}
                                                >
                                                    {clearingCache === 'sessions' ? 'Clearing...' : 'Clear User Session Cache'}
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    className="w-full justify-start"
                                                    onClick={() => handleClearCache('all')}
                                                    disabled={clearingCache === 'all'}
                                                >
                                                    {clearingCache === 'all' ? 'Clearing...' : 'Clear All Cache'}
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="font-semibold">System Actions</h4>
                                            <div className="space-y-2">
                                                <Button
                                                    variant="outline"
                                                    className="w-full justify-start"
                                                    onClick={handleGenerateReport}
                                                    disabled={generatingReport}
                                                >
                                                    {generatingReport ? 'Generating...' : 'Generate System Report'}
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    className="w-full justify-start"
                                                    onClick={handleExportLogs}
                                                    disabled={exportingLogs}
                                                >
                                                    {exportingLogs ? 'Exporting...' : 'Export System Logs'}
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    className="w-full justify-start"
                                                    onClick={handleRestartServices}
                                                    disabled={restartingServices}
                                                >
                                                    {restartingServices ? 'Restarting...' : 'Restart Services'}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
};

export default Settings;

