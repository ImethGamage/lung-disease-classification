import React, { useState } from 'react';
import axios from 'axios';
import { Upload, X, RefreshCw } from 'lucide-react';

const Explainability = () => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [heatmap, setHeatmap] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedDisease, setSelectedDisease] = useState('Pneumonia');

    const diseases = [
        "Atelectasis", "Effusion", "Infiltration", "Mass",
        "Nodule", "Pneumonia", "Pneumothorax"
    ];

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
            setHeatmap(null);
        }
    };

    const generateHeatmap = async () => {
        if (!file) return;

        setLoading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post(`/api/gradcam?label=${selectedDisease}`, formData, {
                responseType: 'blob'
            });
            const imageUrl = URL.createObjectURL(response.data);
            setHeatmap(imageUrl);
        } catch (err) {
            console.error("Error generating heatmap", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-800">Explainable AI (Grad-CAM)</h2>
                <p className="text-slate-500">Visualize model attention for specific diseases.</p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex flex-col md:flex-row gap-6 mb-6">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Select Chest X-ray</label>
                        <div className="flex items-center gap-4">
                            <label className="flex-1 cursor-pointer bg-slate-50 border border-slate-300 rounded-lg px-4 py-2 hover:bg-slate-100 text-slate-600 text-center">
                                {file ? file.name : 'Choose File'}
                                <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                            </label>
                            {file && (
                                <button onClick={() => { setFile(null); setPreview(null); setHeatmap(null); }} className="text-red-500 hover:text-red-700">
                                    <X size={20} />
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Target Disease</label>
                        <select
                            value={selectedDisease}
                            onChange={(e) => setSelectedDisease(e.target.value)}
                            className="w-full border border-slate-300 rounded-lg px-4 py-2 bg-white"
                        >
                            {diseases.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={generateHeatmap}
                            disabled={!file || loading}
                            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {loading && <RefreshCw className="animate-spin" size={16} />}
                            Generate CAM
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <h4 className="font-semibold text-slate-700 text-center">Original Image</h4>
                        <div className="bg-slate-900 rounded-xl h-[400px] flex items-center justify-center overflow-hidden">
                            {preview ? (
                                <img src={preview} alt="Original" className="max-h-full max-w-full object-contain" />
                            ) : (
                                <span className="text-slate-500">No Image Selected</span>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <h4 className="font-semibold text-slate-700 text-center">Grad-CAM Heatmap</h4>
                        <div className="bg-slate-900 rounded-xl h-[400px] flex items-center justify-center overflow-hidden relative">
                            {heatmap ? (
                                <img src={heatmap} alt="Heatmap" className="max-h-full max-w-full object-contain" />
                            ) : (
                                <span className="text-slate-500">Generate Heatmap to view</span>
                            )}

                            {/* Legend Overlay */}
                            <div className="absolute bottom-4 right-4 bg-white/90 p-2 rounded text-xs">
                                <div className="flex items-center gap-2 mb-1">
                                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                    <span>High Attention</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                    <span>Low Attention</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Explainability;
