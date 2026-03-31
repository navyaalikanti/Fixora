import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    ArrowRight,
    BadgeCheck,
    BellRing,
    LayoutDashboard,
    Map,
    Menu,
    MessageSquareWarning,
    ShieldCheck,
    UserCog,
    Vote,
    Wrench,
    X,
    Sun,
    Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Features', href: '#features' },
    { label: 'How it Works', href: '#process' },
    { label: 'Contact', href: '#contact' },
];

const features = [
    { icon: MessageSquareWarning, title: 'Issue Reporting', description: 'Submit civic issues with photos and precise location data.' },
    { icon: Vote, title: 'Community Voting', description: 'Upvote reports to help officials prioritize urgent repairs.' },
    { icon: Map, title: 'Live Tracking', description: 'Monitor the status of all active reports on a real-time city map.' },
    { icon: UserCog, title: 'Task Assignment', description: 'Officials assign validated tasks directly to field teams.' },
    { icon: BellRing, title: 'Real-time Updates', description: 'Get notifications when the status of your reported issue changes.' },
    { icon: LayoutDashboard, title: 'Role Dashboards', description: 'Dedicated workspaces for citizens, officials, and workers.' },
];

const steps = [
    { number: '1', title: 'Report', description: 'Citizens submit a detailed issue report.' },
    { number: '2', title: 'Review', description: 'Officials validate and prioritize the task.' },
    { number: '3', title: 'Resolve', description: 'Maintenance teams complete the required fix.' },
    { number: '4', title: 'Verify', description: 'The issue is closed with verifiable proof.' },
];

const roleOptions = ['Citizen', 'Official', 'Worker'];

