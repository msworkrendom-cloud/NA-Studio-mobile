import React from 'react';
import { Download, CheckCircle2, RotateCcw } from 'lucide-react';

interface ResultPreviewProps {
  originalImage: File;
  processedImageUrl: string;
  onReset: () => void;
}

const ResultPreview: React.FC<ResultPreviewProps> = ({ originalImage, processedImageUrl, onReset }) => {
  const [originalPreview, setOriginalPreview] = React.useState<string>("");

  React.useEffect(() => {
    const url = URL.createObjectURL(originalImage);
    setOriginalPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [originalImage]);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = processedImageUrl;
    link.download = `passport-photo-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
        
        {/* Status Header */}
        <div className="bg-green-50 px-6 py-4 border-b border-green-100 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-green-700">
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-semibold text-sm sm:text-base">Processing Complete</span>
          </div>
          <span className="text-xs font-medium bg-green-200 text-green-800 px-2 py-0.5 rounded-full">
            Ready to Download
          </span>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
            
            {/* Before */}
            <div className="flex flex-col items-center space-y-3 opacity-60 hover:opacity-100 transition-opacity">
              <div className="relative w-32 h-40 sm:w-40 sm:h-52 rounded-lg overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
                <img src={originalPreview} alt="Before" className="w-full h-full object-cover grayscale-[30%]" />
              </div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Original</span>
            </div>

            {/* Arrow or divider for mobile */}
            <div className="hidden md:block text-slate-300">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
            </div>

            {/* After (Main Focus) */}
            <div className="flex flex-col items-center space-y-4">
              <div className="relative w-48 h-60 sm:w-64 sm:h-80 rounded-xl overflow-hidden shadow-2xl ring-4 ring-brand-50 bg-white">
                <img src={processedImageUrl} alt="Processed Passport" className="w-full h-full object-contain bg-white" />
              </div>
              <div className="flex flex-col items-center">
                 <span className="text-sm font-bold text-brand-600 uppercase tracking-wider">Processed Result</span>
                 <span className="text-xs text-slate-400">High Quality • 300 DPI</span>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
             <button
              onClick={onReset}
              className="flex items-center justify-center space-x-2 px-6 py-3 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Start Over</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center justify-center space-x-2 px-8 py-3 rounded-lg bg-brand-600 text-white font-semibold shadow-lg shadow-brand-200 hover:bg-brand-700 hover:shadow-xl transition-all active:scale-95"
            >
              <Download className="w-5 h-5" />
              <span>Download Photo</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultPreview;