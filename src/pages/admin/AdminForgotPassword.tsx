import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, ArrowLeft, Shield } from 'lucide-react';
import { toast } from 'sonner';
import SEOHead from '@/components/SEOHead';
import MedhelmLogo from '@/assets/medhelm-logo.svg';

const AdminForgotPassword = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email) {
            toast.error('Please enter your email address');
            return;
        }

        setIsLoading(true);

        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://supplies-backend.onrender.com/api/v1';
            const response = await fetch(`${apiUrl}/admin/auth/forgot-password`, {
                method: 'POST',
                body: JSON.stringify({ email }),
                headers: { 'Content-Type': 'application/json' },
            });

            if (!response.ok) {
                throw new Error('Failed to send reset link');
            }

            toast.success('Reset Link Sent!', {
                description: 'A password reset link has been sent to your admin email address. Please check your inbox.',
            });


            setEmail('');
        } catch (error) {
            toast.error('Failed to send reset link', {
                description: 'Please check your email and try again.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <SEOHead
                title="Admin Forgot Password - Medhelm Supplies"
                description="Reset your admin password for Medhelm Supplies management panel"
                keywords="admin, forgot password, reset password, Medhelm supplies"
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
                        <p className="text-gray-600 text-lg">Enter your email to receive reset instructions</p>
                    </div>

                    <Card className="shadow-xl border-0">
                        <CardHeader className="flex flex-col items-center space-y-4 text-center p-6 pt-8">
                            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center shadow-lg">
                                <Mail className="h-8 w-8 text-white" />
                            </div>
                            <CardTitle className="text-2xl flex items-center gap-2">
                                <Shield className="h-6 w-6 text-blue-600" />
                                Admin Password Reset
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="p-6 space-y-4">
                            <form onSubmit={handleSubmit}>
                                <div className="space-y-2">
                                    <Label htmlFor="admin-email" className="text-base font-medium">Admin Email Address</Label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4 pointer-events-none" />
                                        <Input
                                            id="admin-email"
                                            type="email"
                                            placeholder="Enter your admin email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                            className="pl-10"
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <Button
                                        type="submit"
                                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <>
                                                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                Sending reset link...
                                            </>
                                        ) : (
                                            <>
                                                <Mail className="mr-2 h-4 w-4" />
                                                Send reset email
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>

                        <CardFooter className="justify-center p-6 pt-0 space-y-4">
                            <div className="text-center space-y-2">
                                <button
                                    type="button"
                                    onClick={() => navigate('/admin/login')}
                                    className="text-sm text-blue-600 hover:text-blue-800 font-medium underline transition-colors duration-200 flex items-center gap-1"
                                >
                                    <ArrowLeft className="h-3 w-3" />
                                    Back to login
                                </button>
                                <p className="text-sm text-muted-foreground">
                                    Remember your password? {' '}
                                    <Link to="/admin/login" className="text-blue-600 hover:underline font-medium">
                                        Sign in here
                                    </Link>
                                </p>
                            </div>
                        </CardFooter>
                    </Card>
                    <div className="mt-8 text-center text-sm text-gray-500">
                        <p>Medhelm Supplies © 2024</p>
                        <p>Secure Administrator Portal</p>
                    </div>
                </div>
            </div >
        </>
    );
};

export default AdminForgotPassword;