const AuthModal = ({ mode, onClose, onSwitch, isDark }) => {
    const navigate = useNavigate();
    const { login, register } = useAuth();
    const [loginForm, setLoginForm] = useState({ email: '', password: '' });
    const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '', role: 'Citizen', department: 'other' });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => { setError(''); }, [mode]);

    const copy = useMemo(() => {
        if (mode === 'login') {
            return {
                title: 'Welcome back',
                description: 'Sign in to access your Fixora dashboard.',
                primaryLabel: 'Sign in',
                alternateText: "Don't have an account?",
                alternateAction: 'Create account',
                alternateMode: 'register',
            };
        }
        return {
            title: 'Create account',
            description: 'Join Fixora to start improving your community.',
            primaryLabel: 'Create account',
            alternateText: 'Already have an account?',
            alternateAction: 'Sign in',
            alternateMode: 'login',
        };
    }, [mode]);

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const data = await login(loginForm.email, loginForm.password);
            navigate(`/${data.user.role.toLowerCase()}/dashboard`);
        } catch (err) { setError(err.response?.data?.message || 'Login failed'); }
        finally { setSubmitting(false); }
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const data = await register(registerForm);
            navigate(`/${data.user.role.toLowerCase()}/dashboard`);
        } catch (err) { setError(err.response?.data?.message || 'Registration failed'); }
        finally { setSubmitting(false); }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-md bg-black/40">
            <div className={`relative w-full max-w-md rounded-[20px] p-8 shadow-[0_20px_60px_rgba(0,0,0,0.15)] transition-all duration-300 ${isDark ? 'bg-[#111] border border-white/10 text-white' : 'bg-white border border-black/5 text-black'}`}>
                <button type="button" onClick={onClose} className={`absolute right-4 top-4 p-2 rounded-full transition-all duration-200 ${isDark ? 'text-white/40 hover:bg-white/10 hover:text-white' : 'text-black/40 hover:bg-black/5 hover:text-black'}`}>
                    <X className="h-5 w-5" />
                </button>

                <div className="mb-8">
                    <h2 className="text-2xl font-semibold font-heading tracking-tight">{copy.title}</h2>
                    <p className={`mt-2 text-sm font-body font-normal ${isDark ? 'text-white/50' : 'text-black/50'}`}>{copy.description}</p>
                </div>

                {error && <div className={`mb-6 rounded-xl p-3 text-sm font-medium ${isDark ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-red-50 text-red-600 border border-red-100'}`}>{error}</div>}

                {mode === 'login' ? (
                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                        <div className="space-y-1">
                            <label className={`text-xs font-semibold ${isDark ? 'text-white/60' : 'text-black/60'}`}>Email</label>
                            <input type="email" value={loginForm.email} onChange={(e) => setLoginForm({...loginForm, email: e.target.value})} className={`w-full rounded-xl border px-4 py-3 text-sm font-medium outline-none transition-all duration-200 ${isDark ? 'bg-white/5 border-white/10 text-white focus:border-white/30 focus:bg-white/10' : 'bg-gray-50 border-black/5 text-black focus:border-black/20 focus:bg-white focus:shadow-sm'}`} placeholder="you@example.com" required />
                        </div>
                        <div className="space-y-1">
                            <label className={`text-xs font-semibold ${isDark ? 'text-white/60' : 'text-black/60'}`}>Password</label>
                            <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({...loginForm, password: e.target.value})} className={`w-full rounded-xl border px-4 py-3 text-sm font-medium outline-none transition-all duration-200 ${isDark ? 'bg-white/5 border-white/10 text-white focus:border-white/30 focus:bg-white/10' : 'bg-gray-50 border-black/5 text-black focus:border-black/20 focus:bg-white focus:shadow-sm'}`} placeholder="••••••••" required />
                        </div>
                        <button type="submit" disabled={submitting} className={`w-full mt-2 rounded-full py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 ${isDark ? 'bg-white text-black hover:bg-gray-100 shadow-[0_4px_12px_rgba(255,255,255,0.1)]' : 'bg-black text-white hover:bg-gray-800 shadow-[0_4px_12px_rgba(0,0,0,0.15)]'}`}>
                            {submitting ? 'Signing in...' : copy.primaryLabel}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleRegisterSubmit} className="space-y-4">
                        <div className="space-y-1">
                            <label className={`text-xs font-semibold ${isDark ? 'text-white/60' : 'text-black/60'}`}>Full Name</label>
                            <input type="text" value={registerForm.name} onChange={(e) => setRegisterForm({...registerForm, name: e.target.value})} className={`w-full rounded-xl border px-4 py-3 text-sm font-medium outline-none transition-all duration-200 ${isDark ? 'bg-white/5 border-white/10 text-white focus:border-white/30 focus:bg-white/10' : 'bg-gray-50 border-black/5 text-black focus:border-black/20 focus:bg-white focus:shadow-sm'}`} placeholder="Jane Doe" required />
                        </div>
                        <div className="space-y-1">
                            <label className={`text-xs font-semibold ${isDark ? 'text-white/60' : 'text-black/60'}`}>Email</label>
                            <input type="email" value={registerForm.email} onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})} className={`w-full rounded-xl border px-4 py-3 text-sm font-medium outline-none transition-all duration-200 ${isDark ? 'bg-white/5 border-white/10 text-white focus:border-white/30 focus:bg-white/10' : 'bg-gray-50 border-black/5 text-black focus:border-black/20 focus:bg-white focus:shadow-sm'}`} placeholder="you@example.com" required />
                        </div>
                        <div className="space-y-1">
                            <label className={`text-xs font-semibold ${isDark ? 'text-white/60' : 'text-black/60'}`}>Password</label>
                            <input type="password" value={registerForm.password} onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})} className={`w-full rounded-xl border px-4 py-3 text-sm font-medium outline-none transition-all duration-200 ${isDark ? 'bg-white/5 border-white/10 text-white focus:border-white/30 focus:bg-white/10' : 'bg-gray-50 border-black/5 text-black focus:border-black/20 focus:bg-white focus:shadow-sm'}`} placeholder="••••••••" required />
                        </div>
                        <div className="space-y-1">
                            <label className={`text-xs font-semibold ${isDark ? 'text-white/60' : 'text-black/60'}`}>Role</label>
                            <div className="grid grid-cols-3 gap-2">
                                {roleOptions.map((role) => (
                                    <button key={role} type="button" onClick={() => setRegisterForm((p) => ({ ...p, role }))} className={`rounded-xl border py-2.5 text-[13px] font-medium transition-all duration-200 ${registerForm.role === role ? (isDark ? 'bg-white text-black border-white shadow-sm' : 'bg-black text-white border-black shadow-sm') : (isDark ? 'border-white/10 bg-white/5 text-white/50 hover:border-white/20 hover:text-white' : 'border-black/5 bg-gray-50 text-black/50 hover:border-black/10 hover:text-black')}`}>{role}</button>
                                ))}
                            </div>
                        </div>
                        {registerForm.role !== 'Citizen' && (
                            <div className="space-y-1">
                                <label className={`text-xs font-semibold ${isDark ? 'text-white/60' : 'text-black/60'}`}>Department</label>
                                <select value={registerForm.department} onChange={(e) => setRegisterForm({...registerForm, department: e.target.value})} className={`w-full appearance-none rounded-xl border px-4 py-3 text-sm font-medium outline-none transition-all duration-200 ${isDark ? 'bg-white/5 border-white/10 text-white focus:border-white/30 focus:bg-white/10' : 'bg-gray-50 border-black/5 text-black focus:border-black/20 focus:bg-white focus:shadow-sm'}`}>
                                    <option value="drainage">Drainage</option>
                                    <option value="roads">Roads</option>
                                    <option value="electricity">Electricity</option>
                                    <option value="waste">Waste</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        )}
                        <button type="submit" disabled={submitting} className={`w-full mt-2 rounded-full py-3.5 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 ${isDark ? 'bg-white text-black hover:bg-gray-100 shadow-[0_4px_12px_rgba(255,255,255,0.1)]' : 'bg-black text-white hover:bg-gray-800 shadow-[0_4px_12px_rgba(0,0,0,0.15)]'}`}>
                            {submitting ? 'Creating account...' : copy.primaryLabel}
                        </button>
                    </form>
                )}
                <div className="mt-8 text-center text-sm font-medium">
                    <span className={isDark ? 'text-white/40' : 'text-black/40'}>{copy.alternateText}</span>
                    <button type="button" onClick={() => onSwitch(copy.alternateMode)} className={`ml-1.5 font-semibold transition-all duration-200 ${isDark ? 'text-white hover:text-white/80' : 'text-black hover:text-black/70'}`}>{copy.alternateAction}</button>
                </div>
            </div>
        </div>
    );
};

