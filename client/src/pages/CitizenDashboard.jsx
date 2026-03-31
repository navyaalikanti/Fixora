import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import MapComponent from '../components/MapComponent';
import { uploadImage } from '../utils/uploadImage';
import ThemeToggle from '../components/ThemeToggle';
import { ArrowRight, ArrowUp, BadgeCheck, ChevronLeft, ChevronRight, Filter, List, LogOut, LayoutDashboard, MapPin, Menu, Plus, User, Wrench, X, Map as MapIcon, Image as ImageIcon, Camera, Clock } from 'lucide-react';

const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'report', label: 'Report Issues', icon: Plus },
    { id: 'my-issues', label: 'My Issues', icon: List },
    { id: 'all-issues', label: 'Upvote Issues', icon: ArrowUp },
];

const statusStyles = {
    Completed: 'bg-primary text-background border-none px-4 py-1.5 shadow-sm',
    'In Progress': 'bg-primary/5 text-primary border border-primary/20 px-4 py-1.5 backdrop-blur-sm',
    Pending: 'bg-primary/5 text-primary/40 border border-primary/10 px-4 py-1.5 italic',
};

const CitizenDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [view, setView] = useState('dashboard');
    const [issues, setIssues] = useState([]);
    const [myIssues, setMyIssues] = useState([]);
    const [loading, setLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [statusFilter, setStatusFilter] = useState('all');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'drainage',
        image: null,
        position: null,
        address: '',
    });

    useEffect(() => {
        if (view === 'all-issues') fetchAllIssues();
        if (view === 'my-issues') fetchMyIssues();
    }, [view]);

    useEffect(() => {
        if (formData.image) {
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(formData.image);
        } else {
            setImagePreview('');
        }
    }, [formData.image]);

    const fetchMyIssues = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:5001/api/issues?myIssues=true');
            setMyIssues(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchAllIssues = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:5001/api/issues');
            setIssues(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleReportSubmit = async (event) => {
        event.preventDefault();
        if (!formData.position) return alert('Please select a location on the map');

        try {
            setSubmitting(true);
            const imageUrl = formData.image ? await uploadImage(formData.image, 'issues') : '';
            await axios.post('http://localhost:5001/api/issues', {
                title: formData.title,
                description: formData.description,
                category: formData.category,
                location: formData.address,
                latitude: formData.position[0],
                longitude: formData.position[1],
                address: formData.address,
                image: imageUrl,
            });
            alert('Issue reported successfully!');
            setView('my-issues');
            setFormData({ title: '', description: '', category: 'drainage', image: null, position: null, address: '' });
            setImagePreview('');
            fetchMyIssues();
        } catch (err) {
            console.error('Report Error:', err.response?.data || err.message);
            const msg = err.response?.data?.message || (err.response?.status ? `Server returned status ${err.response.status}` : err.message);
            alert(`Failed to report issue: ${msg}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpvote = async (id) => {
        try {
            await axios.post(`http://localhost:5001/api/issues/${id}/upvote`);
            fetchAllIssues();
            if (view === 'my-issues') fetchMyIssues();
        } catch (err) {
            console.error(err);
        }
    };

    const matchesStatusFilter = (issue) => {
        if (statusFilter === 'all') return true;
        if (statusFilter === 'completed') return issue.status === 'Completed';
        if (statusFilter === 'assigned') return issue.status === 'In Progress';
        if (statusFilter === 'pending') return issue.status === 'Pending';
        return true;
    };

    const filteredMyIssues = myIssues.filter(matchesStatusFilter);
    const filteredIssues = issues.filter(matchesStatusFilter);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const [previewImages, setPreviewImages] = useState(null);
    const [selectedMapIssue, setSelectedMapIssue] = useState(null);

    const ImageModal = ({ images, onClose }) => {
        const isDual = images.before && images.after;
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-3xl bg-black/60" onClick={onClose}>
                <div className="relative max-w-6xl w-full rounded-[3.5rem] overflow-hidden shadow-premium border border-white/20 bg-white/10 dark:bg-black/40 p-6 animate-in zoom-in-95 duration-700" onClick={e => e.stopPropagation()}>
                    <div className={`grid ${isDual ? 'lg:grid-cols-2' : 'grid-cols-1'} gap-6`}>
                        {isDual ? (
                            <>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between px-6">
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Initial Capture</p>
                                        <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                                    </div>
                                    <div className="aspect-[4/3] rounded-[2.5rem] overflow-hidden border border-white/10 bg-black/40">
                                        <img src={images.before} className="w-full h-full object-cover" alt="Before" />
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between px-6">
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-primary">Resolved State</p>
                                        <BadgeCheck className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="aspect-[4/3] rounded-[2.5rem] overflow-hidden border border-primary/30 bg-black/40 ring-8 ring-primary/5">
                                        <img src={images.after} className="w-full h-full object-cover" alt="After" />
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="aspect-video rounded-[3rem] overflow-hidden bg-black/40 border border-white/10">
                                <img src={images.single} className="w-full h-full object-cover" alt="Evidence" />
                            </div>
                        )}
                    </div>
                    <button onClick={onClose} className="absolute top-10 right-10 h-16 w-16 rounded-full bg-primary text-background flex items-center justify-center hover:scale-110 hover:shadow-2xl transition-all active:scale-95 group">
                        <Plus className="h-8 w-8 rotate-45 transition-transform group-hover:rotate-0" />
                    </button>
                    {/* Background Light Effect */}
                    <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
                </div>
            </div>
        );
    };

    const MapModal = ({ issue, onClose }) => (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-3xl bg-black/60" onClick={onClose}>
            <div className="relative max-w-5xl w-full h-[700px] rounded-[3.5rem] overflow-hidden shadow-premium border border-white/20 bg-card animate-in fade-in zoom-in-95 duration-700" onClick={e => e.stopPropagation()}>
                <div className="absolute top-10 left-10 z-10 bg-card/80 backdrop-blur-2xl px-8 py-5 rounded-[2rem] border border-border shadow-2xl max-w-md">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-30 mb-2">Verified Coordinates</p>
                    <h3 className="text-lg font-black tracking-tight text-primary leading-tight font-heading">{issue.location.address}</h3>
                    <div className="mt-4 flex items-center gap-3">
                        <div className="h-2 w-2 rounded-full bg-primary animate-ping" />
                        <span className="text-[9px] font-black uppercase tracking-widest opacity-40">System Lock Active</span>
                    </div>
                </div>
                <div className="w-full h-full scale-[1.02]">
                    <MapComponent position={[issue.location.coordinates[1], issue.location.coordinates[0]]} readOnly={true} />
                </div>
                <button onClick={onClose} className="absolute top-10 right-10 z-10 h-16 w-16 rounded-full bg-primary text-background flex items-center justify-center hover:scale-110 shadow-2xl transition-all active:scale-95 group">
                    <Plus className="h-8 w-8 rotate-45 transition-transform group-hover:rotate-0" />
                </button>
            </div>
        </div>
    );

    return (
        <div className="h-screen overflow-hidden bg-background text-text font-body selection:bg-primary/10 transition-colors duration-500 relative">
            {/* Global Theme Toggle (Top Right) */}
            <div className="fixed top-6 right-8 z-[60] hidden lg:block">
                <ThemeToggle />
            </div>

            <div className="flex h-full">
                {/* Sidebar */}
                <aside className={`${sidebarOpen ? 'w-72' : 'w-20'} flex-shrink-0 hidden h-screen bg-card/60 backdrop-blur-2xl text-text border-r border-border transition-all duration-500 lg:flex lg:flex-col z-50`}>
                    <div className="flex items-center px-6 py-8 border-b border-border">
                        <Link to="/" className="flex items-center gap-3 group">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-background shadow-lg transition-all duration-300 group-hover:scale-105">
                                <BadgeCheck className="h-5 w-5" />
                            </div>
                            <div className={`${sidebarOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4 w-0'} transition-all duration-500 overflow-hidden`}> 
                                <p className="text-lg font-semibold tracking-tight font-heading">Fixora</p>
                                <p className="text-[10px] font-medium uppercase tracking-widest opacity-40">Citizen</p>
                            </div>
                        </Link>
                    </div>

                    <nav className="flex-1 space-y-1 px-3 py-6">
                        {sidebarItems.map(({ id, label, icon: Icon }) => {
                            const isActive = view === id;
                            return (
                                <button key={id} onClick={() => setView(id)} className={`group relative flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary text-background' : 'text-text/50 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-text'}`}>
                                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-background' : ''}`} />
                                    {sidebarOpen && <span className="flex-1 text-left">{label}</span>}
                                    {isActive && !sidebarOpen && <div className="absolute left-full ml-3 rounded-lg bg-primary px-3 py-1.5 text-xs text-background shadow-lg z-[60] font-medium whitespace-nowrap"> {label} </div>}
                                </button>
                            );
                        })}
                    </nav>

                    <div className="p-4 border-t border-border">
                        <div className={`flex items-center ${sidebarOpen ? 'gap-3 mb-3' : 'justify-center mb-3'}`}>
                            <div className="h-8 w-8 shrink-0 rounded-full bg-primary/10 border border-border flex items-center justify-center text-sm font-semibold">
                                {user?.name?.charAt(0) || 'U'}
                            </div>
                            {sidebarOpen && (
                                <div className="flex-1 overflow-hidden">
                                    <p className="truncate text-sm font-medium">{user?.name}</p>
                                    <p className="truncate text-[10px] opacity-40 mt-0.5">Verified Citizen</p>
                                </div>
                            )}
                        </div>
                        <button onClick={handleLogout} className={`flex ${sidebarOpen ? 'w-full' : 'mx-auto'} items-center justify-center gap-2 rounded-xl bg-card py-2.5 px-4 text-xs font-medium border border-border hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-all active:scale-95`}>
                            <LogOut className="h-3.5 w-3.5" />
                            {sidebarOpen && <span>Sign Out</span>}
                        </button>
                    </div>
                </aside>

                <div className="flex-1 min-w-0 h-screen overflow-y-auto">
                    {/* Mobile Header */}
                    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-card/80 px-6 py-4 backdrop-blur-xl lg:hidden">
                        <Link to="/" className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-background">
                                <BadgeCheck className="h-5 w-5" />
                            </div>
                            <p className="text-base font-semibold font-heading">Fixora</p>
                        </Link>
                        <div className="flex items-center gap-3">
                            <ThemeToggle />
                            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="h-9 w-9 rounded-xl border border-border flex items-center justify-center hover:bg-primary hover:text-background transition-all">
                                <Menu className="h-4 w-4" />
                            </button>
                        </div>
                    </header>

                    <main className="pb-16">
                        {/* Rendering Dispatcher */}
                        {(() => {
                            switch (view) {
                                case 'dashboard':
                                    return (
                                        <section className="min-h-[calc(100vh-1px)] flex flex-col justify-center px-10 md:px-16 py-14">
                                            <div className="max-w-5xl w-full">

                                                {/* Greeting */}
                                                <p className="text-6xl md:text-7xl font-bold tracking-tight font-heading mb-4 leading-[1.05]">
                                                    {(() => {
                                                        const h = new Date().getHours();
                                                        const g = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
                                                        return `${g}, ${user?.name}`;
                                                    })()}
                                                </p>

                                                <h2 className="text-4xl font-normal tracking-tight font-heading mb-4 opacity-35 leading-snug">
                                                    Shape your city. One fix at a time.
                                                </h2>

                                                <p className="text-base font-normal leading-relaxed opacity-35 font-body max-w-xl mb-12">
                                                    Every issue you report brings us one step closer to a cleaner, safer, and more connected community.
                                                </p>

                                                {/* Real Stats Row */}
                                                {(() => {
                                                    const totalIssues = myIssues.length;
                                                    const totalUpvotes = myIssues.reduce((sum, i) => sum + (i.upvotes?.length || 0), 0);
                                                    const resolvedCount = myIssues.filter(i => i.status === 'Completed').length;
                                                    const stats = [
                                                        { label: 'Issues Reported', value: totalIssues },
                                                        { label: 'Upvotes Received', value: totalUpvotes },
                                                        { label: 'Resolved', value: resolvedCount },
                                                    ];
                                                    return (
                                                        <div className="grid grid-cols-3 gap-4 mb-12">
                                                            {stats.map((s) => (
                                                                <div key={s.label} className="group rounded-2xl border border-border bg-card px-7 py-5 transition-all duration-300 hover:border-primary hover:shadow-lg cursor-default">
                                                                    <p className="text-4xl font-bold font-heading tracking-tight mb-1 group-hover:text-primary transition-colors duration-300">{s.value}</p>
                                                                    <p className="text-xs font-medium opacity-40 uppercase tracking-widest">{s.label}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    );
                                                })()}

                                                {/* Quick Actions */}
                                                <p className="text-4xl md:text-5xl font-bold tracking-tight font-heading mb-6 leading-tight">Quick Actions</p>
                                                <div className="grid gap-5 grid-cols-1 sm:grid-cols-3">
                                                    {[
                                                        { id: 'report', label: 'Report Issue', desc: 'Submit a new civic concern', icon: Plus },
                                                        { id: 'my-issues', label: 'My Issues', desc: 'Track your reported issues', icon: List },
                                                        { id: 'all-issues', label: 'Upvote Issues', desc: 'Support community reports', icon: ArrowUp },
                                                    ].map((btn) => (
                                                        <button
                                                            key={btn.id}
                                                            onClick={() => setView(btn.id)}
                                                            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-border bg-card p-8 h-52 transition-all duration-500 cursor-pointer hover:-translate-y-3 hover:border-primary hover:shadow-2xl active:scale-[0.97] text-left"
                                                        >
                                                            {/* Shimmer overlay */}
                                                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                                                            {/* Icon row */}
                                                            <div className="relative z-10 flex items-center justify-between w-full">
                                                                <div className="rounded-2xl p-4 bg-neutral-100 dark:bg-neutral-800 group-hover:bg-primary transition-all duration-300 group-hover:scale-[1.15] group-hover:shadow-lg">
                                                                    <btn.icon className="h-6 w-6 text-neutral-500 dark:text-neutral-300 group-hover:text-white transition-colors duration-300" />
                                                                </div>
                                                                <ArrowRight className="h-4 w-4 opacity-0 -translate-x-3 group-hover:opacity-60 group-hover:translate-x-0 transition-all duration-400" />
                                                            </div>

                                                            {/* Label */}
                                                            <div className="relative z-10 translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
                                                                <p className="text-lg font-semibold font-heading mb-1 group-hover:text-primary transition-colors duration-300">{btn.label}</p>
                                                                <p className="text-xs font-normal opacity-0 group-hover:opacity-50 transition-opacity duration-300">{btn.desc}</p>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>

                                            </div>
                                        </section>
                                    );
                                default:
                                    return (
                                        <div className="px-8 pb-16 pt-10 md:px-12 max-w-5xl mx-auto">
                                            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b border-border pb-10 mb-10">
                                                <div className="max-w-2xl">
                                                    <div className="flex items-center gap-4 mb-6">
                                                        <button onClick={() => setView('dashboard')} className="flex h-10 w-10 items-center justify-center rounded-xl bg-card border border-border hover:bg-primary hover:text-background transition-all active:scale-90 group">
                                                            <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-0.5" />
                                                        </button>
                                                        <span className="text-[11px] font-medium uppercase tracking-widest opacity-30">Citizen Portal / {view.replace('-', ' ')}</span>
                                                    </div>
                                                    <h2 className="text-2xl md:text-3xl font-semibold tracking-tight font-heading leading-tight">
                                                        {view === 'report' && 'Report an Issue'}
                                                        {view === 'my-issues' && 'My Issues'}
                                                        {view === 'all-issues' && 'Upvote Issues'}
                                                    </h2>
                                                    <p className="mt-3 text-sm font-normal opacity-40 font-body leading-relaxed max-w-lg">
                                                        {view === 'report' && 'Document local infrastructure concerns to initiate an official resolution.'}
                                                        {view === 'my-issues' && 'Monitor the lifecycle and status of your reported issues.'}
                                                        {view === 'all-issues' && 'Review and upvote community-reported concerns.'}
                                                    </p>
                                                </div>
                                                {view !== 'report' && (
                                                    <div className="w-full md:w-72">
                                                        <div className="relative">
                                                            <Filter className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 opacity-30" />
                                                            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full appearance-none rounded-xl border border-border bg-card py-3 pl-12 pr-8 text-sm font-medium outline-none transition-all hover:border-primary/30 focus:ring-2 focus:ring-primary/10 font-body">
                                                                <option value="all">All Issues</option>
                                                                <option value="pending">Pending</option>
                                                                <option value="assigned">In Progress</option>
                                                                <option value="completed">Completed</option>
                                                            </select>
                                                            <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2">
                                                                <ChevronRight className="h-3.5 w-3.5 rotate-90 opacity-30" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Report Flow */}
                                            {view === 'report' && (
                                                <section className="grid gap-20 lg:grid-cols-[1fr_480px] animate-in fade-in slide-in-from-bottom-4 duration-1000">
                                                    <div className="card-ice p-12 md:p-20 overflow-visible">
                                                        <form onSubmit={handleReportSubmit} className="space-y-16">
                                                            <div className="space-y-12">
                                                                <div className="space-y-6">
                                                                    <label className="block text-[10px] font-black uppercase tracking-[0.4em] opacity-30 ml-2">Case Identification</label>
                                                                    <input type="text" required value={formData.title} onChange={(event) => setFormData({ ...formData, title: event.target.value })} className="w-full rounded-[1.5rem] border border-border bg-neutral-50/50 dark:bg-neutral-900/50 px-8 py-7 text-xl font-bold outline-none transition-all focus:border-primary focus:bg-card focus:ring-8 focus:ring-primary/2 shadow-inner font-heading" placeholder="Brief identify the issue" />
                                                                </div>
                                                                
                                                                <div className="grid gap-10 sm:grid-cols-2">
                                                                    <div className="space-y-6">
                                                                        <label className="block text-[10px] font-black uppercase tracking-[0.4em] opacity-30 ml-2">Impact Category</label>
                                                                        <div className="relative">
                                                                            <select value={formData.category} onChange={(event) => setFormData({ ...formData, category: event.target.value })} className="w-full rounded-[1.5rem] border border-border bg-neutral-50/50 dark:bg-neutral-900/50 px-8 py-7 text-sm font-black uppercase tracking-widest outline-none transition-all appearance-none focus:border-primary hover:bg-card font-body">
                                                                                <option value="drainage">Drainage</option>
                                                                                <option value="roads">Roads</option>
                                                                                <option value="electricity">Power</option>
                                                                                <option value="waste">Waste</option>
                                                                                <option value="other">Other</option>
                                                                            </select>
                                                                            <ChevronRight className="absolute right-8 top-1/2 -translate-y-1/2 h-4 w-4 rotate-90 opacity-30 pointer-events-none" />
                                                                        </div>
                                                                    </div>
                                                                    <div className="space-y-6">
                                                                        <label className="block text-[10px] font-black uppercase tracking-[0.4em] opacity-30 ml-2">Precise Location</label>
                                                                        <input type="text" required value={formData.address} onChange={(event) => setFormData({ ...formData, address: event.target.value })} className="w-full rounded-[1.5rem] border border-border bg-neutral-50/50 dark:bg-neutral-900/50 px-8 py-7 text-sm font-bold outline-none transition-all focus:border-primary hover:bg-card font-body" placeholder="Street or Landmark" />
                                                                    </div>
                                                                </div>

                                                                <div className="space-y-6">
                                                                    <label className="block text-[10px] font-black uppercase tracking-[0.4em] opacity-30 ml-2">Contextual Evidence</label>
                                                                    <textarea rows="6" required value={formData.description} onChange={(event) => setFormData({ ...formData, description: event.target.value })} className="w-full rounded-[1.5rem] border border-border bg-neutral-50/50 dark:bg-neutral-900/50 px-8 py-7 text-lg font-medium outline-none transition-all focus:border-primary hover:bg-card resize-none font-body leading-relaxed" placeholder="Provide context to help officials prioritize..." />
                                                                </div>
                                                            </div>

                                                            <div className="space-y-12">
                                                                <label className="block text-[10px] font-black uppercase tracking-[0.4em] opacity-30 ml-2">Optical Verification</label>
                                                                <div className="group relative rounded-[3rem] border-2 border-dashed border-border/40 bg-neutral-50/50 dark:bg-neutral-900/20 p-20 transition-all hover:bg-card hover:border-primary/50 hover:shadow-premium text-center overflow-hidden">
                                                                    <input type="file" accept="image/*" onChange={(event) => setFormData({ ...formData, image: event.target.files?.[0] || null })} className="absolute inset-0 cursor-pointer opacity-0 z-10" />
                                                                    <div className="flex flex-col items-center justify-center">
                                                                        <div className="h-20 w-20 rounded-3xl bg-primary/5 flex items-center justify-center mb-8 group-hover:bg-primary group-hover:text-background transition-all duration-700 group-hover:rotate-6">
                                                                            <Plus className="h-10 w-10" />
                                                                        </div>
                                                                        <p className="text-2xl font-black tracking-tighter font-heading text-gradient">Select Core Image</p>
                                                                        <p className="mt-2 text-xs font-black uppercase tracking-widest opacity-30 font-body">High resolution helps verification</p>
                                                                    </div>
                                                                </div>
                                                                {imagePreview && (
                                                                    <div className="relative h-[450px] overflow-hidden rounded-[3rem] border border-border shadow-2xl group animate-in zoom-in-95 duration-500">
                                                                        <img src={imagePreview} alt="Preview" className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                                                                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                                                                        <button onClick={(e) => { e.preventDefault(); setFormData({...formData, image: null}); }} className="absolute right-10 top-10 h-16 w-16 rounded-full bg-black/80 text-white backdrop-blur-xl flex items-center justify-center transition-all hover:bg-black hover:scale-110 z-20">
                                                                            <Plus className="h-8 w-8 rotate-45" />
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <button type="submit" disabled={submitting} className="btn-ice w-full flex items-center justify-center gap-6 group">
                                                                <span className="text-2xl font-black tracking-tighter uppercase font-heading">
                                                                    {submitting ? 'Authenticating...' : 'Submit Official Report'}
                                                                </span>
                                                                <div className="h-12 w-12 rounded-full bg-background/10 flex items-center justify-center group-hover:bg-background group-hover:text-primary transition-all duration-500">
                                                                    <ArrowRight className="h-6 w-6" />
                                                                </div>
                                                            </button>
                                                        </form>
                                                    </div>

                                                    <aside className="space-y-16">
                                                        <div className="sticky top-12 space-y-16">
                                                            <div className="h-[650px] transition-all duration-700 overflow-hidden card-ice relative group p-0">
                                                                <MapComponent position={formData.position} setPosition={(position) => setFormData({ ...formData, position })} />
                                                                {!formData.position && (
                                                                    <div className="absolute inset-x-10 bottom-10 rounded-[2.5rem] bg-primary/95 p-10 text-background backdrop-blur-xl opacity-100 transition-all duration-700 shadow-2xl border border-white/20 translate-y-0 hover:-translate-y-2">
                                                                        <div className="flex items-center gap-6">
                                                                            <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center shrink-0"><MapPin className="h-7 w-7 opacity-80" /></div>
                                                                            <div>
                                                                                <p className="text-lg font-black tracking-tight font-heading leading-tight mb-1">Verify Coordinates</p>
                                                                                <p className="text-[10px] font-black uppercase tracking-widest opacity-60 font-body">Pinpoint the concern on city grid</p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="card-ice p-12">
                                                                <h3 className="text-lg font-black tracking-tighter uppercase mb-10 font-heading">Submission Ethics</h3>
                                                                <div className="space-y-8">
                                                                    {[
                                                                        'Ensure evidence is captured in clear daylight.',
                                                                        'Coordinate pin must reflect actual ground zero.',
                                                                        'Provide neutral, data-driven descriptions only.'
                                                                    ].map((tip, i) => (
                                                                        <div key={i} className="flex gap-6 items-start">
                                                                            <div className="h-7 w-7 rounded-xl bg-primary text-background flex items-center justify-center text-[11px] font-black shrink-0 mt-0.5">{i+1}</div>
                                                                            <p className="text-sm font-semibold opacity-50 font-body leading-relaxed">{tip}</p>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </aside>
                                                </section>
                                            )}

                                            {/* My Issues Flow */}
                                            {view === 'my-issues' && (
                                                <section className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                                                    {loading && <div className="h-2 w-full animate-progress bg-primary/10 rounded-full overflow-hidden"><div className="h-full bg-primary w-1/3 animate-progress-slide" /></div>}
                                                    <div className="grid gap-8 max-w-6xl">
                                                        {filteredMyIssues.map((issue) => (
                                                            <article key={issue._id} className="card-ice p-10 group relative overflow-hidden">
                                                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 relative z-10">
                                                                    <div className="flex-1 space-y-6">
                                                                        <div className="flex items-center gap-4">
                                                                            <span className={`inline-flex rounded-xl font-black uppercase tracking-[0.2em] text-[10px] ${statusStyles[issue.status]}`}>
                                                                                {issue.status}
                                                                            </span>
                                                                            <span className="text-[9px] font-black uppercase tracking-[0.4em] opacity-30">{issue.category}</span>
                                                                        </div>
                                                                        <h3 className="text-3xl md:text-4xl font-black tracking-tighter font-heading text-gradient leading-tight">{issue.title}</h3>
                                                                        <p className="text-lg font-medium opacity-50 font-body leading-relaxed line-clamp-2 max-w-3xl">{issue.description}</p>
                                                                        
                                                                        <div className="flex flex-wrap items-center gap-10 pt-6 border-t border-border/40">
                                                                            <button onClick={() => setSelectedMapIssue(issue)} className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] hover:text-primary transition-all group/loc">
                                                                                <div className="h-10 w-10 rounded-xl bg-primary/5 flex items-center justify-center group-hover/loc:bg-primary group-hover/loc:text-background transition-all"><MapPin className="h-4 w-4" /></div>
                                                                                {issue.location.address.split(',')[0]}
                                                                            </button>
                                                                            <div className="text-[9px] font-black opacity-10 uppercase tracking-[0.4em]">
                                                                                REF_ID: {issue._id.slice(-12)}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex flex-row lg:flex-col gap-4 shrink-0">
                                                                        {(issue.image || issue.resolutionImage) && (
                                                                            <button 
                                                                                onClick={() => setPreviewImages(issue.status === 'Completed' && issue.resolutionImage ? { before: issue.image, after: issue.resolutionImage } : { single: issue.resolutionImage || issue.image })} 
                                                                                className="btn-ice group/btn shadow-premium"
                                                                            >
                                                                                <div className="flex items-center gap-3">
                                                                                    <ImageIcon className="h-5 w-5 transition-transform group-hover/btn:rotate-12" />
                                                                                    <span className="text-[11px] font-black uppercase tracking-widest leading-none">
                                                                                        {issue.status === 'Completed' ? 'View Reality' : 'View Evidence'}
                                                                                    </span>
                                                                                </div>
                                                                            </button>
                                                                        )}
                                                                        <button onClick={() => setSelectedMapIssue(issue)} className="h-14 w-14 rounded-2xl bg-primary/5 text-primary border border-border/20 flex items-center justify-center hover:bg-primary hover:text-background transition-all shadow-premium active:scale-90">
                                                                            <MapIcon className="h-6 w-6" />
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                                {/* Background Decoration */}
                                                                <div className="absolute top-0 right-0 w-full h-full bg-linear-to-br from-primary/[0.01] to-transparent pointer-events-none" />
                                                            </article>
                                                        ))}
                                                        {filteredMyIssues.length === 0 && (
                                                            <div className="py-40 text-center card-ice border-dashed bg-primary/[0.02]">
                                                                <div className="h-24 w-24 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-10"><List className="h-12 w-12 opacity-10" /></div>
                                                                <p className="text-[13px] font-black opacity-20 font-heading uppercase tracking-[0.4em]">Archive is currently empty</p>
                                                                <button onClick={() => setView('report')} className="btn-ice mt-12 px-12">Initialize First Case</button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </section>
                                            )}

                                            {/* Community Feed Flow */}
                                            {view === 'all-issues' && (
                                                <section className="animate-in fade-in slide-in-from-bottom-4 duration-1000">
                                                    <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
                                                        {filteredIssues.map((issue) => (
                                                            <article key={issue._id} className="card-ice p-10 group flex flex-col justify-between overflow-hidden">
                                                                <div className="space-y-8 relative z-10">
                                                                    <div className="flex items-center justify-between">
                                                                        <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30 bg-primary/5 px-4 py-2 rounded-xl border border-border/40 leading-none">{issue.category}</span>
                                                                        <div className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest ${issue.status === 'Completed' ? 'bg-primary text-background shadow-lg' : 'bg-primary/5 opacity-50'}`}>
                                                                            <div className={`h-1.5 w-1.5 rounded-full ${issue.status === 'Completed' ? 'bg-background animate-pulse' : 'bg-primary/40'}`} />
                                                                            {issue.status}
                                                                        </div>
                                                                    </div>
                                                                    <div className="min-h-[140px]">
                                                                        <h3 className="text-2xl font-black tracking-tighter font-heading text-gradient leading-tight mb-4 line-clamp-2">{issue.title}</h3>
                                                                        <p className="text-base font-medium leading-relaxed opacity-40 font-body line-clamp-3">{issue.description}</p>
                                                                    </div>
                                                                    
                                                                    <div className="flex items-center gap-4 text-[10px] font-black opacity-30 uppercase tracking-[0.2em] pt-8 border-t border-border/40">
                                                                        <MapPin className="h-4 w-4" />
                                                                        <span className="truncate">{issue.location.address.split(',')[0]}</span>
                                                                    </div>
                                                                </div>

                                                                <div className="mt-12 flex items-center justify-between gap-4 relative z-10">
                                                                    <button onClick={() => handleUpvote(issue._id)} className={`flex-1 flex flex-col items-center justify-center gap-1 rounded-[1.5rem] border py-5 transition-all duration-500 active:scale-95 ${issue.upvotes.includes(user?.id) ? 'bg-primary text-background border-primary shadow-premium' : 'bg-card border-border hover:bg-neutral-50 dark:hover:bg-neutral-800'}`}>
                                                                        <p className="text-xl font-black leading-none">{issue.upvotes.length}</p>
                                                                        <p className="text-[8px] font-black uppercase tracking-[0.3em] opacity-60">Citizen Support</p>
                                                                    </button>
                                                                    {issue.image && (
                                                                        <button onClick={() => setPreviewImages({ single: issue.image })} className="h-[76px] w-[76px] rounded-[1.5rem] bg-primary/5 border border-border/40 flex items-center justify-center hover:bg-primary hover:text-background transition-all duration-500 active:scale-90 group/img">
                                                                            <ImageIcon className="h-6 w-6 transition-transform group-hover/img:scale-110" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                                {/* Hover Decoration */}
                                                                <div className="absolute top-0 right-0 w-full h-full bg-linear-to-br from-primary/2 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
                                                            </article>
                                                        ))}
                                                    </div>
                                                </section>
                                            )}
                                        </div>
                                    );
                            }
                        })()}
                    </main>
                </div>
            </div>
            {previewImages && <ImageModal images={previewImages} onClose={() => setPreviewImages(null)} />}
            {selectedMapIssue && <MapModal issue={selectedMapIssue} onClose={() => setSelectedMapIssue(null)} />}
        </div>
    );
};

export default CitizenDashboard;
