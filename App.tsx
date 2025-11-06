import React, { useState, useCallback, useRef } from 'react';
import type { Chat } from '@google/genai';
import { FileUpload } from './components/FileUpload';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { ChatInterface } from './components/ChatInterface';
import { Loader } from './components/Loader';
import { extractTextFromPdf } from './services/pdfService';
import { getInitialAnalysis, createChat } from './services/geminiService';
import type { AnalysisResult, ChatMessage } from './types';
import { AppState } from './types';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  
  const chatRef = useRef<Chat | null>(null);

  const handleFileChange = useCallback(async (file: File) => {
    if (!file) return;

    setError(null);
    setAnalysisResult(null);
    setChatHistory([]);
    setFileName(file.name);
    setAppState(AppState.PROCESSING_PDF);

    try {
      const reportText = await extractTextFromPdf(file);
      setAppState(AppState.ANALYZING);

      const result = await getInitialAnalysis(reportText);
      setAnalysisResult(result);
      
      chatRef.current = createChat(reportText);
      
      const welcomeMessage: ChatMessage = {
        role: 'model',
        text: "Here is the initial analysis of your document. You can now ask me any specific questions about the report.",
      };
      setChatHistory([welcomeMessage]);
      setAppState(AppState.READY);

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Failed to process the financial report. ${errorMessage}`);
      setAppState(AppState.IDLE);
    }
  }, []);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!chatRef.current) return;

    const userMessage: ChatMessage = { role: 'user', text: message };
    setChatHistory(prev => [...prev, userMessage]);
    setAppState(AppState.CHATTING);

    try {
      const result = await chatRef.current.sendMessage({ message });
      const modelMessage: ChatMessage = { role: 'model', text: result.text };
      setChatHistory(prev => [...prev, modelMessage]);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while communicating with the AI.';
      const errorResponseMessage: ChatMessage = {
        role: 'model',
        text: `Sorry, I encountered an error. ${errorMessage}`
      };
      setChatHistory(prev => [...prev, errorResponseMessage]);
    } finally {
      setAppState(AppState.READY);
    }
  }, []);
  
  const handleReset = () => {
    setAppState(AppState.IDLE);
    setAnalysisResult(null);
    setChatHistory([]);
    setError(null);
    setFileName('');
    chatRef.current = null;
  };

  const renderContent = () => {
    switch (appState) {
      case AppState.IDLE:
        return <FileUpload onFileChange={handleFileChange} error={error} />;
      case AppState.PROCESSING_PDF:
        return <Loader text="Parsing your PDF document..." />;
      case AppState.ANALYZING:
        return <Loader text="Analyzing financial data" />;
      case AppState.READY:
      case AppState.CHATTING:
        return (
          analysisResult && (
            <div className="w-full max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
              <AnalysisDashboard result={analysisResult} fileName={fileName} onReset={handleReset} />
              <ChatInterface
                history={chatHistory}
                onSendMessage={handleSendMessage}
                isLoading={appState === AppState.CHATTING}
              />
            </div>
          )
        );
      default:
        return null;
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-900 text-slate-200 font-sans flex flex-col items-center justify-center p-4 overflow-hidden">
        <div className="absolute inset-0 -z-10 animated-gradient-background"></div>
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(15,23,42,0.5)_0%,rgba(15,23,42,1)_100%)]"></div>
        {renderContent()}
    </div>
  );
}

export default App;