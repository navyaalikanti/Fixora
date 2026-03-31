import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User as UserIcon, Building2 } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Citizen',
        department: 'other'
    });
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await register(formData);
            navigate(`/${data.user.role.toLowerCase()}/dashboard`);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="card max-w-md w-full">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-primary mb-2">Join Fixora</h1>
                    <p className="text-slate-500 text-sm">Empower your city with smart reporting.</p>
                </div>

                {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm border border-red-100">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
                        <div className="relative">
                            <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                            <input 
                                type="text" name="name"
                                value={formData.name} onChange={handleChange}
                                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                placeholder="John Doe" required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                            <input 
                                type="email" name="email"
                                value={formData.email} onChange={handleChange}
                                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                placeholder="name@example.com" required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                            <input 
                                type="password" name="password"
                                value={formData.password} onChange={handleChange}
                                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                placeholder="••••••••" required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1">I am a...</label>
                        <div className="grid grid-cols-3 gap-3 mt-2">
                            {['Citizen', 'Official', 'Worker'].map(role => (
                                <button
                                    key={role} type="button"
                                    onClick={() => setFormData({ ...formData, role })}
                                    className={`py-2 px-1 text-xs font-semibold rounded-lg border-2 transition-all ${
                                        formData.role === role ? 'border-primary bg-blue-50 text-primary' : 'border-slate-100 text-slate-500 hover:bg-slate-50'
                                    }`}
                                >
                                    {role}
                                </button>
                            ))}
                        </div>
                    </div>

                    {formData.role !== 'Citizen' && (
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1">Department</label>
                            <div className="relative">
                                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                                <select 
                                    name="department" value={formData.department} onChange={handleChange}
                                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all appearance-none"
                                >
                                    <option value="drainage">Drainage</option>
                                    <option value="roads">Roads</option>
                                    <option value="electricity">Electricity</option>
                                    <option value="waste">Waste</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <button type="submit" className="w-full btn-primary py-3 mt-4">Create Account</button>
                </form>

                <p className="mt-6 text-center text-slate-500 text-sm">
                    Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Sign In</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
