import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { RocketIcon, StarIcon, UserIcon, ArrowRightIcon, CheckIcon } from './Icons';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, auth, db } from '../utils/firebase';
import { collection, addDoc, serverTimestamp, setDoc, doc } from 'firebase/firestore';

const Login: React.FC = () => {
    const { signInWithGoogle } = useAuth();
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        if (!agreedToTerms) {
            setError('Please agree to the Terms of Service.');
            setLoading(false);
            return;
        }

        try {
            if (isSignUp) {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                if (userCredential.user) {
                    await updateProfile(userCredential.user, {
                        displayName: name
                    });

                    // Create User Document in Firestore
                    await setDoc(doc(db, 'users', userCredential.user.uid), {
                        email: email,
                        displayName: name,
                        createdAt: serverTimestamp(),
                        lastActive: serverTimestamp(),
                        role: 'free',
                        taskCount: 0,
                        photoURL: null
                    });

                    // Email Automation: Welcome Email
                    import('../utils/emailService').then(({ sendWelcomeEmail }) => {
                        sendWelcomeEmail({
                            uid: userCredential.user.uid,
                            email: email,
                            displayName: name
                        } as any);
                    }).catch(err => console.error("Failed to load email service", err));
                }
            } else {
                await signInWithEmailAndPassword(auth, email, password);

                // Log Login Activity (No passwords stored)
                await addDoc(collection(db, 'login_logs'), {
                    email: email,
                    userId: auth.currentUser?.uid,
                    timestamp: serverTimestamp(),
                    method: 'email_password',
                    userAgent: navigator.userAgent
                });
            }
        } catch (err: any) {
            console.error("Authentication Error:", err);
            if (err.code === 'auth/email-already-in-use') {
                setError('This email is already registered. Please sign in.');
            } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
                setError('Invalid email or password.');
            } else if (err.code === 'auth/weak-password') {
                setError('Password should be at least 6 characters.');
            } else {
                setError('Authentication failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-gradient-to-br from-orange-50 via-white to-amber-50 font-sans selection:bg-orange-200 text-slate-900 overflow-hidden">

            {/* LEFT SIDE: Hero / Brand (Desktop Only) */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 relative overflow-hidden flex-col justify-between p-16 text-slate-900">

                {/* Animated Background Gradients & Shapes */}
                <div className="absolute inset-0 overflow-hidden z-0">
                    <div className="absolute top-[-10%] right-[-10%] w-[700px] h-[700px] bg-gradient-to-br from-orange-400/20 to-amber-400/20 rounded-full blur-[140px] animate-pulse-slow"></div>
                    <div className="absolute bottom-[-15%] left-[-15%] w-[600px] h-[600px] bg-gradient-to-tr from-orange-500/15 to-red-400/15 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
                    <div className="absolute top-[35%] left-[25%] w-[400px] h-[400px] bg-gradient-to-bl from-amber-300/10 to-orange-300/10 rounded-full blur-[100px] animate-pulse-slow" style={{ animationDelay: '4s' }}></div>

                    {/* Subtle Grid Pattern */}
                    <div className="absolute inset-0 opacity-[0.03]" style={{
                        backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(251 146 60) 1px, transparent 0)',
                        backgroundSize: '40px 40px'
                    }}></div>
                </div>

                {/* Floating UI Elements (Decorative) */}
                <div className="relative z-10 flex-1 flex flex-col justify-center items-center animate-enter-up">
                    <div className="relative w-full max-w-md">
                        {/* Main Glass Card with Enhanced Effects */}
                        <div className="relative bg-white/80 backdrop-blur-2xl border border-orange-200/60 p-7 rounded-3xl shadow-2xl shadow-orange-900/10 transform hover:scale-[1.02] transition-all duration-500 hover:shadow-orange-900/20">
                            {/* Subtle Shine Effect */}
                            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/60 via-transparent to-transparent pointer-events-none"></div>

                            {/* Card Header */}
                            <div className="relative flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-300/50 transform hover:scale-110 transition-transform">
                                        <CheckIcon size={20} className="text-white" />
                                    </div>
                                    <div className="space-y-2">
                                        <div className="h-2.5 w-28 bg-gradient-to-r from-slate-200 to-slate-100 rounded-full"></div>
                                        <div className="h-2 w-20 bg-gradient-to-r from-slate-100 to-slate-50 rounded-full"></div>
                                    </div>
                                </div>
                                <div className="px-3.5 py-1.5 bg-gradient-to-r from-orange-100 to-amber-100 rounded-full border border-orange-200/80 text-[10px] font-black text-orange-700 uppercase tracking-wider shadow-sm">
                                    Active
                                </div>
                            </div>

                            {/* Card Content - Tasks with Stagger Animation */}
                            <div className="relative space-y-3.5">
                                {[1, 2, 3].map((_, i) => (
                                    <div
                                        key={i}
                                        className={`flex items-center gap-4 p-3.5 rounded-xl border transition-all duration-300 hover:scale-[1.02] ${i === 0
                                            ? 'bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200/80 shadow-sm'
                                            : 'bg-white/80 border-slate-200/60 hover:border-orange-200/40'
                                            }`}
                                        style={{ animationDelay: `${i * 100}ms` }}
                                    >
                                        <div className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all ${i === 0
                                            ? 'bg-gradient-to-br from-orange-500 to-orange-600 border-orange-500 shadow-sm shadow-orange-300/50'
                                            : 'border-slate-300 hover:border-orange-400'
                                            }`}>
                                            {i === 0 && <CheckIcon size={12} className="text-white" />}
                                        </div>
                                        <div className="flex-1 space-y-2">
                                            <div className={`h-2 rounded-full ${i === 0
                                                ? 'w-36 bg-gradient-to-r from-orange-200 to-amber-200'
                                                : 'w-28 bg-gradient-to-r from-slate-100 to-slate-50'
                                                }`}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Floating Badge with Enhanced Animation */}
                            <div className="absolute -right-7 -top-7 p-4 bg-white rounded-2xl shadow-2xl shadow-orange-900/20 animate-float border border-orange-100">
                                <StarIcon size={26} className="text-orange-500 fill-orange-500 drop-shadow-sm" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Hero Text with Improved Typography */}
                <div className="relative z-10 mt-12 animate-enter-up" style={{ animationDelay: '200ms' }}>
                    <div className="flex items-center gap-3 mb-7 group">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-600 to-orange-700 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-300/50 group-hover:scale-110 transition-transform">
                            <RocketIcon size={22} />
                        </div>
                        <span className="text-3xl font-black tracking-tight text-slate-900">SimpleTasks</span>
                    </div>

                    <h1 className="text-6xl font-black tracking-tight leading-[1.05] mb-7 text-slate-900">
                        Focus.<br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 drop-shadow-sm">Accomplish.</span><br />
                        Repeat.
                    </h1>
                    <p className="text-slate-600 text-lg max-w-md leading-relaxed font-medium">
                        The productivity platform designed to turn your chaos into a masterpiece.
                    </p>

                    <div className="mt-10 flex items-center gap-4 opacity-40">
                        <div className="h-px w-14 bg-slate-400"></div>
                        <span className="text-xs font-mono uppercase tracking-widest text-slate-500">SimpleTasks v3.0</span>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE: Form with Enhanced Styling */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white text-slate-900 relative">
                {/* Subtle Background Pattern */}
                <div className="absolute inset-0 opacity-[0.02]" style={{
                    backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(251 146 60) 1px, transparent 0)',
                    backgroundSize: '24px 24px'
                }}></div>

                <div className="w-full max-w-[440px] space-y-8 relative z-10 animate-enter-up" style={{ animationDelay: '100ms' }}>

                    {/* Header */}
                    <div className="text-center lg:text-left">
                        {/* Mobile Logo */}
                        <div className="lg:hidden flex flex-col items-center mb-10">
                            <div className="w-18 h-18 bg-gradient-to-br from-orange-600 to-orange-700 rounded-2xl flex items-center justify-center shadow-2xl shadow-orange-300/50 mb-5 transform hover:scale-105 transition-transform">
                                <RocketIcon size={36} className="text-white" />
                            </div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight">SimpleTasks</h2>
                        </div>

                        {/* Desktop Logo & Brand */}
                        <div className="hidden lg:flex items-center gap-3 mb-8">
                            <div className="w-12 h-12 bg-gradient-to-br from-orange-600 to-orange-700 rounded-xl flex items-center justify-center shadow-lg shadow-orange-300/50 transform hover:scale-105 transition-transform">
                                <RocketIcon size={24} className="text-white" />
                            </div>
                            <h2 className="text-2xl font-black text-slate-900 tracking-tight">SimpleTasks</h2>
                        </div>

                        <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-3 leading-tight">
                            {isSignUp ? 'Create Account' : 'Welcome Back'}
                        </h2>
                        <p className="text-slate-600 text-base font-medium">
                            {isSignUp ? 'Start your journey to better productivity.' : 'Please enter your details to sign in.'}
                        </p>
                    </div>

                    {/* Google Auth Button with Enhanced Styling */}
                    <button
                        onClick={signInWithGoogle}
                        className="w-full h-13 flex items-center justify-center gap-3 bg-white border-2 border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 hover:border-orange-300 hover:shadow-md transition-all shadow-sm active:scale-[0.98]"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.26.81-.58z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        <span>Continue with Google</span>
                    </button>

                    <div className="relative flex py-3 items-center">
                        <div className="flex-grow border-t-2 border-slate-100"></div>
                        <span className="flex-shrink-0 mx-5 text-xs font-black text-slate-400 uppercase tracking-widest">Or with email</span>
                        <div className="flex-grow border-t-2 border-slate-100"></div>
                    </div>

                    {/* Email Form with Enhanced Inputs */}
                    <form onSubmit={handleEmailAuth} className="space-y-5">
                        {error && (
                            <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm font-semibold border-2 border-red-100 flex items-center gap-3 shadow-sm">
                                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                {error}
                            </div>
                        )}

                        <div className="space-y-4">
                            {isSignUp && (
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-slate-600 uppercase tracking-wider ml-1">Full Name</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-orange-600 transition-colors">
                                            <UserIcon size={18} />
                                        </div>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="block w-full pl-11 pr-4 py-3.5 border-2 border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100 bg-slate-50/50 transition-all font-semibold hover:border-slate-300"
                                            placeholder="John Doe"
                                            required={isSignUp}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-600 uppercase tracking-wider ml-1">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full px-4 py-3.5 border-2 border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100 bg-slate-50/50 transition-all font-semibold hover:border-slate-300"
                                    placeholder="name@company.com"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black text-slate-600 uppercase tracking-wider ml-1">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="block w-full px-4 py-3.5 border-2 border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-100 bg-slate-50/50 transition-all font-semibold tracking-widest hover:border-slate-300"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        {/* Terms Checkbox with Better Styling */}
                        <div className="flex items-start pt-1">
                            <div className="flex items-center h-5">
                                <input
                                    id="terms"
                                    type="checkbox"
                                    checked={agreedToTerms}
                                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                                    className="w-4.5 h-4.5 rounded-md border-2 border-slate-300 text-orange-600 focus:ring-orange-500 focus:ring-2 cursor-pointer accent-orange-600 transition-all"
                                />
                            </div>
                            <div className="ml-3 text-sm">
                                <label htmlFor="terms" className="font-semibold text-slate-600 select-none cursor-pointer">
                                    I agree to the <span className="text-orange-600 font-bold hover:underline transition-all">Terms of Service</span>
                                </label>
                            </div>
                        </div>

                        {/* Submit Button with Gradient */}
                        <button
                            type="submit"
                            disabled={!agreedToTerms || loading}
                            className={`w-full h-13 flex items-center justify-center gap-2 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-xl font-bold shadow-xl shadow-slate-900/25 hover:shadow-2xl hover:shadow-slate-900/30 transition-all active:scale-[0.98] hover:-translate-y-0.5
                                ${(!agreedToTerms || loading) ? 'opacity-50 cursor-not-allowed hover:translate-y-0' : ''}
                            `}
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    {isSignUp ? 'Create Account' : 'Sign In'}
                                    <ArrowRightIcon size={18} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Toggle Mode with Better Styling */}
                    <div className="text-center pt-2">
                        <p className="text-sm font-semibold text-slate-600">
                            {isSignUp ? "Already have an account?" : "New to SimpleTasks?"}
                            <button
                                onClick={() => setIsSignUp(!isSignUp)}
                                className="ml-2 text-orange-600 font-black hover:text-orange-700 hover:underline focus:outline-none transition-all"
                            >
                                {isSignUp ? "Sign In" : "Create Account"}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
