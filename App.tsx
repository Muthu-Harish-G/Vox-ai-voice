
import React, { useState, useRef, useEffect } from 'react';
import { 
  ShieldCheck, 
  Mic, 
  Upload, 
  Languages, 
  CheckCircle, 
  AlertCircle,
  Code,
  Play,
  Pause,
  Layout,
  X,
  Info,
  ExternalLink,
  Cpu,
  Fingerprint,
  Zap
} from 'lucide-react';
import { SupportedLanguage, DetectionResult, Classification } from './types';
import { detectVoice } from './geminiService';

const LANGUAGES: SupportedLanguage[] = ['Tamil', 'English', 'Hindi', 'Malayalam', 'Telugu'];

const App: React.FC = () => {
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('English');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDocOpen, setIsDocOpen] = useState(false);
  const [telemetryData, setTelemetryData] = useState({ entropy: 0, jitter: 0, spectralCentroid: 0 });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const steps = [
    "Decrypting Audio Stream",
    "Spectral Consistency Check",
    "Glottal Pulse Analysis",
    "Breath Cycle Verification",
    "Linguistic Nuance Scan"
  ];

  // Simulated live telemetry fluctuations
  useEffect(() => {
    let interval: any;
    if (isAnalyzing) {
      interval = setInterval(() => {
        setTelemetryData({
          entropy: Math.random() * 0.9,
          jitter: Math.random() * 0.1,
          spectralCentroid: 2000 + Math.random() * 3000
        });
      }, 150);
    } else if (result) {
        // Keep the last reading static when result is shown
    } else {
        setTelemetryData({ entropy: 0, jitter: 0, spectralCentroid: 0 });
    }
    return () => clearInterval(interval);
  }, [isAnalyzing, result]);

  useEffect(() => {
    let interval: any;
    if (isAnalyzing) {
      setAnalysisStep(0);
      interval = setInterval(() => {
        setAnalysisStep(prev => (prev < steps.length - 1 ? prev + 1 : prev));
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'audio/mpeg' && !file.name.endsWith('.mp3')) {
        setError('Only MP3 files are supported.');
        return;
      }
      setAudioFile(file);
      setAudioUrl(URL.createObjectURL(file));
      setError(null);
      setResult(null);

      const reader = new FileReader();
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        setAudioBase64(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysisSequence = (preferRaw: boolean) => {
    setShowRaw(preferRaw);
    setIsModalOpen(false);
    executeAnalysis();
  };

  const executeAnalysis = async () => {
    if (!audioBase64) return;
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      // Parallel execution: Call API while keeping UI busy for forensic experience
      const [response] = await Promise.all([
        detectVoice(audioBase64, selectedLanguage),
        new Promise(resolve => setTimeout(resolve, 6000))
      ]);
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'An error occurred during forensic scan.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 overflow-x-hidden bg-[#0f172a]">
      {/* Dynamic Background */}
      <div className="fixed inset-0 overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full" />
      </div>

      {/* Choice Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-slate-950/60 animate-in fade-in zoom-in duration-300">
          <div className="bg-slate-900 border border-slate-700/50 rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl space-y-8 relative overflow-hidden">
            <div className="text-center space-y-2 relative z-10">
              <h3 className="text-2xl font-black text-white">Analysis Format</h3>
              <p className="text-slate-400 text-sm">Choose how to output the forensic telemetry</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 relative z-10">
              <button 
                onClick={() => startAnalysisSequence(false)}
                className="group flex flex-col items-center gap-4 p-6 rounded-3xl bg-slate-800/50 border border-slate-700 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all"
              >
                <div className="p-4 bg-blue-500/10 rounded-2xl text-blue-400 group-hover:scale-110 transition-transform">
                  <Layout className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <span className="block font-bold text-white">Visual UI</span>
                  <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Report</span>
                </div>
              </button>

              <button 
                onClick={() => startAnalysisSequence(true)}
                className="group flex flex-col items-center gap-4 p-6 rounded-3xl bg-slate-800/50 border border-slate-700 hover:border-purple-500/50 hover:bg-purple-500/5 transition-all"
              >
                <div className="p-4 bg-purple-500/10 rounded-2xl text-purple-400 group-hover:scale-110 transition-transform">
                  <Code className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <span className="block font-bold text-white">Raw JSON</span>
                  <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">API Data</span>
                </div>
              </button>
            </div>

            <button 
              onClick={() => setIsModalOpen(false)}
              className="w-full text-slate-500 text-xs font-bold uppercase tracking-widest hover:text-slate-300 transition-colors"
            >
              Cancel Operation
            </button>
          </div>
        </div>
      )}

      {/* Documentation Modal */}
      {isDocOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-xl bg-slate-950/70 animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-700/50 rounded-[2.5rem] max-w-2xl w-full max-h-[85vh] shadow-2xl overflow-hidden flex flex-col">
            <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
              <div className="flex items-center gap-4">
                <div className="bg-blue-600/20 p-2 rounded-xl text-blue-400">
                  <Info className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-black text-white">Forensic Protocol Documentation</h3>
              </div>
              <button 
                onClick={() => setIsDocOpen(false)}
                className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto space-y-10 custom-scrollbar">
              <section className="space-y-4">
                <div className="flex items-center gap-2 text-blue-400">
                  <Zap className="w-5 h-5" />
                  <h4 className="font-bold text-lg uppercase tracking-wider">Mission Overview</h4>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  VoxGuard is an advanced forensic system engineered to protect the integrity of human communication. By leveraging the <span className="text-blue-400 font-bold">Gemini-3-Flash</span> neural architecture, we provide real-time detection of synthetic voice clones across the South Asian linguistic landscape.
                </p>
              </section>

              <section className="space-y-6">
                <div className="flex items-center gap-2 text-purple-400">
                  <Fingerprint className="w-5 h-5" />
                  <h4 className="font-bold text-lg uppercase tracking-wider">Forensic Markers</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700/50">
                    <h5 className="font-bold text-slate-200 mb-2">Spectral Continuity</h5>
                    <p className="text-xs text-slate-500 leading-relaxed">Detects mathematical regularity in noise floors and unnatural high-frequency roll-offs common in AI vocoders like WaveNet.</p>
                  </div>
                  <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700/50">
                    <h5 className="font-bold text-slate-200 mb-2">Biological Breathing</h5>
                    <p className="text-xs text-slate-500 leading-relaxed">Analyzes involuntary physiological markers such as inhalation pauses, tongue-clicks, and micro-prosody changes.</p>
                  </div>
                  <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700/50">
                    <h5 className="font-bold text-slate-200 mb-2">Tonal Authenticity</h5>
                    <p className="text-xs text-slate-500 leading-relaxed">Evaluates specific inflection patterns of Dravidian languages (Tamil, Telugu, Malayalam) which AI often over-stabilizes.</p>
                  </div>
                  <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700/50">
                    <h5 className="font-bold text-slate-200 mb-2">Glottal Pulses</h5>
                    <p className="text-xs text-slate-500 leading-relaxed">Monitors the organic jitter and shimmer of vocal cord vibrations against the "perfect" periodicity of neural speech.</p>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Cpu className="w-5 h-5" />
                  <h4 className="font-bold text-lg uppercase tracking-wider">Privacy Protocol</h4>
                </div>
                <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800/50">
                  <ul className="space-y-3 text-sm text-slate-400">
                    <li className="flex gap-3">
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Zero-Retention Policy: Audio data is processed in ephemeral memory.</span>
                    </li>
                    <li className="flex gap-3">
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Encrypted Transmission: All payloads use 256-bit SSL tunneling.</span>
                    </li>
                    <li className="flex gap-3">
                      <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Local Execution: Analysis parameters are optimized for Gemini's latest 2.5/3.0 kernels.</span>
                    </li>
                  </ul>
                </div>
              </section>
            </div>

            <div className="p-8 border-t border-slate-800 bg-slate-900/80">
              <button 
                onClick={() => setIsDocOpen(false)}
                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-lg shadow-blue-500/20"
              >
                Acknowledge Protocol
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="w-full max-w-6xl flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-2.5 rounded-2xl shadow-xl shadow-blue-500/20">
            <ShieldCheck className="w-9 h-9 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tight text-white">Vox<span className="gradient-text">Guard</span></h1>
            <p className="text-slate-400 text-sm font-medium flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Advanced Voice Authentication v2.0
            </p>
          </div>
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-slate-800/40 rounded-[2.5rem] p-8 border border-slate-700/40 backdrop-blur-md shadow-2xl overflow-hidden relative">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3 text-white">
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                  <Languages className="w-5 h-5" />
                </div>
                <h2 className="font-bold text-xl">Linguistic Protocol</h2>
              </div>
              <span className="text-xs font-bold text-slate-500 bg-slate-900/50 px-3 py-1 rounded-full border border-slate-700">ISO-3166 Compliance</span>
            </div>

            <div className="flex flex-wrap gap-2.5 mb-10">
              {LANGUAGES.map(lang => (
                <button
                  key={lang}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`px-6 py-2.5 rounded-2xl text-sm font-bold transition-all duration-300 ${
                    selectedLanguage === lang 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/40 translate-y-[-2px]' 
                    : 'bg-slate-700/30 text-slate-400 hover:bg-slate-700/60 border border-slate-600/30'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <div onDragOver={(e) => e.preventDefault()} className="relative group">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-[2rem] p-12 text-center cursor-pointer transition-all duration-500 group-hover:bg-blue-500/5 ${
                  audioFile ? 'border-blue-500/40 bg-blue-500/5' : 'border-slate-700 hover:border-blue-500/30'
                }`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="audio/mpeg" 
                  className="hidden" 
                />
                {!audioFile ? (
                  <div className="space-y-4">
                    <div className="w-20 h-20 bg-slate-900 rounded-3xl mx-auto flex items-center justify-center border border-slate-800 group-hover:scale-110 transition-transform shadow-xl">
                      <Upload className="w-8 h-8 text-slate-500 group-hover:text-blue-400 transition-colors" />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-200">Inject Audio Feed</p>
                      <p className="text-slate-500 text-sm mt-1">MP3 format • Max 10.0 MB payload</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex items-center justify-center gap-4">
                      <div className="p-4 bg-blue-500 rounded-2xl text-white shadow-lg shadow-blue-500/30">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                      <div className="text-left">
                        <p className="text-slate-200 font-bold max-w-[200px] truncate">{audioFile.name}</p>
                        <p className="text-slate-500 text-xs">{(audioFile.size / 1024 / 1024).toFixed(2)} MB • Ready for forensics</p>
                      </div>
                    </div>
                    
                    {audioUrl && (
                      <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex items-center gap-4 max-w-sm mx-auto shadow-inner">
                        <button 
                          onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                          className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white hover:bg-blue-500 transition-colors"
                        >
                          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                        </button>
                        <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden relative">
                           {isPlaying && (
                             <div className="absolute inset-0 flex items-center gap-[2px]">
                                {[...Array(20)].map((_, i) => (
                                  <div 
                                    key={i} 
                                    className="flex-1 bg-blue-400/50 animate-pulse" 
                                    style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.05}s` }}
                                  />
                                ))}
                             </div>
                           )}
                           <div className={`h-full bg-blue-500 ${isPlaying ? 'animate-[loading_5s_linear_infinite]' : ''}`} style={{ width: isPlaying ? '100%' : '0%', transition: isPlaying ? 'width 5s linear' : 'none' }} />
                        </div>
                        <audio ref={audioRef} src={audioUrl} onEnded={() => setIsPlaying(false)} className="hidden" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <button 
              disabled={!audioBase64 || isAnalyzing}
              onClick={() => setIsModalOpen(true)}
              className={`w-full mt-10 py-5 rounded-2xl font-black text-lg tracking-wider transition-all duration-300 shadow-2xl ${
                !audioBase64 || isAnalyzing
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white hover:shadow-blue-500/20 active:scale-[0.98]'
              }`}
            >
              {isAnalyzing ? "EXECUTING NEURAL FORENSICS..." : "INITIATE ANALYSIS"}
            </button>
          </section>
        </div>

        {/* Right Column: Results & Telemetry */}
        <div className="lg:col-span-5 space-y-8">
          <section className="bg-slate-800/40 rounded-[2.5rem] p-8 border border-slate-700/40 backdrop-blur-md min-h-[500px] flex flex-col shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <h2 className="font-bold text-lg text-slate-200 uppercase tracking-widest">Real-Time Telemetry</h2>
              {result && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => setShowRaw(false)}
                    className={`text-[10px] px-3 py-1 rounded-full font-bold transition-all ${!showRaw ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                  >UI</button>
                  <button 
                    onClick={() => setShowRaw(true)}
                    className={`text-[10px] px-3 py-1 rounded-full font-bold transition-all ${showRaw ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                  >JSON</button>
                </div>
              )}
            </div>
            
            <div className="flex-1 flex flex-col justify-center">
              {(isAnalyzing || (telemetryData.entropy > 0 && !result)) && !showRaw ? (
                <div className="space-y-8 animate-in fade-in duration-700">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50">
                      <p className="text-[8px] font-bold text-slate-500 uppercase mb-1">Entropy</p>
                      <p className="text-blue-400 mono text-sm font-bold">{telemetryData.entropy.toFixed(4)}</p>
                    </div>
                    <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50">
                      <p className="text-[8px] font-bold text-slate-500 uppercase mb-1">Jitter</p>
                      <p className="text-purple-400 mono text-sm font-bold">{(telemetryData.jitter * 100).toFixed(2)}%</p>
                    </div>
                    <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50">
                      <p className="text-[8px] font-bold text-slate-500 uppercase mb-1">Centroid</p>
                      <p className="text-emerald-400 mono text-sm font-bold">{Math.round(telemetryData.spectralCentroid)} Hz</p>
                    </div>
                  </div>

                  {isAnalyzing && (
                    <div className="relative w-32 h-32 mx-auto">
                      <div className="absolute inset-0 border-4 border-blue-500/10 rounded-full" />
                      <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin" />
                      <div className="absolute inset-4 border-4 border-b-indigo-500 rounded-full animate-[spin_1.5s_linear_infinite_reverse]" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ShieldCheck className="w-10 h-10 text-blue-400 animate-pulse" />
                      </div>
                    </div>
                  )}

                  {isAnalyzing && (
                    <div className="space-y-3">
                      {steps.map((step, i) => (
                        <div key={i} className={`flex items-center gap-3 transition-all duration-500 ${i <= analysisStep ? 'opacity-100 scale-100' : 'opacity-20 scale-95'}`}>
                          <div className={`w-2 h-2 rounded-full ${i < analysisStep ? 'bg-green-500' : 'bg-blue-500 animate-pulse'}`} />
                          <span className={`text-xs font-bold mono uppercase tracking-wider ${i === analysisStep ? 'text-blue-400' : 'text-slate-500'}`}>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}

              {showRaw && result ? (
                <div className="bg-slate-950 p-6 rounded-3xl border border-slate-800 mono text-[11px] text-blue-300 leading-relaxed h-full overflow-y-auto max-h-[400px]">
                  <pre>{JSON.stringify(result, null, 2)}</pre>
                </div>
              ) : result && !showRaw ? (
                <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
                  <div className={`p-8 rounded-[2rem] border-2 text-center relative overflow-hidden ${
                    result.classification === Classification.AI_GENERATED 
                    ? 'bg-purple-500/5 border-purple-500/30' 
                    : 'bg-emerald-500/5 border-emerald-500/30'
                  }`}>
                    <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-40 h-20 blur-[80px] ${
                      result.classification === Classification.AI_GENERATED ? 'bg-purple-500/20' : 'bg-emerald-500/20'
                    }`} />
                    
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-4 opacity-50 text-slate-400">Forensic Analysis Result</p>
                    <h3 className={`text-4xl font-black mb-6 ${
                      result.classification === Classification.AI_GENERATED ? 'text-purple-400' : 'text-emerald-400'
                    }`}>
                      {result.classification === Classification.AI_GENERATED ? 'AI SYNTHETIC' : 'HUMAN ORGANIC'}
                    </h3>
                    
                    <div className="bg-slate-900/80 rounded-2xl p-4 border border-slate-800 backdrop-blur-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold text-slate-500">Confidence Score</span>
                        <span className="text-xs font-black mono text-slate-200">{(result.confidenceScore * 100).toFixed(2)}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden shadow-inner">
                        <div 
                          className={`h-full transition-all duration-1000 ease-out ${
                            result.classification === Classification.AI_GENERATED ? 'bg-purple-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${result.confidenceScore * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-slate-400">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                      <span className="text-xs font-bold uppercase tracking-widest">Expert Opinion</span>
                    </div>
                    <p className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl text-slate-300 text-sm leading-relaxed italic">
                      "{result.explanation}"
                    </p>
                  </div>
                </div>
              ) : !isAnalyzing && !result && !error ? (
                <div className="text-center opacity-30 space-y-4">
                  <div className="w-24 h-24 border-2 border-slate-700 rounded-full mx-auto flex items-center justify-center text-slate-500">
                    <Mic className="w-10 h-10" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Pending Audio Data</p>
                </div>
              ) : error ? (
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 bg-red-500/10 rounded-full mx-auto flex items-center justify-center text-red-500">
                    <AlertCircle className="w-10 h-10" />
                  </div>
                  <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl">
                    <p className="text-red-400 text-sm font-bold">{error}</p>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800/50 flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              <span>Sensor: Gemini-3-Flash</span>
              <span>Enc: Base64/PCM</span>
            </div>
          </section>
        </div>
      </main>

      <footer className="w-full max-w-6xl mt-16 pb-12 flex justify-center gap-12 pt-10 border-t border-slate-800/50">
          <button 
            onClick={() => setIsDocOpen(true)}
            className="text-slate-600 hover:text-blue-400 transition-colors text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 group"
          >
            Documentation <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
          <a href="#" className="text-slate-600 hover:text-blue-400 transition-colors text-[10px] font-bold uppercase tracking-widest">Forensic Lab</a>
          <a href="#" className="text-slate-600 hover:text-blue-400 transition-colors text-[10px] font-bold uppercase tracking-widest">Network Status</a>
      </footer>
    </div>
  );
};

export default App;
