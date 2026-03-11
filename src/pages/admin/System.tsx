import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import {
    Monitor,
    Database,
    Server,
    Shield,
    AlertTriangle,
    CheckCircle,
    XCircle,
    RefreshCw,
    Settings,
    HardDrive,
    Cpu,
    MemoryStick
} from 'lucide-react';

interface SystemData {
    systemStatus: Array<{
        name: string;
        status: string;
        uptime: string;
        responseTime: string;
        icon: any;
        color: string;
    }>;
    systemMetrics: Array<{
        label: string;
        value: number;
        status: string;
        icon: any;
    }>;
    recentLogs: Array<{
        level: string;
        message: string;
        timestamp: string;
    }>;
    systemInfo: {
        os: string;
        nodeJs: string;
        database: string;
        avgResponse: string;
        throughput: string;
        errorRate: string;
        totalSpace: string;
        used: string;
        available: string;
    };
}

const System = () => {
    const [systemData, setSystemData] = useState<SystemData | null>(null);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        const fetchSystemData = async () => {
            try {
                const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
                const response = await fetch(`${apiUrl}/admin/system`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('adminAuthToken')}`,
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) throw new Error('Failed to fetch system data');

                const data = await response.json();
                setSystemData(data);
            } catch (error) {
                toast({
                    title: 'Error',
                    description: 'Failed to load system data',
                    variant: 'destructive',
                });
            } finally {
                setLoading(false);
            }
        };

        fetchSystemData();
    }, [toast]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="mt-4 text-medical-body">Loading system data...</p>
                </div>
            </div>
        );
    }

    if (!systemData) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="mt-4 text-medical-body">Failed to load system data</p>
                </div>
            </div>
        );
    }

    const { systemStatus, systemMetrics, recentLogs, systemInfo } = systemData;

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'healthy':
                return <CheckCircle className="h-4 w-4 text-green-600" />;
            case 'warning':
                return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
            case 'error':
                return <XCircle className="h-4 w-4 text-red-600" />;
            default:
                return <CheckCircle className="h-4 w-4 text-gray-600" />;
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'healthy':
                return <Badge className="bg-green-100 text-green-800">Healthy</Badge>;
            case 'warning':
                return <Badge className="bg-yellow-100 text-yellow-800">Warning</Badge>;
            case 'error':
                return <Badge className="bg-red-100 text-red-800">Error</Badge>;
            default:
                return <Badge variant="secondary">Unknown</Badge>;
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">System Monitor</h1>
                    <p className="text-muted-foreground mt-2">Monitor system health, performance, and logs</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="gap-2">
                        <RefreshCw className="h-4 w-4" />
                        Refresh
                    </Button>
                    <Button className="gap-2">
                        <Settings className="h-4 w-4" />
                        System Settings
                    </Button>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {systemStatus.map((service, index) => (
                    <Card key={index} className="hover:shadow-lg transition-shadow duration-200">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {service.name}
                            </CardTitle>
                            <service.icon className={`h-4 w-4 ${service.color}`} />
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2 mb-2">
                                {getStatusIcon(service.status)}
                                {getStatusBadge(service.status)}
                            </div>
                            <div className="space-y-1 text-xs text-muted-foreground">
                                <div>Uptime: {service.uptime}</div>
                                <div>Response: {service.responseTime}</div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Monitor className="h-5 w-5" />
                            System Metrics
                        </CardTitle>
                        <CardDescription>Real-time system resource usage</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            {systemMetrics.map((metric, index) => (
                                <div key={index} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <metric.icon className="h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm font-medium">{metric.label}</span>
                                        </div>
                                        <span className="text-sm text-muted-foreground">{metric.value}%</span>
                                    </div>
                                    <Progress
                                        value={metric.value}
                                        className={`h-2 ${metric.status === 'warning' ? '[&>div]:bg-yellow-500' :
                                            metric.status === 'error' ? '[&>div]:bg-red-500' : ''
                                            }`}
                                    />
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Database className="h-5 w-5" />
                            System Logs
                        </CardTitle>
                        <CardDescription>Recent system activities and events</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 max-h-80 overflow-y-auto">
                            {recentLogs.map((log, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${log.level === 'error' ? 'bg-red-500' :
                                        log.level === 'warning' ? 'bg-yellow-500' :
                                            'bg-blue-500'
                                        }`} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium">{log.message}</p>
                                        <p className="text-xs text-muted-foreground">{log.timestamp}</p>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className={`text-xs ${log.level === 'error' ? 'border-red-200 text-red-700' :
                                            log.level === 'warning' ? 'border-yellow-200 text-yellow-700' :
                                                'border-blue-200 text-blue-700'
                                            }`}
                                    >
                                        {log.level}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>System Information</CardTitle>
                    <CardDescription>Detailed system specifications and configuration</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="space-y-3">
                            <h4 className="font-semibold text-sm">Server Information</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">OS:</span>
                                    <span>{systemInfo.os}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Node.js:</span>
                                    <span>{systemInfo.nodeJs}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Database:</span>
                                    <span>{systemInfo.database}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h4 className="font-semibold text-sm">Performance</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Avg Response:</span>
                                    <span>{systemInfo.avgResponse}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Throughput:</span>
                                    <span>{systemInfo.throughput}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Error Rate:</span>
                                    <span>{systemInfo.errorRate}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h4 className="font-semibold text-sm">Storage</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Total Space:</span>
                                    <span>{systemInfo.totalSpace}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Used:</span>
                                    <span>{systemInfo.used}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Available:</span>
                                    <span>{systemInfo.available}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default System;

