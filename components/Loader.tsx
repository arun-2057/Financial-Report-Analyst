import React from 'react';

interface LoaderProps {
  text: string;
}

export const Loader: React.FC<LoaderProps> = ({ text }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8">
       <div className="relative w-20 h-20">
            <div className="absolute border-2 border-sky-400/50 rounded-full w-full h-full animate-spin [animation-duration:3s]"></div>
            <div className="absolute border-2 border-emerald-400/50 rounded-full w-[calc(100%-.75rem)] h-[calc(100%-.75rem)] top-1.5 left-1.5 animate-spin [animation-direction:reverse;animation-duration:1.5s]"></div>
            <div className="absolute border-2 border-teal-400/50 rounded-full w-[calc(100%-1.5rem)] h-[calc(100%-1.5rem)] top-3 left-3 animate-spin [animation-duration:2s]"></div>
        </div>
      <p className="mt-6 text-lg font-semibold text-white">{text}</p>
    </div>
  );
};