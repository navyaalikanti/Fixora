import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MapComponent from '../components/MapComponent';
import ThemeToggle from '../components/ThemeToggle';
import { uploadImage } from '../utils/uploadImage';
import { Camera, CheckCircle2, ChevronLeft, ChevronRight, ClipboardCheck, Clock, LogOut, MapPin, Menu, User, Wrench, X, Navigation, Image as ImageIcon, CheckCircle, AlertCircle, ArrowRight, MoreHorizontal } from 'lucide-react';

const WorkerDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [resolutionImage, setResolutionImage] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        fetchTasks();
    }, []);

    useEffect(() => {
        if (!resolutionImage) {
            setImagePreview('');
            return undefined;
        }
        const previewUrl = URL.createObjectURL(resolutionImage);
        setImagePreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [resolutionImage]);

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const res = await axios.get('http://localhost:5001/api/issues?workerTasks=true');
            setTasks(res.data);
            if (!selectedTask && res.data.length > 0) {
                setSelectedTask(res.data[0]);
            }
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const handleComplete = async (event) => {
        event.preventDefault();
        if (!resolutionImage) return alert('Please provide a completion photo for verification.');
        setSubmitting(true);
        try {
            const resolutionImageUrl = await uploadImage(resolutionImage, 'resolutions');
            await axios.put(`http://localhost:5001/api/issues/${selectedTask._id}/complete`, {
                resolutionImage: resolutionImageUrl,
            });
            fetchTasks();
            setResolutionImage(null);
        } catch (err) {
            console.error('Task completion failed');
        }
        setSubmitting(false);
    };

    const stats = useMemo(
        () => [
            { label: 'Active', value: tasks.filter((t) => t.status !== 'Completed').length, color: 'text-primary' },
            { label: 'Resolved', value: tasks.filter((t) => t.status === 'Completed').length, color: 'opacity-40' },
        ],
        [tasks]
    );

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-background text-text font-body transition-colors duration-500">
            {/* Field Header */}
            <header className="fixed top-0 z-40 w-full border-b border-border bg-card/70 backdrop-blur-2xl">
                <div className="flex h-16 items-center justify-between px-6 lg:px-10">
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-3">
                             <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-background shadow-lg shadow-primary/10 transition-transform active:scale-95">
                                <Wrench className="h-5 w-5" />
                            </div>
                            <p className="text-lg font-bold tracking-tight font-heading">Fixora <span className="opacity-30">Field</span></p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <ThemeToggle />
                        <div className="h-6 w-px bg-border hidden sm:block" />
                        <div className="flex items-center gap-4">
                            <div className="text-right hidden sm:block">
                                <p className="text-xs font-bold leading-none">{user?.name}</p>
                                <p className="text-[10px] font-medium opacity-30 uppercase tracking-widest mt-1">Personnel</p>
                            </div>
                            <button onClick={handleLogout} className="h-10 w-10 flex items-center justify-center rounded-xl bg-card border border-border hover:bg-primary hover:text-background transition-all active:scale-95">
                                <LogOut className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="pt-16 h-screen flex flex-col md:flex-row overflow-hidden">
                {/* Task Checklist Sidebar */}
                <div className={`${sidebarOpen ? 'flex' : 'hidden'} md:flex w-full md:w-80 lg:w-[400px] flex-shrink-0 border-r border-border flex-col bg-card/50 backdrop-blur-sm`}>
                    <div className="p-6 border-b border-border bg-card">
                        <h2 className="text-xl font-black tracking-tight uppercase font-heading">Assigned Log</h2>
                        <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mt-1">Field Matrix Overview</p>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {tasks.length > 0 ? tasks.map((task) => (
                            <button
                                key={task._id}
                                onClick={() => { setSelectedTask(task); setSidebarOpen(false); }}
                                className={`w-full group text-left p-5 rounded-[2rem] transition-all duration-300 border ${selectedTask?._id === task._id ? 'bg-primary text-background border-primary shadow-2xl shadow-primary/20 scale-[1.02]' : 'bg-card text-text border-border hover:border-primary/20'}`}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <span className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest rounded-full ${selectedTask?._id === task._id ? 'bg-background/20 text-background' : 'bg-background text-text opacity-40'}`}>
                                        Ref: #{task._id.slice(-4)}
                                    </span>
                                    {task.status === 'Completed' ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : <Clock className="h-4 w-4 opacity-30" />}
                                </div>
                                <h3 className="text-base font-black tracking-tight leading-tight uppercase line-clamp-2">{task.title}</h3>
                                <div className="mt-4 flex items-center gap-2 text-[10px] font-bold opacity-40">
                                    <MapPin className="h-3 w-3" />
                                    <span className="truncate">{task.location.address.split(',')[0]}</span>
                                </div>
                            </button>
                        )) : (
                            <div className="flex flex-col items-center justify-center h-full text-center p-10 mt-20">
                                <ClipboardCheck className="h-10 w-10 opacity-10 mb-4" />
                                <p className="text-[10px] font-black opacity-20 uppercase tracking-widest">No active deployments</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Performance Viewport */}
                <div className="flex-1 flex flex-col bg-background overflow-hidden relative">
                    {selectedTask ? (
                        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                            {/* Task Content */}
                            <div className="flex-1 overflow-y-auto p-8 md:p-12 lg:p-16 space-y-12">
                                <div className="max-w-3xl">
                                    <div className="flex items-center gap-3 mb-6">
                                        <span className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full ${selectedTask.status === 'Completed' ? 'bg-green-500 text-white' : 'bg-primary text-background'}`}>
                                            {selectedTask.status}
                                        </span>
                                        <span className="text-[10px] font-bold opacity-30 uppercase tracking-widest">{selectedTask.category} Sector</span>
                                    </div>
                                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter uppercase leading-[0.9] font-heading">{selectedTask.title}</h2>
                                    <p className="mt-8 text-lg font-medium opacity-50 leading-relaxed">{selectedTask.description}</p>
                                </div>

                                <div className="grid gap-12 lg:grid-cols-2">
                                    {/* Action Steps */}
                                    <div className="space-y-6">
                                        <p className="text-[11px] font-black uppercase tracking-[0.25em] opacity-40">Deployment Protocol</p>
                                        <div className="space-y-3">
                                            {[
                                                { label: 'Initial Site Inspection', status: 'Verified' },
                                                { label: 'Geographic Validation', status: selectedTask.location.address.split(',')[0] },
                                                { label: 'Resource Allocation', status: 'Operations' },
                                            ].map((step, i) => (
                                                <div key={i} className="flex items-center justify-between p-5 rounded-2xl bg-card border border-border">
                                                    <div className="flex items-center gap-4">
                                                        <div className="h-6 w-6 rounded-full bg-text text-background flex items-center justify-center text-[10px] font-black italic">{i+1}</div>
                                                        <p className="text-sm font-bold">{step.label}</p>
                                                    </div>
                                                    <span className="text-[9px] font-black uppercase tracking-widest opacity-40">{step.status}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Geographic Reference */}
                                    <div className="space-y-4">
                                        <p className="text-[11px] font-black uppercase tracking-[0.25em] opacity-40 flex items-center justify-between">
                                            Field Coordinates
                                        </p>
                                        <div className="h-64 rounded-[2.5rem] overflow-hidden border border-border grayscale shadow-inner">
                                            <MapComponent readOnly position={[selectedTask.location.coordinates[1], selectedTask.location.coordinates[0]]} />
                                        </div>
                                    </div>
                                </div>

                                {/* Evidence & Resolution */}
                                <div className="space-y-8 pt-12 border-t border-border">
                                    <p className="text-[11px] font-black uppercase tracking-[0.25em] opacity-40">Task Resolution Matrix</p>
                                    
                                    <div className="grid gap-8 md:grid-cols-2">
                                        <div className="space-y-4">
                                            <div className="relative rounded-[2.5rem] overflow-hidden border border-border h-72 group shadow-lg bg-card">
                                                <img src={selectedTask.image || '/placeholder-issue.jpg'} className="h-full w-full object-cover transition duration-700 group-hover:scale-105 opacity-80" />
                                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                                                    <p className="text-[9px] font-black text-white uppercase tracking-[0.2em] mb-1 opacity-70">Field Inquiry Photo</p>
                                                    <p className="text-sm font-bold text-white uppercase italic">Initial State Logged</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            {selectedTask.status === 'Completed' ? (
                                                <div className="relative rounded-[2.5rem] overflow-hidden border-2 border-green-500/20 bg-green-500/5 h-72 shadow-xl">
                                                    <img src={selectedTask.resolutionImage} className="h-full w-full object-cover" />
                                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-green-900/60 to-transparent p-6">
                                                        <p className="text-[9px] font-black text-white uppercase tracking-[0.2em] mb-1 opacity-70">Resolution Proof</p>
                                                        <p className="text-sm font-bold text-white uppercase italic">Audit Passed - Closed</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="relative rounded-[2.5rem] overflow-hidden border-2 border-dashed border-border bg-card h-72 group hover:bg-background hover:border-primary transition-all duration-300">
                                                    <input 
                                                        type="file" 
                                                        accept="image/*" 
                                                        onChange={(e) => setResolutionImage(e.target.files?.[0] || null)}
                                                        className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                                    />
                                                    {imagePreview ? (
                                                        <img src={imagePreview} className="h-full w-full object-cover" />
                                                    ) : (
                                                        <div className="h-full flex flex-col items-center justify-center p-10 text-center">
                                                            <div className="h-14 w-14 rounded-full bg-background border border-border flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-background transition-all duration-500">
                                                                <Camera className="h-6 w-6" />
                                                            </div>
                                                            <p className="text-sm font-black uppercase tracking-widest italic">Capture Resolution</p>
                                                            <p className="mt-2 text-[10px] opacity-30 uppercase font-bold">Image required for audit trail</p>
                                                        </div>
                                                    )}
                                                    {imagePreview && (
                                                        <button onClick={(e) => { e.stopPropagation(); setResolutionImage(null); }} className="absolute right-4 top-4 z-20 h-10 w-10 rounded-full bg-black/80 text-white backdrop-blur flex items-center justify-center transition hover:bg-black hover:scale-110">
                                                            <X className="h-5 w-5" />
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {selectedTask.status !== 'Completed' && (
                                        <form onSubmit={handleComplete} className="pt-4">
                                            <button 
                                                type="submit" 
                                                disabled={submitting || !resolutionImage}
                                                className="w-full flex items-center justify-center gap-4 py-8 rounded-[2.5rem] bg-primary text-background text-xl font-black uppercase tracking-widest shadow-3xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-30"
                                            >
                                                {submitting ? 'Finalizing Audit...' : 'Commit Work & Close Case'}
                                                <ArrowRight className="h-6 w-6" />
                                            </button>
                                        </form>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-20 text-center bg-card/10">
                            <div className="h-24 w-24 rounded-[3rem] bg-card border border-border flex items-center justify-center mb-10 shadow-sm">
                                <Navigation className="h-10 w-10 opacity-10 animate-pulse" />
                            </div>
                            <h2 className="text-3xl font-black uppercase tracking-tighter font-heading">Standby for Orders</h2>
                            <p className="mt-4 text-sm font-medium opacity-40 uppercase tracking-widest max-w-sm">Select a tactical objective from the assignment log to begin deployment protocols.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default WorkerDashboard;
