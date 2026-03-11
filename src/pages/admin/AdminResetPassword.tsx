import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle, XCircle, Loader2, Eye, EyeOff, Shield, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import SEOHead from '@/components/SEOHead';
import MedhelmLogo from '@/assets/medhelm-logo.svg';

const AdminResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState<'loading' | 'form' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('');
    const [redirectCountdown, setRedirectCountdown] = useState(0);
    const [formData, setFormData] = useState({
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        const token = searchParams.get('token');
        if (!token) {
            setStatus('error');
            setMessage('Invalid reset link. No token provided.');
        } else {
            setStatus('form');
        }
    }, [searchParams]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.password !== formData.confirmPassword) {
            toast.error('Passwords do not match', {
                description: 'Please make sure both passwords are identical.',
            });
            return;
        }

        if (formData.password.length < 6) {
            toast.error('Password too short', {
                description: 'Password must be at least 6 characters long.',
            });
            return;
        }

        setStatus('loading');
        const token = searchParams.get('token');

        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            const response = await fetch(`${apiUrl}/admin/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    token,
                    newPassword: formData.password
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Password reset failed');
            }

            const data = await response.json();
            setStatus('success');
            setMessage(data.message || 'Password reset successful! You can now log in with your new password.');


            toast.success('Password Reset Successful!', {
                description: 'Your admin password has been changed. Redirecting to login...',
                duration: 4000,
            });


            setRedirectCountdown(5);
            const countdownInterval = setInterval(() => {
                setRedirectCountdown(prev => {
                    if (prev <= 1) {
                        clearInterval(countdownInterval);
                        navigate('/admin/login');
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

        } catch (error: any) {
            setStatus('error');
            setMessage(error.message || 'Failed to reset password. The link may be expired or invalid.');


            toast.error('Password Reset Failed', {
                description: error.message || 'The reset link may be invalid or expired.',
                duration: 4000,
            });
        }
    };

    const handleGoToLogin = () => {
        navigate('/admin/login');
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const toggleConfirmPasswordVisibility = () => {
        setShowConfirmPassword(!showConfirmPassword);
    };

    if (status === 'loading' && !searchParams.get('token')) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <>
            <SEOHead
                title="Admin Reset Password - Medhelm Supplies"
                description="Reset your admin password to regain access to the management panel."
                keywords="admin, reset password, password recovery, Medhelm supplies"
            />

            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 relative overflow-hidden">
                <div className="absolute top-20 left-10 w-32 h-32 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
                <div className="absolute bottom-20 right-10 w-40 h-40 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000"></div>

                <div className="w-full max-w-md relative z-10 animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
                    <div className="text-center mb-8">
                        <div className="flex items-center justify-center mb-4">
                            <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-xl border border-white/20 hover:shadow-2xl transition-all duration-300">
                                <img src={MedhelmLogo} alt="Medhelm Logo" className="h-10" />
                            </div>
                        </div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2">Reset Admin Password</h1>
                        <p className="text-gray-600 text-lg">Enter your new admin password</p>
                    </div>

                    <Card className="shadow-xl border-0">
                        <CardHeader className="text-center">
                            <CardTitle className="flex items-center justify-center gap-2">
                                {status === 'loading' && <Loader2 className="h-6 w-6 animate-spin" />}
                                {status === 'success' && <CheckCircle className="h-6 w-6 text-green-500" />}
                                {status === 'error' && <XCircle className="h-6 w-6 text-red-500" />}
                                {status === 'form' && (
                                    <>
                                        <Shield className="h-6 w-6 text-blue-600" />
                                        Enter New Password
                                    </>
                                )}
                            </CardTitle>
                            <CardDescription>
                                {status === 'loading' && 'Resetting your password...'}
                                {status === 'success' && 'Password reset completed successfully!'}
                                {status === 'error' && 'Password reset failed'}
                                {status === 'form' && 'Please enter your new admin password'}
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4">
                            {status === 'form' && (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="password">New Password</Label>
                                        <div className="relative">
                                            <Input
                                                id="password"
                                                name="password"
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Enter new password"
                                                value={formData.password}
                                                onChange={handleInputChange}
                                                required
                                                minLength={6}
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                onClick={togglePasswordVisibility}
                                            >
                                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                        <div className="relative">
                                            <Input
                                                id="confirmPassword"
                                                name="confirmPassword"
                                                type={showConfirmPassword ? "text" : "password"}
                                                placeholder="Confirm new password"
                                                value={formData.confirmPassword}
                                                onChange={handleInputChange}
                                                required
                                                minLength={6}
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                onClick={toggleConfirmPasswordVisibility}
                                            >
                                                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300"
                                    >
                                        Reset Admin Password
                                    </Button>
                                </form>
                            )}

                            {status === 'loading' && (
                                <div className="text-center">
                                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                                    <p className="text-muted-foreground">Resetting your admin password...</p>
                                </div>
                            )}

                            {(status === 'success' || status === 'error') && (
                                <div className="text-center space-y-4">
                                    <p className="text-muted-foreground">{message}</p>

                                    {status === 'success' && redirectCountdown > 0 && (
                                        <div className="text-sm text-muted-foreground">
                                            Redirecting to admin login in {redirectCountdown} seconds...
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <Button onClick={handleGoToLogin} className="w-full">
                                            {status === 'success' ? 'Go to Admin Login Now' : 'Back to Admin Login'}
                                        </Button>
                                        <button
                                            type="button"
                                            onClick={() => navigate('/admin/login')}
                                            className="text-sm text-blue-600 hover:text-blue-800 font-medium underline transition-colors duration-200 flex items-center gap-1 justify-center"
                                        >
                                            <ArrowLeft className="h-3 w-3" />
                                            Back to login
                                        </button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    <div className="mt-8 text-center text-sm text-gray-500">
                        <p>Medhelm Supplies © 2024</p>
                        <p>Secure Administrator Portal</p>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminResetPassword;
