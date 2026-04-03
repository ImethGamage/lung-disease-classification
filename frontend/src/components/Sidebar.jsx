import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Upload, Eye, History, Info, Activity } from 'lucide-react';

const Sidebar = () => {
    const navItems = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/predict', label: 'Prediction', icon: Upload },
        { path: '/history', label: 'History', icon: History },
        { path: '/about', label: 'Model Info', icon: Info },
    ];

    return (
        <div className="w-full md:w-64 bg-slate-900 text-white flex flex-col md:h-full shadow-2xl shrink-0">
            <div className="p-4 md:p-6 flex items-center space-x-3 border-b border-slate-700 shrink-0">
                <div className="bg-blue-500 p-2 rounded-lg">
                    <Activity size={24} className="text-white" />
                </div>
                <div>
                    <h1 className="text-xl font-bold leading-none">LungDetect</h1>
                    <span className="text-xs text-slate-400">AI Diagnostic Assistant</span>
                </div>
            </div>

            <nav className="py-3 md:py-6 px-2 md:px-4 flex flex-row md:flex-col gap-2 md:space-y-2 overflow-x-auto md:overflow-visible items-center md:items-stretch flex-1 md:flex-none max-w-full">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center space-x-2 md:space-x-3 px-3 md:px-4 py-2 md:py-3 rounded-lg transition-all duration-200 whitespace-nowrap ${isActive
                                ? 'bg-blue-600 text-white shadow-lg md:translate-x-1'
                                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                            }`
                        }
                    >
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="hidden md:block p-4 border-t border-slate-700 shrink-0">
                <div className="bg-slate-800 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-xs font-semibold uppercase text-slate-400">System Status</span>
                    </div>
                    <p className="text-sm text-slate-300">Model Loaded (DenseNet)</p>
                    <p className="text-xs text-slate-500 mt-1">GPU Acceleration: N/A</p>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
