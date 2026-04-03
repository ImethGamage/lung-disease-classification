import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Users, FileText, CheckCircle, Info } from 'lucide-react';

const iconMap = {
    "FileText": FileText,
    "Activity": Activity,
    "CheckCircle": CheckCircle,
    "Users": Users
};

const Dashboard = () => {
    const [stats, setStats] = useState([
        { label: 'Total Scans', value: '...', icon: 'FileText', color: 'bg-blue-500' },
        { label: 'Diseases Supported', value: '07', icon: 'Activity', color: 'bg-purple-500' },
        { label: 'Model Status', value: 'Active', icon: 'CheckCircle', color: 'bg-green-500' },

    ]);
    const [recentActivity, setRecentActivity] = useState([]);

    useEffect(() => {
        axios.get('/api/dashboard-stats')
            .then(res => {
                setStats(res.data.stats);
                setRecentActivity(res.data.recentActivity);
            })
            .catch(err => console.error("Failed to fetch dashboard stats:", err));
    }, []);

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-800">Dashboard</h2>
                <p className="text-slate-500">Overview of system performance and recent analysis.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.slice(0, 3).map((stat, index) => {
                    const IconComponent = iconMap[stat.icon] || Info;
                    return (
                        <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
                            <div className={`${stat.color} p-4 rounded-lg text-white`}>
                                <IconComponent size={24} />
                            </div>
                            <div>
                                <p className="text-slate-500 text-sm">{stat.label}</p>
                                <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h3 className="text-xl font-bold text-slate-800">Recent Predictions</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-500 text-sm uppercase">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Scan ID</th>
                                <th className="px-6 py-4 font-semibold">Date</th>
                                <th className="px-6 py-4 font-semibold">Prediction</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {recentActivity.length > 0 ? recentActivity.map((item, index) => (
                                <tr key={index} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-900">#{item.id}</td>
                                    <td className="px-6 py-4 text-slate-500">{item.date}</td>
                                    <td className="px-6 py-4 text-slate-700">{item.result}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${item.status === 'Normal' ? 'bg-green-100 text-green-700' :
                                            item.status === 'High Risk' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {item.status}
                                        </span>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="px-6 py-4 text-center text-slate-500">No recent activity detected.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
