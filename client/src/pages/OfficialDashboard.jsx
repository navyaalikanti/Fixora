import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MapComponent from '../components/MapComponent';
import ThemeToggle from '../components/ThemeToggle';
import { ArrowUp, ChevronLeft, ChevronRight, Filter, LayoutGrid, LogOut, Map as MapIcon, MapPin, Menu, ShieldCheck, User, Users, Wrench, X, Bell, Search, MoreHorizontal, Clock, ArrowRight } from 'lucide-react';

const statusStyles = {
    Completed: 'bg-green-500/10 text-green-600 border border-green-500/10 dark:bg-green-500/20 dark:text-green-400',
    'In Progress': 'bg-blue-500/10 text-blue-600 border border-blue-500/10 dark:bg-blue-500/20 dark:text-blue-400',
    Pending: 'bg-amber-500/10 text-amber-600 border border-amber-500/10 dark:bg-amber-500/20 dark:text-amber-400',
};

const OfficialDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [issues, setIssues] = useState([]);
    const [workers, setWorkers] = useState([]);
    const [view, setView] = useState('list'); // 'list' or 'map'
    const [statusFilter, setStatusFilter] = useState('all');
    const [loading, setLoading] = useState(false);
    const [selectedIssue, setSelectedIssue] = useState(null);
    const [assigning, setAssigning] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false); // For mobile menu
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchIssues();
        fetchWorkers();
    }, [user?.department]);

    const fetchIssues = async () => {
        setLoading(true);
        try {
            const category = user?.department;
            const url = category ? `http://localhost:5001/api/issues?category=${category}` : 'http://localhost:5001/api/issues';
            const res = await axios.get(url);
            setIssues(res.data);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const fetchWorkers = async () => {
        try {
            const department = user?.department;
            const url = department ? `http://localhost:5001/api/auth/workers?department=${department}` : 'http://localhost:5001/api/auth/workers';
            const res = await axios.get(url);
            setWorkers(res.data);
        } catch (err) {
            // Fallback for demo
            setWorkers([{ _id: 'w1', name: 'Ramesh Singh', department: user?.department || 'drainage' }]);
        }
    };

    const handleAssign = async (workerId) => {
        if (!selectedIssue) return;
        setAssigning(true);
        try {
            await axios.put(`http://localhost:5001/api/issues/${selectedIssue._id}/assign`, { workerId });
            setSelectedIssue(null);
            fetchIssues();
        } catch (err) {
            console.error('Assignment failed');
        }
        setAssigning(false);
    };

    const filteredIssues = useMemo(() => {
        return issues.filter((issue) => {
            const matchesStatus = statusFilter === 'all' || 
                (statusFilter === 'completed' && issue.status === 'Completed') ||
                (statusFilter === 'assigned' && issue.status === 'In Progress') ||
                (statusFilter === 'pending' && issue.status === 'Pending');
            
            const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                 issue.location.address.toLowerCase().includes(searchQuery.toLowerCase());
            
            return matchesStatus && matchesSearch;
        });
    }, [issues, statusFilter, searchQuery]);

    const stats = [
        { label: 'Active Tasks', value: issues.filter(i => i.status !== 'Completed').length, trend: '+2 this week' },
        { label: 'Completion Rate', value: issues.length > 0 ? `${Math.round((issues.filter(i => i.status === 'Completed').length / issues.length) * 100)}%` : '0%', trend: 'Stable' },
        { label: 'Field Agents', value: workers.length, trend: 'All Active' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-background text-text font-body transition-colors duration-500">
            {/* Top Navigation */}
            <header className="fixed top-0 z-40 w-full border-b border-border bg-card/70 backdrop-blur-2xl">
                <div className="flex h-16 items-center justify-between px-6 lg:px-10">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-3">
                             <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-background shadow-lg shadow-primary/10 transition-transform active:scale-95">
                                <ShieldCheck className="h-5 w-5" />
                            </div>
                            <p className="text-lg font-bold tracking-tight font-heading">Fixora <span className="opacity-30">Admin</span></p>
                        </div>
                        
                        <nav className="hidden lg:flex items-center gap-1.5 rounded-full bg-black/5 dark:bg-white/5 p-1 border border-border">
                            <button onClick={() => setView('list')} className={`px-5 py-1.5 text-xs font-bold rounded-full transition-all ${view === 'list' ? 'bg-card text-text shadow-sm' : 'opacity-40 hover:opacity-100'}`}>Data Matrix</button>
                            <button onClick={() => setView('map')} className={`px-5 py-1.5 text-xs font-bold rounded-full transition-all ${view === 'map' ? 'bg-card text-text shadow-sm' : 'opacity-40 hover:opacity-100'}`}>Geospatial Map</button>
                        </nav>
                    </div>

                    <div className="flex items-center gap-6">
                        <ThemeToggle />
                        <div className="h-6 w-px bg-border hidden sm:block" />
                        <div className="flex items-center gap-4">
                            <div className="text-right hidden sm:block">
                                <p className="text-xs font-bold leading-none">{user?.name}</p>
                                <p className="text-[10px] font-medium opacity-30 uppercase tracking-widest mt-1">{user?.department} Head</p>
                            </div>
                            <button onClick={handleLogout} className="h-10 w-10 flex items-center justify-center rounded-xl bg-card border border-border hover:bg-primary hover:text-background transition-all active:scale-95">
                                <LogOut className="h-4 w-4" />
                            </button>
                            <button className="lg:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
                                <Menu className="h-6 w-6" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="pt-24 pb-20 px-6 lg:px-10 max-w-[1800px] mx-auto">
                {/* Tactical Overview */}
                <section className="mb-10 lg:mb-14">
                    <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-10">
                        <div className="max-w-3xl">
                            <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-40 mb-4 flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                                Real-time System Monitoring
                            </p>
                            <h1 className="text-4xl font-black tracking-tight text-text md:text-5xl lg:text-6xl uppercase leading-none font-heading">Command Center.</h1>
                            <p className="mt-4 text-base font-medium opacity-50">Dispatch, monitor, and resolve civic infrastructure failures within the {user?.department || 'city'} management network.</p>
                        </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {stats.map((stat, i) => (
                            <div key={i} className="group rounded-[2rem] border border-border bg-card p-8 transition-all hover:shadow-[0_20px_50px_rgba(0,0,0,0.03)]">
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 mb-6">{stat.label}</p>
                                <div className="flex items-end justify-between">
                                    <h4 className="text-4xl font-black">{stat.value}</h4>
                                    <span className="text-[10px] font-bold opacity-40 bg-black/5 dark:bg-white/5 px-2.5 py-1 rounded-lg">{stat.trend}</span>
                                </div>
                            </div>
                        ))}
                         <div className="rounded-[2rem] bg-text text-background p-8 flex flex-col justify-between">
                            <div className="flex items-center justify-between">
                                <span className="h-2 w-2 rounded-full bg-green-500" />
                                <Bell className="h-4 w-4 opacity-40" />
                            </div>
                            <div>
                                <p className="text-3xl font-black leading-none uppercase">Systems</p>
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mt-2">All sectors nominal</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Main Action Area */}
                <section className="bg-card rounded-[2.5rem] border border-border overflow-hidden shadow-sm">
                    {/* Toolbar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-border px-8 py-6">
                        <div className="relative w-full sm:w-80">
                            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 opacity-20" />
                            <input 
                                type="text" 
                                placeholder="Search by case or location..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full rounded-2xl bg-background border border-border px-11 py-3.5 text-xs font-bold text-text outline-none transition focus:border-primary/30"
                            />
                        </div>
                        
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                            <div className="relative w-full sm:w-48">
                                <Filter className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 opacity-20" />
                                <select 
                                    value={statusFilter} 
                                    onChange={(e) => setStatusFilter(e.target.value)} 
                                    className="w-full appearance-none rounded-2xl bg-background border border-border py-3.5 pl-11 pr-8 text-xs font-bold outline-none hover:bg-card transition-all"
                                >
                                    <option value="all">Priority Matrix</option>
                                    <option value="pending">Review (Pending)</option>
                                    <option value="assigned">Active (Dispatched)</option>
                                    <option value="completed">Archive (Resolved)</option>
                                </select>
                                <ChevronRight className="absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 rotate-90 opacity-20 pointer-events-none" />
                            </div>
                            <button onClick={fetchIssues} className="h-11 w-11 flex items-center justify-center rounded-2xl border border-border bg-background hover:bg-primary hover:text-background transition-all">
                                <Clock className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {view === 'list' ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left border-separate border-spacing-0">
                                <thead>
                                    <tr className="bg-background/50">
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.25em] opacity-40">Case Identifier</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.25em] opacity-40">Geographic Data</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.25em] opacity-40">Engagement</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.25em] opacity-40">Process Status</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-[0.25em] opacity-40 text-right">Operations</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredIssues.map((issue) => (
                                        <tr key={issue._id} className="group hover:bg-background/80 transition-all border-b border-border last:border-0 relative">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 rounded-xl bg-background border border-border overflow-hidden flex-shrink-0">
                                                        {issue.image ? <img src={issue.image} className="h-full w-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500" /> : <div className="h-full w-full flex items-center justify-center opacity-20 uppercase text-[8px] font-black">NA</div>}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black tracking-tight">{issue.title}</p>
                                                        <p className="text-[10px] font-bold opacity-30 uppercase tracking-widest mt-1">Ref: #{issue._id.slice(-6)}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-2 max-w-[200px]">
                                                    <MapPin className="h-3 w-3 opacity-20" />
                                                    <p className="text-xs font-bold opacity-50 truncate">{issue.location.address}</p>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <div className="h-1 w-10 rounded-full bg-background overflow-hidden border border-border">
                                                        <div className="h-full bg-primary" style={{ width: `${Math.min(issue.upvotes.length * 10, 100)}%` }} />
                                                    </div>
                                                    <span className="text-[10px] font-black">{issue.upvotes.length} Votes</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className={`inline-flex items-center rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-widest ${statusStyles[issue.status] || statusStyles.Pending}`}>
                                                    {issue.status}
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <button onClick={() => setSelectedIssue(issue)} className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-[10px] font-black uppercase tracking-widest text-background shadow-lg shadow-primary/20 transition-all hover:scale-[1.05] active:scale-95">
                                                    Tactical Review
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {filteredIssues.length === 0 && (
                                <div className="py-24 text-center">
                                    <div className="h-16 w-16 mx-auto bg-background border border-border rounded-full flex items-center justify-center mb-6">
                                        <Search className="h-6 w-6 opacity-10" />
                                    </div>
                                    <p className="text-[11px] font-black uppercase tracking-[0.2em] opacity-20">No matching logistical data found</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="h-[750px] relative">
                            <MapComponent 
                                readOnly 
                                markers={filteredIssues.map(issue => ({
                                    position: [issue.location.coordinates[1], issue.location.coordinates[0]],
                                    popup: (
                                        <div className="p-3 bg-card rounded-xl shadow-2xl border border-border">
                                            <p className="text-[9px] font-black uppercase opacity-40 tracking-widest mb-2">{issue.category}</p>
                                            <h5 className="text-sm font-black mb-1">{issue.title}</h5>
                                            <p className="text-[10px] opacity-50 mb-4">{issue.location.address}</p>
                                            <button onClick={() => setSelectedIssue(issue)} className="w-full py-2 bg-primary text-background text-[9px] font-black uppercase tracking-widest rounded-lg">View Profile</button>
                                        </div>
                                    )
                                }))}
                            />
                        </div>
                    )}
                </section>
            </main>

            {/* Side Drawer Detail Panel */}
            <div className={`fixed inset-0 z-[100] transition-opacity duration-500 ${selectedIssue ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
                <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={() => setSelectedIssue(null)} />
                <div className={`absolute right-0 top-0 h-full w-full max-w-xl bg-card shadow-2xl transition-transform duration-500 ease-out border-l border-border ${selectedIssue ? 'translate-x-0' : 'translate-x-full'}`}>
                    {selectedIssue && (
                        <div className="flex flex-col h-full bg-card">
                            {/* Panel Header */}
                            <div className="flex items-center justify-between px-8 py-8 border-b border-border">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded-full ${statusStyles[selectedIssue.status]}`}>
                                            {selectedIssue.status}
                                        </span>
                                        <span className="text-[10px] font-bold opacity-30 uppercase tracking-widest">#{selectedIssue._id.slice(-8)}</span>
                                    </div>
                                    <h2 className="text-2xl font-black tracking-tight font-heading">{selectedIssue.title}</h2>
                                </div>
                                <button onClick={() => setSelectedIssue(null)} className="h-12 w-12 rounded-full border border-border flex items-center justify-center opacity-40 hover:opacity-100 hover:bg-background transition-all">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            {/* Panel Body */}
                            <div className="flex-1 overflow-y-auto p-8 lg:p-10 space-y-12">
                                {/* Visual Evidence */}
                                <div className="space-y-4">
                                    <p className="text-[11px] font-black uppercase tracking-[0.25em] opacity-40">Logistical Evidence</p>
                                    <div className="grid grid-cols-2 gap-4 h-64">
                                        <div className="relative rounded-[2rem] overflow-hidden border border-border bg-background">
                                            {selectedIssue.image ? <img src={selectedIssue.image} className="h-full w-full object-cover" /> : <div className="h-full w-full flex items-center justify-center"><LayoutGrid className="h-8 w-8 opacity-10" /></div>}
                                            <div className="absolute bottom-4 left-4 rounded-full bg-black/60 backdrop-blur-md px-3 py-1.5 text-[8px] font-black text-white uppercase tracking-widest">Initial Report</div>
                                        </div>
                                        <div className="relative rounded-[2rem] overflow-hidden border border-border bg-background">
                                            {selectedIssue.resolutionImage ? <img src={selectedIssue.resolutionImage} className="h-full w-full object-cover" /> : <div className="h-full w-full flex items-center justify-center"><Wrench className="h-8 w-8 opacity-10" /></div>}
                                            <div className="absolute bottom-4 left-4 rounded-full bg-green-500/80 backdrop-blur-md px-3 py-1.5 text-[8px] font-black text-white uppercase tracking-widest">Post-Resolution</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Information Matrix */}
                                <div className="grid grid-cols-2 gap-px bg-border border border-border rounded-[2rem] overflow-hidden shadow-sm">
                                    <div className="bg-card p-6">
                                        <p className="text-[9px] font-bold uppercase tracking-widest opacity-40 mb-2">Category</p>
                                        <p className="text-sm font-black uppercase tracking-tight">{selectedIssue.category}</p>
                                    </div>
                                    <div className="bg-card p-6">
                                        <p className="text-[9px] font-bold uppercase tracking-widest opacity-40 mb-2">Engagement</p>
                                        <p className="text-sm font-black uppercase tracking-tight">{selectedIssue.upvotes.length} Community Votes</p>
                                    </div>
                                    <div className="bg-card p-6 col-span-2">
                                        <p className="text-[9px] font-bold uppercase tracking-widest opacity-40 mb-2">Primary Location</p>
                                        <div className="flex items-center gap-2">
                                            <MapPin className="h-4 w-4 text-primary" />
                                            <p className="text-sm font-black tracking-tight">{selectedIssue.location.address}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Field Dispatch */}
                                <div className="space-y-6">
                                    <p className="text-[11px] font-black uppercase tracking-[0.25em] opacity-40">Personnel Deployment</p>
                                    {selectedIssue.assignedTo ? (
                                        <div className="flex items-center gap-5 rounded-[2rem] border border-border bg-text p-8 text-background">
                                            <div className="h-12 w-12 rounded-2xl bg-background/10 flex items-center justify-center text-background"><User className="h-6 w-6" /></div>
                                            <div className="flex-1">
                                                <p className="text-[11px] font-bold opacity-40 uppercase tracking-widest mb-1">Assigned Field Agent</p>
                                                <p className="text-lg font-black">{selectedIssue.assignedTo.name}</p>
                                                <p className="text-xs opacity-50">{selectedIssue.assignedTo.email}</p>
                                            </div>
                                            <button className="h-10 w-10 flex items-center justify-center rounded-full bg-background/5 opacity-40 hover:opacity-100 transition-all">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {workers.length > 0 ? workers.map((worker) => (
                                                <button 
                                                    key={worker._id} 
                                                    disabled={assigning}
                                                    onClick={() => handleAssign(worker._id)}
                                                    className="group flex w-full items-center gap-5 rounded-[1.5rem] border border-border bg-background p-5 transition-all hover:bg-primary hover:text-background active:scale-95"
                                                >
                                                    <div className="h-10 w-10 rounded-xl bg-card flex items-center justify-center text-text group-hover:bg-background/10 group-hover:text-background transition-colors duration-300">
                                                        <User className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex-1 text-left">
                                                        <p className="text-sm font-black tracking-tight">{worker.name}</p>
                                                        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 group-hover:opacity-60">{worker.department || 'Field Ops'}</p>
                                                    </div>
                                                    <div className="h-8 w-8 rounded-full border border-border group-hover:border-background/20 flex items-center justify-center opacity-0 -translate-x-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
                                                        <ArrowRight className="h-4 w-4" />
                                                    </div>
                                                </button>
                                            )) : (
                                                <div className="py-8 text-center rounded-[2rem] border-2 border-dashed border-border">
                                                    <Users className="h-8 w-8 mx-auto opacity-10 mb-4" />
                                                    <p className="text-[10px] font-black opacity-20 uppercase tracking-widest">No verified personnel in range</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Panel Footer */}
                            <div className="px-8 py-8 border-t border-border">
                                <button className="w-full flex items-center justify-center gap-4 rounded-2xl bg-background py-4.5 text-xs font-black uppercase tracking-widest hover:bg-primary hover:text-background transition-all">
                                    Internal Coordination Audit
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OfficialDashboard;
