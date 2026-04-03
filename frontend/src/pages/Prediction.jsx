import React, { useState } from 'react';
import axios from 'axios';
import html2pdf from 'html2pdf.js';
import { Upload, X, AlertCircle, Activity, ArrowRight, Settings, Image as ImageIcon, Download } from 'lucide-react';

const Prediction = () => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [predictions, setPredictions] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // New State for Model Selection
    const [modelType, setModelType] = useState("raw");

    // Drag and Drop State
    const [isDragging, setIsDragging] = useState(false);

    // Explainability State
    const [heatmaps, setHeatmaps] = useState([]);

    // Demo Image paths mapped from the generator script
    const demoImages = [
        { path: "/demo/No_Disease_00000293_000.png", label: "No Disease" },
        { path: "/demo/Atelectasis_00005172_002.png", label: "Atelectasis" },
        { path: "/demo/Nodule_00007501_000.png", label: "Nodule" },
        { path: "/demo/Pneumothorax_00001724_002.png", label: "Pneumothorax" },
        { path: "/demo/Pneumonia_Infiltration_00017698_015.png", label: "Pneumonia, Infiltration" },
        { path: "/demo/Nodule_Mass_00009889_022.png", label: "Nodule, Mass" },
        { path: "/demo/Infiltration_Pneumothorax_00013310_059.png", label: "Infiltration, Pneumothorax" },
        { path: "/demo/Effusion_Pneumothorax_00004413_001.png", label: "Effusion, Pneumothorax" },
        { path: "/demo/Effusion_Nodule_Mass_00010954_000.png", label: "Effusion, Nodule, Mass" },
        { path: "/demo/Effusion_Infiltration_Atelectasis_00021209_000.png", label: "Effusion, Infiltration, Atelectasis" }
    ];

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) processFile(selectedFile);
    };

    const processFile = (selectedFile) => {
        setFile(selectedFile);
        setPreview(URL.createObjectURL(selectedFile));
        setPredictions(null);
        setHeatmaps([]);
        setError(null);
    };

    // Drag and Drop Handlers
    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processFile(e.dataTransfer.files[0]);
        }
    };

    // Demo Image Click Handler
    const handleDemoClick = async (demoPath) => {
        try {
            // Fetch the image as a blob
            const response = await fetch(demoPath);
            const blob = await response.blob();
            // Create a File object from the blob so it's treated same as upload
            const demoFile = new File([blob], demoPath.split('/').pop(), { type: blob.type });
            processFile(demoFile);
        } catch (err) {
            console.error("Failed to load demo image:", err);
            setError("Failed to load demo image.");
        }
    };

    const handlePredict = async () => {
        if (!file) return;

        setLoading(true);
        setError(null);
        setHeatmaps([]);

        const formData = new FormData();
        formData.append('file', file);

        try {
            // 1. Get Predictions based on selected model
            const endpoint = modelType === 'raw' ? '/api/predict-raw' : '/api/predict-improved';

            const response = await axios.post(endpoint, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const { predictions: preds, detected } = response.data;
            setPredictions(preds);

            // 2. Auto-Generate Grad-CAM ONLY if Improved model is selected
            if (modelType === 'improved' && detected && detected.length > 0) {
                const validLabels = detected.filter(label => label !== 'No Finding' && label !== 'Invalid Chest X-ray Image');

                if (validLabels.length > 0) {
                    const heatmapResults = [];
                    for (const label of validLabels) {
                        const diseaseObj = preds.find(p => p.label === label);
                        if (diseaseObj) {
                            try {
                                const camResponse = await axios.post(`/api/gradcam-improved?label=${label}`, formData, {
                                    responseType: 'blob'
                                });
                                heatmapResults.push({
                                    disease: diseaseObj,
                                    url: URL.createObjectURL(camResponse.data)
                                });
                            } catch (camErr) {
                                console.error(`Auto Grad-CAM failed for ${label}`, camErr);
                            }
                        }
                    }
                    setHeatmaps(heatmapResults);
                }
            }

        } catch (err) {
            console.error(err);
            setError(`Failed to process image using ${modelType} model. Please ensure backend is running.`);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadReport = () => {
        const element = document.getElementById('report-content');

        // Hide UI buttons temporarily for cleaner PDF
        const buttonsToHide = element.querySelectorAll('.no-print');
        buttonsToHide.forEach(btn => btn.style.display = 'none');

        const opt = {
            margin: 0.4,
            filename: `XRay_Report_${new Date().getTime()}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        html2pdf().set(opt).from(element).save().then(() => {
            // Restore UI buttons
            buttonsToHide.forEach(btn => btn.style.display = '');
        });
    };

    return (
        <div id="report-content" className="space-y-8 pb-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">Upload & Prediction</h2>
                    <p className="text-slate-500">Analyze Chest X-rays for disease detection.</p>
                </div>
            </div>

            {/* DEMO GRID SECTION */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 no-print">
                <div className="flex items-center space-x-2 mb-4">
                    <ImageIcon size={20} className="text-indigo-500" />
                    <h3 className="text-lg font-semibold text-slate-800">Quick Demo Samples</h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {demoImages.map((demo, index) => (
                        <div
                            key={index}
                            onClick={() => handleDemoClick(demo.path)}
                            title={demo.label}
                            className="aspect-square bg-slate-100 rounded-lg overflow-hidden border-2 border-transparent hover:border-indigo-400 cursor-pointer transition-all hover:shadow-md group relative"
                        >
                            <img
                                src={demo.path}
                                alt={demo.label}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 opacity-80 group-hover:opacity-100"
                                onError={(e) => { e.target.src = 'https://via.placeholder.com/150?text=No+Demo+Image'; }}
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                                <span className="text-white text-[10px] sm:text-xs font-medium line-clamp-2 leading-tight">{demo.label}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* MODEL SELECTION TABS */}
            <div className="flex justify-center no-print">
                <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-full border border-slate-200 shadow-sm">
                    <button
                        onClick={() => { setModelType("raw"); setPredictions(null); setHeatmaps([]); }}
                        className={`flex items-center space-x-2 px-6 py-2 rounded-full font-medium text-sm transition-all duration-200 ${modelType === "raw"
                            ? "bg-white text-blue-700 shadow-sm border border-slate-200"
                            : "text-slate-600 hover:text-slate-800 hover:bg-slate-200/50"
                            }`}
                    >
                        <Settings size={18} className={modelType === "raw" ? "text-blue-600" : "text-slate-400"} />
                        <span>Baseline Model</span>
                    </button>
                    <button
                        onClick={() => { setModelType("improved"); setPredictions(null); setHeatmaps([]); }}
                        className={`flex items-center space-x-2 px-6 py-2 rounded-full font-medium text-sm transition-all duration-200 ${modelType === "improved"
                            ? "bg-white text-indigo-700 shadow-sm border border-slate-200"
                            : "text-slate-600 hover:text-slate-800 hover:bg-slate-200/50"
                            }`}
                    >
                        <Activity size={18} className={modelType === "improved" ? "text-indigo-600" : "text-slate-400"} />
                        <span>Improved Model</span>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Upload Section */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-slate-800">Input Image</h3>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-500">
                            Using: {modelType === 'raw' ? 'Baseline Model' : 'Improved Model'}
                        </span>
                    </div>

                    <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all h-[400px] ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
                            }`}
                    >
                        {preview ? (
                            <div className="relative w-full h-full flex items-center justify-center">
                                <img src={preview} alt="Preview" className="max-h-full max-w-full rounded-lg shadow-md object-contain" />
                                <button
                                    onClick={(e) => { e.stopPropagation(); setFile(null); setPreview(null); setPredictions(null); setHeatmaps([]); }}
                                    className="no-print absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors shadow-sm"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        ) : (
                            <>
                                <Upload size={48} className={isDragging ? 'text-indigo-500 mb-4 scale-110 transition-transform' : 'text-slate-400 mb-4'} />
                                <p className="text-slate-600 font-medium">
                                    {isDragging ? 'Drop image here!' : 'Drag & Drop X-ray image here'}
                                </p>
                                <p className="text-slate-400 text-sm mt-2">Supports PNG, JPG</p>
                                <label className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-colors shadow-sm">
                                    Browse Files
                                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                                </label>
                            </>
                        )}
                    </div>

                    <button
                        onClick={handlePredict}
                        disabled={!file || loading}
                        className={`no-print w-full mt-6 py-3 rounded-lg font-bold text-white transition-all ${!file || loading
                            ? 'bg-slate-300 cursor-not-allowed'
                            : modelType === 'raw'
                                ? 'bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-blue-200'
                                : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg hover:shadow-indigo-200'
                            }`}
                    >
                        {loading ? 'Analyzing...' : `Analyze via ${modelType === 'raw' ? 'Baseline' : 'Improved'} Model`}
                    </button>

                    {error && (
                        <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg flex items-center space-x-2">
                            <AlertCircle size={20} />
                            <span>{error}</span>
                        </div>
                    )}
                </div>

                {/* Results Section */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-slate-800">Analysis Results</h3>
                        {predictions && (
                            <button
                                onClick={handleDownloadReport}
                                className="no-print flex items-center space-x-2 text-sm bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors font-semibold"
                            >
                                <Download size={16} />
                                <span>Download PDF</span>
                            </button>
                        )}
                    </div>

                    {!predictions ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 min-h-[300px]">
                            <Activity size={48} className="mb-4 opacity-50" />
                            <p>Results will appear here after analysis</p>
                        </div>
                    ) : (
                        <div className="space-y-4 overflow-y-auto pr-2">
                            {predictions.length > 0 && predictions[0].label === 'Invalid Chest X-ray Image' ? (
                                <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3 mb-4">
                                    <AlertCircle size={24} className="text-red-600 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="font-bold text-base text-red-800">Invalid Image Detected</h4>
                                        <p className="text-sm mt-1 text-red-700">The uploaded image does not appear to be a valid chest X-ray (detected generic photo, non-grayscale, very low contrast, or solid color). Please upload a clear medical chest X-ray image for accurate analysis.</p>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {/* Co-occurrence Warning Banner (FR04) */}
                                    {predictions && predictions.filter(p => p.score >= (p.threshold || 0.5) && p.label !== 'No Finding').length > 1 && (
                                        <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start space-x-3 mb-4">
                                            <AlertCircle size={20} className="text-orange-600 flex-shrink-0 mt-0.5" />
                                            <div>
                                                <h4 className="font-bold text-sm text-orange-800">Co-occurrence Detected</h4>
                                                <p className="text-xs mt-1 text-orange-700">Multiple pathological conditions have been flagged passing the detection threshold. Comprehensive medical review is strongly advised.</p>
                                            </div>
                                        </div>
                                    )}

                                    {predictions.map((pred, index) => (
                                        <div key={index} className="group mb-4">
                                            <div className="flex justify-between mb-1">
                                                <span className={`font-medium ${pred.label === 'No Finding' ? 'text-green-600 font-bold' : 'text-slate-700'}`}>
                                                    {pred.label}
                                                </span>
                                                <span className="text-slate-500 font-mono">{(pred.score * 100).toFixed(1)}%</span>
                                            </div>
                                            <div className="w-full bg-slate-100 rounded-full h-2.5">
                                                <div
                                                    className={`h-2.5 rounded-full transition-all duration-1000 ease-out ${pred.label === 'No Finding' ? 'bg-green-500' :
                                                        pred.score >= (pred.threshold || 0.5) ? 'bg-red-500' : 'bg-blue-500'
                                                        }`}
                                                    style={{ width: `${pred.score * 100}%` }}
                                                ></div>
                                            </div>
                                            {pred.label === 'No Finding' && (
                                                <p className="text-xs text-green-600 mt-1 font-medium">
                                                    ✓ No pathological findings detected
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                    {modelType === 'raw' && predictions && (
                                        <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-100 text-sm text-slate-500 flex items-start space-x-2">
                                            <Activity size={16} className="mt-0.5 text-slate-400 flex-shrink-0" />
                                            <p>The Baseline Model uses a fixed 50% threshold and does not support Grad-CAM visualization. Switch to the Improved Model for explainability.</p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Explicit Explainability Section (Only active for Improved Model) */}
            {modelType === 'improved' && heatmaps.length > 0 && (
                <div className="space-y-8">
                    {heatmaps.map((hm, index) => (
                        <div key={index} className="bg-white p-8 rounded-xl shadow-md border border-slate-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center space-x-3 mb-6">
                                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                                    <Activity size={24} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-slate-800">Explainability (Grad-CAM) - {hm.disease.label}</h3>
                                    <p className="text-slate-500">
                                        Visualizing regions associated with <span className="font-bold text-slate-800">{hm.disease.label}</span> ({(hm.disease.score * 100).toFixed(1)}%)
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Original */}
                                <div className="space-y-3">
                                    <h4 className="font-semibold text-slate-700 text-center border-b pb-2">Original Chest X-ray</h4>
                                    <div className="bg-slate-900 rounded-xl h-[500px] flex items-center justify-center overflow-hidden">
                                        <img src={preview} alt="Original X-ray" className="max-h-full max-w-full object-contain" />
                                    </div>
                                </div>

                                {/* Heatmap */}
                                <div className="space-y-3">
                                    <h4 className="font-semibold text-slate-700 text-center border-b pb-2 flex items-center justify-center gap-2">
                                        <span>Model Attention Heatmap</span>
                                        {index === 0 && <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">Top Prediction</span>}
                                    </h4>
                                    <div className="bg-slate-900 rounded-xl h-[500px] flex items-center justify-center overflow-hidden relative">
                                        <img src={hm.url} alt={`Grad-CAM Heatmap ${hm.disease.label}`} className="max-h-full max-w-full object-contain" />

                                        <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                                            <div className="bg-black/70 backdrop-blur-sm text-white text-xs px-4 py-2 rounded-full flex items-center space-x-4">
                                                <div className="flex items-center space-x-1">
                                                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                                    <span>High Attention</span>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                                    <span>Low Attention</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Prediction;
