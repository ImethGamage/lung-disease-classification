import React from 'react';
import { Shield, Database, Cpu, Layers, Activity, Search, Box, Zap, Settings, ShieldAlert } from 'lucide-react';

const About = () => {
    return (
        <div className="max-w-6xl mx-auto space-y-10 pb-12">
            
            {/* Re-added Header Block (Dark Box variant as requested) */}
            <div className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-8 lg:p-12 shadow-xl">
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-40"></div>
                <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-40"></div>
                
                <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-6">
                        <Activity size={14} /> System Architecture v2.0
                    </div>
                    <h2 className="text-4xl lg:text-5xl font-extrabold text-white tracking-tight mb-4">
                        Model & System Overview
                    </h2>
                    <p className="text-slate-300 text-lg max-w-2xl leading-relaxed">
                        An advanced multi-label detection engine fusing Squeeze-and-Excitation attention mechanisms with inter-disease correlation modeling to accurately map 7 concurrent lung pathologies.
                    </p>
                </div>
            </div>

            {/* Core Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Backbone */}
                <div className="group bg-white p-6 rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-500 ease-out"></div>
                    <div className="relative z-10">
                        <div className="bg-indigo-50 w-14 h-14 rounded-xl flex items-center justify-center mb-6 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                            <Cpu size={28} />
                        </div>
                        <h3 className="font-bold text-xl mb-3 text-slate-800">DenseNet-121</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            A densely connected convolutional backbone optimized for multi-label X-ray feature extraction. Ensures minimal vanishing gradients across deep layers.
                        </p>
                    </div>
                </div>

                {/* Squeeze & Excitation */}
                <div className="group bg-white p-6 rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-500 ease-out"></div>
                    <div className="relative z-10">
                        <div className="bg-cyan-50 w-14 h-14 rounded-xl flex items-center justify-center mb-6 text-cyan-600 group-hover:bg-cyan-600 group-hover:text-white transition-colors duration-300">
                            <Box size={28} />
                        </div>
                        <h3 className="font-bold text-xl mb-3 text-slate-800">SE Attention</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            Newly integrated Squeeze-and-Excitation Blocks dynamically recalibrate channel-wise feature responses, emphasizing globally critical patterns over noise.
                        </p>
                    </div>
                </div>

                {/* Correlation Modeling */}
                <div className="group bg-white p-6 rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-500 ease-out"></div>
                    <div className="relative z-10">
                        <div className="bg-purple-50 w-14 h-14 rounded-xl flex items-center justify-center mb-6 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors duration-300">
                            <Layers size={28} />
                        </div>
                        <h3 className="font-bold text-xl mb-3 text-slate-800">Correlation Layer</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            A differentiable label correlation matrix captures complex co-occurrence probabilities among overlapping diseases using advanced tanh activations and alpha scaling.
                        </p>
                    </div>
                </div>

                {/* Explainability */}
                <div className="group bg-white p-6 rounded-2xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-500 ease-out"></div>
                    <div className="relative z-10">
                        <div className="bg-emerald-50 w-14 h-14 rounded-xl flex items-center justify-center mb-6 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                            <Search size={28} />
                        </div>
                        <h3 className="font-bold text-xl mb-3 text-slate-800">Grad-CAM XAI</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">
                            Transparent Gradient-weighted Class Activation Mapping traces probabilities back to the precise pixels influencing the decision.
                        </p>
                    </div>
                </div>
            </div>

            {/* Methodology & Training Profile */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-gradient-to-br from-white to-slate-50 p-8 border border-slate-100 rounded-3xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)]">
                    <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                        <Shield className="text-indigo-500" /> Training Methodology
                    </h3>
                    <div className="space-y-4">
                        <div className="flex gap-4 items-start pb-4 border-b border-slate-100">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 shadow-inner">1</div>
                            <div>
                                <h4 className="font-semibold text-slate-800 text-lg flex items-center gap-2">Label Smoothing Formulation</h4>
                                <p className="text-sm text-slate-500 mt-1">Replaces harsh binary targets with smoothed BCE (Binary Cross-Entropy) boundaries to prevent model overconfidence and extreme gradient saturation across overlapping diseases.</p>
                            </div>
                        </div>
                        <div className="flex gap-4 items-start pb-4 border-b border-slate-100">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 shadow-inner">2</div>
                            <div>
                                <h4 className="font-semibold text-slate-800 text-lg flex items-center gap-2">Dataset & Augmentation</h4>
                                <p className="text-sm text-slate-500 mt-1">Trained on ~17,000 augmented X-rays (NIH filtered subset) using heavy rotational & horizontal transform matrices to guarantee broad structural invariance.</p>
                            </div>
                        </div>
                        <div className="flex gap-4 items-start pb-4 border-b border-slate-100">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 shadow-inner">3</div>
                            <div>
                                <h4 className="font-semibold text-slate-800 text-lg flex items-center gap-2">Adaptive Optimization</h4>
                                <p className="text-sm text-slate-500 mt-1">Utilizes the <strong>Adam Optimizer</strong> (lr=2e-5) to provide adaptive gradient optimization during heavy sparse tensor matrix resolutions.</p>
                            </div>
                        </div>
                        <div className="flex gap-4 items-start pb-4 border-b border-slate-100">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 shadow-inner">4</div>
                            <div>
                                <h4 className="font-semibold text-slate-800 text-lg flex items-center gap-2">Cosine Annealing LR</h4>
                                <p className="text-sm text-slate-500 mt-1">Implemented a <strong>Cosine Annealing LR Scheduler</strong> specifically to gradually and robustly step the learning rate to radially improve convergence stability.</p>
                            </div>
                        </div>
                        <div className="flex gap-4 items-start">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 shadow-inner">5</div>
                            <div>
                                <h4 className="font-semibold text-slate-800 text-lg flex items-center gap-2">Gradient Clipping</h4>
                                <p className="text-sm text-slate-500 mt-1">Forced <strong>Gradient Clipping</strong> (norm=1.0) strictly prevents cascading unstable gradients from exploding during early epochs of parameter tuning.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-800 text-white p-8 border border-slate-700 rounded-3xl shadow-xl flex flex-col h-full">
                    <div>
                        <div className="bg-slate-700 w-12 h-12 rounded-xl flex items-center justify-center text-slate-300 mb-6 shadow-inner">
                            <Database size={24} />
                        </div>
                        <h3 className="text-2xl font-bold mb-4 text-white">Ablation Profiler</h3>
                        <p className="text-slate-400 text-sm leading-relaxed mb-6">
                            Architected using robust ablation study configurations comparing standard parameter counts vs. attention-fortified layers.
                        </p>
                    </div>
                    
                    <div className="space-y-4 mt-auto">
                        <div className="flex justify-between items-center text-sm border-b border-slate-700 pb-3">
                            <span className="text-slate-400 font-medium">Backbone Network</span>
                            <span className="font-mono font-medium text-slate-200 bg-slate-700 px-2 py-1 rounded">DenseNet121</span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-b border-slate-700 pb-3">
                            <span className="text-slate-400 font-medium">Output Dimension</span>
                            <span className="font-mono text-cyan-300 font-bold bg-cyan-900/30 border border-cyan-800 px-2 py-1 rounded">7 Labels</span>
                        </div>
                        <div className="flex justify-between items-center text-sm border-b border-slate-700 pb-3">
                            <span className="text-slate-400 font-medium">Spatial Attention</span>
                            <span className="font-mono font-medium text-slate-200 bg-slate-700 px-2 py-1 rounded">SE-Block Module</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-400 font-medium">Correlation Space</span>
                            <span className="font-mono font-medium text-slate-200 bg-slate-700 px-2 py-1 rounded">Tanh + &alpha; Scale</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default About;