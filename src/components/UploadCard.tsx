import React, { useState, useRef } from 'react';
import { Upload, Camera, FileImage, AlertCircle, Sparkles, Check, X, RefreshCw } from 'lucide-react';

interface UploadCardProps {
  onAnalyze: (file?: File, base64Data?: string, sampleText?: string) => void;
  isLoading: boolean;
}

export const UploadCard: React.FC<UploadCardProps> = ({ onAnalyze, isLoading }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeSample, setActiveSample] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Preset sample label texts for 1-click testing
  const sampleLabels = [
    {
      id: 'snack_bar',
      name: '🍫 Chocolate Snack Bar',
      text: 'Enriched Wheat Flour, Sugar, Palm Oil, Cocoa Butter, Whole Milk Powder, Soy Lecithin, Sodium Benzoate, Artificial Flavor, Salt.',
    },
    {
      id: 'granola_cereal',
      name: '🥣 Honey Granola Cereal',
      text: 'Whole Grain Oats, Sugar, Honey, Almonds, Coconut Oil, Corn Starch, High Fructose Corn Syrup, BHT, Tartrazine (Yellow 5).',
    },
    {
      id: 'diet_soda',
      name: '🥤 Diet Beverage Soda',
      text: 'Carbonated Water, Caramel Color, Phosphoric Acid, Aspartame, Potassium Benzoate, Potassium Citrate, Ace-K, Natural Flavor.',
    },
    {
      id: 'processed_chips',
      name: '🥔 Savory Seasoned Chips',
      text: 'Potatoes, Vegetable Oil (Sunflower/Corn), Salt, Monosodium Glutamate (MSG), Maltodextrin, Yeast Extract, Red 40, Titanium Dioxide.',
    },
  ];

  const validateAndSetFile = (file: File) => {
    setErrorMessage(null);
    setActiveSample(null);

    // Validate type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setErrorMessage('Please upload a valid image file (JPG, JPEG, or PNG).');
      return;
    }

    // Validate size (10 MB max)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setErrorMessage('Image file is too large. Maximum allowed size is 10 MB.');
      return;
    }

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setActiveSample(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSelectSample = (sample: typeof sampleLabels[0]) => {
    handleClear();
    setActiveSample(sample.id);
  };

  const handleSubmit = () => {
    if (isLoading) return;

    if (selectedFile) {
      onAnalyze(selectedFile);
    } else if (activeSample) {
      const sample = sampleLabels.find((s) => s.id === activeSample);
      if (sample) {
        onAnalyze(undefined, undefined, sample.text);
      }
    } else {
      setErrorMessage('Please select an image file or choose a sample label to analyze.');
    }
  };

  return (
    <div id="upload-section" className="w-full bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-900/5 p-6 sm:p-8">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Upload className="w-6 h-6 text-emerald-600" />
            Scan an Ingredient Label
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Drop your image here, browse from your device, or select a sample label.
          </p>
        </div>

        { (selectedFile || previewUrl || activeSample) && (
          <button
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Drag and Drop Area */}
      {!previewUrl && !activeSample ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-emerald-500 bg-emerald-50/50 scale-[1.01]'
              : 'border-slate-200 hover:border-emerald-400 hover:bg-slate-50/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/jpg,image/webp"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-100 shadow-xs">
            <Upload className="w-8 h-8" />
          </div>

          <h4 className="text-base sm:text-lg font-bold text-slate-900 mb-1">
            Drop your image here or click to browse
          </h4>

          <p className="text-xs sm:text-sm text-slate-500 mb-4">
            Supports JPG, JPEG, PNG (Maximum file size: 10 MB)
          </p>

          <button
            type="button"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-all shadow-md cursor-pointer"
          >
            <FileImage className="w-4 h-4" />
            <span>Select Image File</span>
          </button>
        </div>
      ) : (
        /* Image Preview or Selected Sample State */
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          {previewUrl ? (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-full sm:w-48 h-48 rounded-xl overflow-hidden border border-slate-300 bg-black/5 shrink-0">
                <img
                  src={previewUrl}
                  alt="Label preview"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="space-y-2 text-left">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 text-xs font-semibold">
                  <Check className="w-3.5 h-3.5" /> Image Ready for OCR Scan
                </div>
                <h4 className="text-sm font-bold text-slate-900 truncate max-w-xs">
                  {selectedFile?.name || 'Uploaded Label Image'}
                </h4>
                <p className="text-xs text-slate-500">
                  Size: {selectedFile ? (selectedFile.size / (1024 * 1024)).toFixed(2) : '0'} MB
                </p>
                <p className="text-xs text-slate-600 leading-relaxed pt-2">
                  Click 'Analyze Label' below to run OCR text extraction and FAISS RAG vector knowledge search.
                </p>
              </div>
            </div>
          ) : activeSample ? (
            <div className="space-y-3 text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-100 text-teal-800 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> Sample Label Selected
              </div>
              <h4 className="text-base font-bold text-slate-900">
                {sampleLabels.find((s) => s.id === activeSample)?.name}
              </h4>
              <div className="p-3 bg-white rounded-xl border border-slate-200 font-mono text-xs text-slate-700 leading-relaxed">
                "{sampleLabels.find((s) => s.id === activeSample)?.text}"
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Preset Sample Label Selection */}
      <div className="mt-6 pt-6 border-t border-slate-100 text-left">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-3">
          OR TRY A PRESET SAMPLE FOOD LABEL (1-CLICK TEST)
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {sampleLabels.map((sample) => (
            <button
              key={sample.id}
              onClick={() => handleSelectSample(sample)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border text-left transition-all flex items-center justify-between cursor-pointer ${
                activeSample === sample.id
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-600/20'
                  : 'border-slate-200 bg-slate-50/80 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <span>{sample.name}</span>
              {activeSample === sample.id && <Check className="w-4 h-4 text-emerald-600" />}
            </button>
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <div className="mt-8 flex justify-end">
        <button
          onClick={handleSubmit}
          disabled={isLoading || (!selectedFile && !activeSample)}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl text-base font-bold text-white shadow-lg transition-all cursor-pointer ${
            isLoading || (!selectedFile && !activeSample)
              ? 'bg-slate-300 shadow-none cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25 hover:scale-[1.01] active:scale-[0.99]'
          }`}
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Analyzing Label...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Analyze Label</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
};
