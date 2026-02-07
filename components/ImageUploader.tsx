import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, X } from 'lucide-react';

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  selectedImage: File | null;
  onClear: () => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, selectedImage, onClear }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  React.useEffect(() => {
    if (selectedImage) {
      const url = URL.createObjectURL(selectedImage);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [selectedImage]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageSelected(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      onImageSelected(e.target.files[0]);
    }
  };

  if (selectedImage && previewUrl) {
    return (
      <div className="relative w-full max-w-sm mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
        <button 
          onClick={onClear}
          className="absolute -top-3 -right-3 bg-red-500 text-white p-1.5 rounded-full shadow-md hover:bg-red-600 transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="aspect-[4/5] w-full rounded-xl overflow-hidden bg-slate-100 relative group">
           <img 
             src={previewUrl} 
             alt="Original Upload" 
             className="w-full h-full object-cover"
           />
           <div className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-xs py-1 text-center backdrop-blur-sm">
             Original Image
           </div>
        </div>
        <p className="mt-2 text-center text-sm font-medium text-slate-600 truncate px-2">
          {selectedImage.name}
        </p>
      </div>
    );
  }

  return (
    <div 
      className={`relative w-full border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all cursor-pointer group
        ${dragActive ? 'border-brand-500 bg-brand-50' : 'border-slate-300 hover:border-brand-400 hover:bg-slate-50'}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        ref={fileInputRef}
        type="file" 
        className="hidden" 
        accept="image/png, image/jpeg, image/heic"
        onChange={handleChange}
      />
      
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className={`p-4 rounded-full bg-slate-100 group-hover:bg-brand-100 transition-colors`}>
          <UploadCloud className={`w-8 h-8 text-slate-400 group-hover:text-brand-600 transition-colors`} />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900">Upload your photo</h3>
          <p className="text-sm text-slate-500">
            Drag & drop or click to browse
          </p>
        </div>
        <div className="text-xs text-slate-400 font-medium px-4 py-1 bg-slate-100 rounded-full">
          JPG, PNG, HEIC accepted
        </div>
      </div>
    </div>
  );
};

export default ImageUploader;