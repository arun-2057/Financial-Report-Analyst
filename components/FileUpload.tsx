import React, { useState, useCallback } from 'react';

interface FileUploadProps {
  onFileChange: (file: File) => void;
  error: string | null;
}

const DocumentIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-500 mb-4 transition-transform group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

export const FileUpload: React.FC<FileUploadProps> = ({ onFileChange, error }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileChange(e.dataTransfer.files[0]);
    }
  }, [onFileChange]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileChange(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl text-center animate-fade-in-up">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-emerald-400">
            AI Financial Report Analyst
        </h1>
        <p className="text-lg text-slate-400 mb-8">
            Upload your financial report PDF to get instant insights and analysis powered by Gemini.
        </p>

        <label
            htmlFor="pdf-upload"
            className={`group flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 relative overflow-hidden ${isDragging ? 'border-sky-400 bg-slate-800/80 scale-105' : 'border-slate-600 bg-slate-800/50 hover:border-slate-500 hover:bg-slate-800/70'}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
             <div className={`absolute -inset-0 transition-all duration-300 ${isDragging ? 'bg-sky-500/10' : ''}`}></div>
             <div className={`absolute top-0 left-0 h-full w-full bg-gradient-to-br from-slate-900/20 to-transparent transition-all duration-500 ${isDragging ? 'opacity-100' : 'opacity-0'}`}></div>

            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <DocumentIcon />
                <p className="mb-2 text-sm text-slate-400">
                    <span className="font-semibold text-sky-400">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-slate-500">PDF only (MAX. 10MB)</p>
            </div>
            <input id="pdf-upload" type="file" className="hidden" accept=".pdf" onChange={handleFileSelect} />
        </label>
        {error && (
            <div className="mt-4 text-red-400 bg-red-900/50 border border-red-700 rounded-lg p-3 text-sm">
                <strong>Error:</strong> {error}
            </div>
        )}
    </div>
  );
};