const LandingPage = ({ initialModal = null }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [activeModal, setActiveModal] = useState(initialModal);
    const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');

    useEffect(() => {
        if (isDark) { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark'); }
        else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme', 'light'); }
    }, [isDark]);

    useEffect(() => {
        if (location.pathname === '/login') setActiveModal('login');
        else if (location.pathname === '/register') setActiveModal('register');
        else setActiveModal(initialModal);
    }, [initialModal, location.pathname]);

    useEffect(() => { 
        document.body.style.overflow = activeModal ? 'hidden' : ''; 
        return () => { document.body.style.overflow = ''; };
    }, [activeModal]);

    const openModal = (mode) => { setActiveModal(mode); navigate(mode === 'login' ? '/login' : '/register'); };
    const closeModal = () => { setActiveModal(null); navigate('/'); };

    return (
        <div id="home" className={`min-h-screen font-body transition-colors duration-500 selection:bg-black/10 selection:text-black dark:selection:bg-white/20 dark:selection:text-white ${isDark ? 'bg-[#0a0a0a] text-white' : 'bg-[#fcfcfc] text-black'} relative`}>
            {/* Subtle background gradient for depth */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent to-black/[0.02] dark:to-white/[0.02] z-0" />

            <header className={`fixed top-0 z-[60] w-full border-b transition-all duration-300 ${isDark ? 'border-white/10 bg-[#0a0a0a]/70 backdrop-blur-md' : 'border-black/[0.08] bg-white/70 backdrop-blur-md'}`}>
                <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-10">
                        <Link to="/" className="flex items-center gap-2.5 text-xl font-semibold tracking-tight font-heading">
                            <div className={`flex h-8 w-8 items-center justify-center rounded-xl shadow-sm ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}>
                                <BadgeCheck className="h-5 w-5" />
                            </div>
                            Fixora
                        </Link>
                        <nav className="hidden items-center gap-6 md:flex">
                            {navLinks.map((l) => (
                                <a key={l.label} href={l.href} className={`text-[15px] font-medium transition-colors duration-200 ${isDark ? 'text-white/70 hover:text-white' : 'text-black/70 hover:text-black'}`}>{l.label}</a>
                            ))}
                        </nav>
                    </div>

                    <div className="flex items-center gap-3">
                        <button onClick={() => setIsDark(!isDark)} className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 ${isDark ? 'text-white/60 hover:bg-white/10 hover:text-white' : 'text-black/60 hover:bg-black/5 hover:text-black'}`}>
                            {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
                        </button>
                        <button onClick={() => openModal('login')} className={`hidden sm:inline-flex items-center justify-center rounded-full px-5 py-2 text-[13px] font-semibold transition-all duration-200 shadow-sm hover:shadow hover:-translate-y-0.5 ${isDark ? 'bg-white text-black hover:bg-gray-100' : 'bg-black text-white hover:bg-gray-800'}`}>Sign in</button>
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="inline-flex p-1.5 md:hidden"><Menu className="h-5 w-5" /></button>
                    </div>
                </div>
            </header>

            <main className="relative z-10 w-full overflow-hidden">
                {/* Hero Section */}
                <section className="relative flex min-h-screen items-center px-6 pt-24 pb-12">
                    {/* Background glow for depth */}
                    <div className={`absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full blur-[120px] opacity-50 pointer-events-none ${isDark ? 'bg-white/5' : 'bg-black/5'}`} />
                    
                    <div className="mx-auto grid max-w-[1200px] w-full gap-12 lg:gap-16 lg:grid-cols-2 items-center">
                        <div className="flex flex-col justify-center pt-8">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border mb-6 w-max shadow-sm backdrop-blur-md transition-all duration-300 hover:shadow-md ${isDark ? 'border-white/10 bg-white/5' : 'border-black/5 bg-white/50'}">
                                <span className={`flex h-2 w-2 rounded-full ${isDark ? 'bg-white' : 'bg-black animate-pulse'}`}></span>
                                <span className={`text-[11px] font-medium uppercase tracking-wider ${isDark ? 'text-white/70' : 'text-black/70'}`}>Civic Management Platform</span>
                            </div>
                            
                            <h1 className={`text-5xl sm:text-6xl lg:text-[4.5rem] font-semibold leading-[1.1] tracking-tight font-heading transition-colors duration-300 ${isDark ? 'text-white' : 'text-[#0a0a0a]'}`}>
                                Smart cities start with <br className="hidden lg:block" />
                                <span className={isDark ? 'text-transparent bg-clip-text bg-gradient-to-r from-white/90 to-white/40' : 'text-transparent bg-clip-text bg-gradient-to-r from-black/90 to-black/40'}>smart fixes.</span>
                            </h1>
                            <p className={`mt-6 max-w-lg text-[17px] leading-relaxed font-normal font-body ${isDark ? 'text-white/60' : 'text-black/60'}`}>
                                Report, track, and resolve civic issues with professional efficiency. Fixora provides a transparent workflow for citizens and authorities, beautifully designed for modern communities.
                            </p>
                            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                                <button onClick={() => openModal('register')} className={`group relative flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.12)] active:scale-[0.98] ${isDark ? 'bg-white text-black hover:bg-gray-100 hover:shadow-[0_8px_20px_rgba(255,255,255,0.15)]' : 'bg-black text-white hover:bg-gray-900 border border-black'}`}>
                                    Get Started
                                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                                </button>
                                <button onClick={() => openModal('login')} className={`flex items-center justify-center gap-2 rounded-full border px-7 py-3.5 text-[15px] font-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm active:scale-[0.98] ${isDark ? 'border-white/20 bg-transparent text-white hover:bg-white/5 hover:border-white/30' : 'border-black/10 bg-white text-black hover:bg-gray-50 hover:border-black/20'}`}>
                                    Sign in
                                </button>
                            </div>
                        </div>

                        <div className="relative w-full max-w-[600px] lg:max-w-none mx-auto lg:ml-auto">
                            <div className={`relative aspect-[16/10] w-full rounded-[24px] overflow-hidden border shadow-[0_20px_60px_rgba(0,0,0,0.1)] transition-all duration-500 hover:shadow-[0_24px_70px_rgba(0,0,0,0.15)] hover:-translate-y-1 ${isDark ? 'border-white/10 dark:shadow-[0_20px_60px_rgba(255,255,255,0.05)] dark:hover:shadow-[0_24px_70px_rgba(255,255,255,0.08)]' : 'border-black/[0.08]'}`}>
                                <img 
                                    src={isDark ? "/darktheme.png" : "/brighttheme.png"} 
                                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]" 
                                    alt="Fixora Dashboard Preview"
                                />
                                <div className="absolute inset-0 bg-gradient-to-tr from-black/5 via-transparent to-white/5 pointer-events-none mix-blend-overlay" />
                            </div>
                            {/* Modern decorative blurs/shadows specifically for premium feel */}
                            <div className="absolute -z-10 -bottom-8 -right-8 h-40 w-40 bg-current opacity-[0.03] rounded-full blur-3xl" />
                            <div className="absolute -z-10 -top-8 -left-8 h-40 w-40 bg-current opacity-[0.03] rounded-full blur-3xl" />
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section id="features" className={`py-32 px-6 border-t transition-colors duration-300 ${isDark ? 'border-white/10 bg-[#121212]' : 'border-black/[0.05] bg-[#f5f5f7]'}`}>
                    <div className="mx-auto max-w-[1200px]">
                        <div className="mb-20">
                            <h2 className="text-3xl md:text-[2.5rem] font-semibold tracking-tight font-heading">Complete visibility,<br />perfectly organized.</h2>
                            <p className={`mt-5 max-w-xl text-[17px] leading-relaxed font-normal font-body ${isDark ? 'text-white/50' : 'text-black/50'}`}>Everything you need to manage city-wide improvements in one clean interface. Designed for speed, clarity, and action.</p>
                        </div>
                        
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {features.map((f, i) => (
                                <article key={i} className={`group relative p-8 rounded-[20px] border transition-all duration-300 ease-out hover:-translate-y-1 ${isDark ? 'bg-white/[0.02] border-white/5 hover:border-white/15 hover:bg-white/[0.04] shadow-[0_4px_24px_rgba(0,0,0,0.2)]' : 'bg-white border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md'}`}>
                                    <div className={`mb-6 flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-300 ${isDark ? 'bg-white/10 text-white group-hover:bg-white group-hover:text-black' : 'bg-black/[0.04] text-black group-hover:bg-black group-hover:text-white'}`}>
                                        <f.icon className="h-5 w-5" />
                                    </div>
                                    <h3 className="text-lg font-semibold tracking-tight mb-2 font-heading">{f.title}</h3>
                                    <p className={`text-[14px] leading-relaxed font-normal transition-colors duration-300 ${isDark ? 'text-white/50 group-hover:text-white/70' : 'text-black/50 group-hover:text-black/70'}`}>{f.description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Process Section */}
                <section id="process" className="py-32 px-6 border-t border-current/[0.05] relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-current/[0.01] pointer-events-none" />
                    <div className="mx-auto max-w-[1200px] relative z-10">
                        <div className="mb-20 flex flex-col items-center text-center">
                            <h2 className="text-3xl md:text-[2.5rem] font-semibold tracking-tight font-heading">A clear path to resolution.</h2>
                            <p className={`mt-5 max-w-xl text-[17px] leading-relaxed font-normal ${isDark ? 'text-white/50' : 'text-black/50'}`}>Connecting citizens and officials through a streamlined, transparent workflow.</p>
                        </div>
                        
                        <div className="relative grid gap-12 md:gap-8 md:grid-cols-4 px-4 overflow-visible">
                            {/* Connecting Line (Desktop) */}
                            <div className={`hidden md:block absolute top-12 left-[12.5%] right-[12.5%] h-[1px] ${isDark ? 'bg-gradient-to-r from-transparent via-white/20 to-transparent' : 'bg-gradient-to-r from-transparent via-black/10 to-transparent'} z-0`} />
                            
                            {steps.map((s, i) => {
                                const Icon = [MessageSquareWarning, ShieldCheck, Wrench, BadgeCheck][i];
                                return (
                                    <div key={i} className="flex flex-col items-center group">
                                        <div className={`relative z-10 flex h-24 w-24 items-center justify-center rounded-full border transition-all duration-500 ease-out group-hover:-translate-y-2 group-hover:shadow-[0_12px_30px_rgba(0,0,0,0.1)] ${isDark ? 'bg-[#111] border-white/10 group-hover:border-white/30' : 'bg-white border-black/10 group-hover:border-black/30'}`}>
                                            <Icon className={`h-8 w-8 transition-colors duration-300 ${isDark ? 'text-white/40 group-hover:text-white' : 'text-black/40 group-hover:text-black'}`} />
                                            <div className={`absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold shadow-sm transition-transform duration-300 group-hover:scale-110 ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}>{s.number}</div>
                                        </div>
                                        
                                        <div className="mt-8 text-center max-w-[220px]">
                                            <h4 className="text-lg font-semibold tracking-tight mb-2 font-heading">{s.title}</h4>
                                            <p className={`text-[14px] leading-relaxed font-normal font-body ${isDark ? 'text-white/50' : 'text-black/50'}`}>{s.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section id="contact" className={`py-32 px-6 border-t border-current/[0.05] transition-colors duration-300 ${isDark ? 'bg-[#121212]' : 'bg-[#f5f5f7]'}`}>
                    <div className={`mx-auto max-w-[1000px] rounded-[32px] p-16 md:p-24 text-center transition-all duration-500 relative overflow-hidden border shadow-lg ${isDark ? 'bg-gradient-to-b from-white/5 to-white/[0.02] border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.5)]' : 'bg-gradient-to-b from-black/[0.02] to-transparent border-black/5 shadow-[0_20px_60px_rgba(0,0,0,0.05)]'}`}>
                        <div className="relative z-10">
                            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight mb-6 font-heading">Ready to strengthen your city?</h2>
                            <p className={`mx-auto max-w-md text-[17px] leading-relaxed font-normal font-body mb-10 ${isDark ? 'text-white/50' : 'text-black/50'}`}>
                                Join Fixora today and become part of a more responsive and efficient civic resolution network.
                            </p>
                            <button onClick={() => openModal('register')} className={`group rounded-full px-8 py-4 text-[15px] font-medium transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-md hover:shadow-lg ${isDark ? 'bg-white text-black hover:bg-gray-100' : 'bg-black text-white hover:bg-gray-800'}`}>
                                Get started for free
                            </button>
                        </div>
                        {/* Soft glow behind CTA */}
                        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[400px] rounded-full blur-[100px] pointer-events-none opacity-20 ${isDark ? 'bg-white' : 'bg-black'}`} />
                    </div>
                </section>
            </main>

            <footer className={`py-16 px-6 border-t transition-colors duration-300 ${isDark ? 'bg-[#0a0a0a] border-white/10' : 'bg-[#fcfcfc] border-black/[0.08]'}`}>
                <div className="mx-auto flex max-w-[1200px] flex-col gap-12 md:flex-row md:items-start md:justify-between">
                    <div className="max-w-xs">
                        <div className="flex items-center gap-2 mb-4">
                            <div className={`flex h-6 w-6 items-center justify-center rounded-md ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}>
                                <BadgeCheck className="h-3.5 w-3.5" />
                            </div>
                            <p className="text-lg font-semibold tracking-tight font-heading">Fixora</p>
                        </div>
                        <p className={`text-[13px] font-normal leading-relaxed ${isDark ? 'text-white/40' : 'text-black/40'}`}>
                            Empowering communities with professional civic management tools for a smarter urban future.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-16 md:gap-24">
                        <div className="flex flex-col gap-4">
                            <p className={`text-[11px] font-semibold uppercase tracking-wider ${isDark ? 'text-white/30' : 'text-black/40'}`}>Navigation</p>
                            {navLinks.map((l) => (
                                <a key={l.label} href={l.href} className={`text-[14px] font-medium transition-colors duration-200 ${isDark ? 'text-white/60 hover:text-white' : 'text-black/60 hover:text-black'}`}>{l.label}</a>
                            ))}
                        </div>
                        <div className="flex flex-col gap-4">
                            <p className={`text-[11px] font-semibold uppercase tracking-wider ${isDark ? 'text-white/30' : 'text-black/40'}`}>Legal</p>
                            <a href="#" className={`text-[14px] font-medium transition-colors duration-200 ${isDark ? 'text-white/60 hover:text-white' : 'text-black/60 hover:text-black'}`}>Privacy Policy</a>
                            <a href="#" className={`text-[14px] font-medium transition-colors duration-200 ${isDark ? 'text-white/60 hover:text-white' : 'text-black/60 hover:text-black'}`}>Terms of Service</a>
                        </div>
                    </div>
                </div>
                <div className="mx-auto max-w-[1200px] mt-16 pt-8 border-t border-current/[0.05] flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className={`text-[13px] font-medium ${isDark ? 'text-white/30' : 'text-black/40'}`}>© 2026 Fixora Inc. All rights reserved.</p>
                </div>
            </footer>

            {activeModal && <AuthModal mode={activeModal} onClose={closeModal} onSwitch={(mode) => openModal(mode)} isDark={isDark} />}
        </div>
    );
};

export default LandingPage;
