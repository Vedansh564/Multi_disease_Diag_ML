import { useState, useEffect } from 'react';
import { Activity, Upload, Image as ImageIcon, Clock, AlertCircle } from 'lucide-react';
import { db, auth, initializeAuth } from './firebase';
import { collection, addDoc, onSnapshot, query, orderBy, limit } from 'firebase/firestore';

interface PredictionResult {
  diagnosis: string;
  confidence: number;
  heatmap: string;
  model_type: string;
}

interface AuditLog {
  userId: string;
  diagnosis: string;
  confidence: number;
  timestamp: string;
  diagnosisType: string;
}

const DIAGNOSIS_TYPES = [
  { value: 'chest_xray', label: 'Chest X-Ray (Pneumonia)', icon: '🫁' },
  { value: 'fundus', label: 'Fundus Image (Diabetic Retinopathy)', icon: '👁️' },
  { value: 'skin', label: 'Skin Image (Melanoma)', icon: '🔬' },
];

const API_BASE_URL = 'http://localhost:8000';

function DiagnosisApp() {
  const [diagnosisType, setDiagnosisType] = useState<string>('chest_xray');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string>('');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [authInitialized, setAuthInitialized] = useState<boolean>(false);

  useEffect(() => {
    const initAuth = async () => {
      const success = await initializeAuth();
      console.debug('DiagnosisApp: initializeAuth returned', success);
      setAuthInitialized(success);
    };
    initAuth();
  }, []);

  useEffect(() => {
    if (!authInitialized) return;

    const q = query(
      collection(db, 'audit_logs'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logs: AuditLog[] = [];
      snapshot.forEach((doc) => {
        logs.push(doc.data() as AuditLog);
      });
      setAuditLogs(logs);
    });

    return () => unsubscribe();
  }, [authInitialized]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file');
        return;
      }

      setSelectedFile(file);
      setError('');
      setResult(null);

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      setError('Please select an image file');
      return;
    }

    console.debug('handleSubmit: authInitialized=', authInitialized, 'auth.currentUser=', auth.currentUser);
    if (!authInitialized) {
      setError('Firebase authentication not initialized');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('diagnosis_type', diagnosisType);

      const response = await fetch(`${API_BASE_URL}/predict/image`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Prediction failed');
      }

      const data: PredictionResult = await response.json();
      setResult(data);

      await addDoc(collection(db, 'audit_logs'), {
        userId: auth.currentUser?.uid || 'anonymous',
        diagnosis: data.diagnosis,
        confidence: data.confidence,
        diagnosisType: diagnosisType,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Prediction error:', err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setResult(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Activity className="w-12 h-12 text-blue-600" />
            <h1 className="text-4xl md:text-5xl font-bold text-slate-800">
              Multi-Disease AI Diagnosis System
            </h1>
          </div>
          <p className="text-lg text-slate-600">
            Advanced medical image analysis powered by collaborative AI
          </p>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Upload className="w-6 h-6 text-blue-600" />
                Upload & Diagnose
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Select Diagnosis Type
                  </label>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {DIAGNOSIS_TYPES.map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => {
                          setDiagnosisType(type.value);
                          resetForm();
                        }}
                        className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                          diagnosisType === type.value
                            ? 'border-blue-600 bg-blue-50 shadow-md'
                            : 'border-slate-200 bg-white hover:border-blue-300'
                        }`}
                      >
                        <div className="text-3xl mb-2">{type.icon}</div>
                        <div className="text-sm font-medium text-slate-700">
                          {type.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Upload Medical Image
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="flex flex-col items-center justify-center w-full h-48 border-3 border-dashed border-slate-300 rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors"
                    >
                      <ImageIcon className="w-12 h-12 text-slate-400 mb-3" />
                      <span className="text-sm font-medium text-slate-600">
                        {selectedFile ? selectedFile.name : 'Click to upload image'}
                      </span>
                      <span className="text-xs text-slate-500 mt-1">
                        PNG, JPG, JPEG up to 10MB
                      </span>
                    </label>
                  </div>
                </div>

                {previewUrl && (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-64 object-contain bg-slate-900"
                    />
                  </div>
                )}

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={!selectedFile || loading}
                    className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-lg hover:shadow-xl"
                  >
                    {loading ? 'Analyzing...' : 'Analyze Image'}
                  </button>
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-6 py-3 border-2 border-slate-300 rounded-xl font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </form>
            </div>

            {result && (
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-200 animate-fade-in">
                <h2 className="text-2xl font-bold text-slate-800 mb-6">
                  Diagnosis Results
                </h2>

                <div className="space-y-6">
                  <div className="bg-gradient-to-r from-blue-50 to-slate-50 rounded-xl p-6 border border-blue-200">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold text-slate-800">
                        Diagnosis
                      </h3>
                      <span className="bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                        {(result.confidence * 100).toFixed(0)}% Confidence
                      </span>
                    </div>
                    <p className="text-xl font-bold text-blue-900">
                      {result.diagnosis}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-3">
                      Visual Explanation Map
                    </h3>
                    <div className="rounded-xl overflow-hidden border border-slate-200">
                      <img
                        src={result.heatmap}
                        alt="Heatmap"
                        className="w-full h-auto"
                      />
                    </div>
                    <p className="text-sm text-slate-600 mt-2">
                      Red areas indicate regions of interest identified by the AI model
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-slate-200 sticky top-8">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                Real-Time Audit Log
              </h2>

              {!authInitialized && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-slate-600 mt-2">
                    Initializing audit system...
                  </p>
                </div>
              )}

              {authInitialized && auditLogs.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-slate-500">
                    No predictions logged yet
                  </p>
                </div>
              )}

              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {auditLogs.map((log, index) => (
                  <div
                    key={index}
                    className="bg-slate-50 rounded-lg p-4 border border-slate-200 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-xs font-mono text-slate-500">
                        {log.userId.substring(0, 8)}...
                      </span>
                      <span className="text-xs font-bold text-blue-600">
                        {(log.confidence * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800 mb-1">
                      {log.diagnosis}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-600 capitalize">
                        {log.diagnosisType.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-sm text-slate-600">
          <p>
            Collaborative Multi-Disease ML Diagnosis System v1.0
          </p>
          <p className="mt-1">
            Frontend: React + Tailwind | Backend: FastAPI + TensorFlow | Database: Firebase Firestore
          </p>
        </footer>
      </div>
    </div>
  );
}

export default DiagnosisApp;
