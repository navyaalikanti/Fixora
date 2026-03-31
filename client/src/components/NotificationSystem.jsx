import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Bell, X } from 'lucide-react';

const NotificationSystem = ({ userId }) => {
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (!userId) return;
        const socket = io('http://localhost:5001');
        
        socket.emit('join', userId);

        socket.on('new-issue', (data) => {
            addNotification(`New issue reported: ${data.title}`);
        });

        socket.on('task-assigned', (data) => {
            addNotification(`You have a new task assigned: ${data.title}`);
        });

        socket.on('issue-resolved', (data) => {
            addNotification(`Your reported issue "${data.title}" has been resolved!`);
        });

        return () => socket.disconnect();
    }, [userId]);

    const addNotification = (message) => {
        const id = Date.now();
        setNotifications(prev => [...prev, { id, message }]);
        setTimeout(() => removeNotification(id), 5001);
    };

    const removeNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <div className="fixed bottom-6 right-6 z-[1000] space-y-3 pointer-events-none">
            {notifications.map(n => (
                <div key={n.id} className="bg-white border-l-4 border-primary p-4 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-right-10 duration-500 pointer-events-auto max-w-sm">
                    <div className="bg-blue-50 p-2 rounded-full">
                        <Bell className="w-5 h-5 text-primary" />
                    </div>
                    <p className="text-sm font-semibold text-slate-700 flex-1">{n.message}</p>
                    <button onClick={() => removeNotification(n.id)} className="text-slate-300 hover:text-slate-500">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            ))}
        </div>
    );
};

export default NotificationSystem;
