import React from 'react';
import type { AnalysisResult, FinancialMetric, RevenueTrend } from '../types';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import type { TooltipProps } from 'recharts';

interface AnalysisDashboardProps {
  result: AnalysisResult;
  fileName: string;
  onReset: () => void;
}

// FIX: The TooltipProps type from recharts can be inconsistent across versions or setups.
// Replaced with a more explicit inline type for the props to ensure type safety and fix compilation errors.
const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: any[]; label?: string | number }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-700 p-3 rounded-lg shadow-lg text-sm max-w-xs">
        <p className="font-bold text-slate-200 mb-1 truncate">{data.fullName}</p>
        <p className="text-sky-400 font-semibold">{`Value: ${data.fullValue}`}</p>
        {data.commentary && <p className="text-emerald-400 mt-1 italic">{data.commentary}</p>}
      </div>
    );
  }
  return null;
};

const MetricCard: React.FC<{ metric: FinancialMetric }> = ({ metric }) => (
  <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 flex flex-col justify-between transition-all duration-300 hover:bg-slate-800 hover:border-sky-500 hover:scale-105">
    <div>
      <h3 className="text-sm font-medium text-slate-400">{metric.metric}</h3>
      <p className="text-2xl font-bold text-white mt-1">{metric.value}</p>
    </div>
    {metric.commentary && <p className="text-xs text-emerald-400 mt-2">{metric.commentary}</p>}
  </div>
);

const TrendCard: React.FC<{ trend: RevenueTrend }> = ({ trend }) => (
  <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 transition-colors duration-300 hover:bg-slate-800">
    <p className="font-semibold text-white">{trend.stream}: <span className="font-bold text-sky-400">{trend.value}</span></p>
    <p className="text-sm text-slate-300 mt-1">{trend.commentary}</p>
  </div>
);

const ResetIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.181-3.183m-11.664 0l3.181-3.183a8.25 8.25 0 00-11.664 0l3.181 3.183" />
    </svg>
);


export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ result, fileName, onReset }) => {
  const chartData = result.keyMetrics
    .map(metric => ({
      metric,
      numericValue: parseFloat(metric.value.replace(/[^0-9.-]+/g,""))
    }))
    .filter(({ numericValue }) => !isNaN(numericValue) && numericValue !== 0)
    .map(({ metric, numericValue }) => ({
      name: metric.metric.substring(0, 15), // Abbreviate long names for axis labels
      fullName: metric.metric, // Keep full name for tooltip
      value: numericValue,
      fullValue: metric.value, // Keep original string value for tooltip
      commentary: metric.commentary
    }));

  return (
    <div className="bg-slate-800/40 border border-slate-700 rounded-xl p-6 h-full max-h-[90vh] overflow-y-auto backdrop-blur-lg custom-scrollbar">
        <div className="flex justify-between items-start mb-6">
            <div>
                <h2 className="text-2xl font-bold text-white">Analysis Dashboard</h2>
                <p className="text-sm text-slate-400 truncate max-w-xs" title={fileName}>
                    Report: {fileName}
                </p>
            </div>
             <button
                onClick={onReset}
                className="flex items-center text-sm bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
            >
                <ResetIcon />
                New Report
            </button>
        </div>
      

      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-200 mb-3">Executive Summary</h3>
          <p className="text-slate-300 bg-slate-800/50 p-4 rounded-lg border border-slate-700">{result.summary}</p>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-slate-200 mb-3">Key Metrics</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {result.keyMetrics.map((metric, index) => (
              <MetricCard key={index} metric={metric} />
            ))}
          </div>
        </div>
        
        {chartData.length > 1 && (
        <div>
          <h3 className="text-lg font-semibold text-slate-200 mb-3">Key Metrics Visualization</h3>
          <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 20 }}>
                 <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.6}/>
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} interval={0} angle={-45} textAnchor="end" height={60} />
                <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(value) => new Intl.NumberFormat('en-US', { notation: 'compact', compactDisplay: 'short' }).format(value)} />
                <Tooltip cursor={{fill: 'rgba(14, 165, 233, 0.1)'}} content={<CustomTooltip />} />
                <Bar dataKey="value" fill="url(#colorValue)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        )}

        {result.revenueTrends.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-slate-200 mb-3">Revenue Trends</h3>
            <div className="space-y-3">
              {result.revenueTrends.map((trend, index) => (
                <TrendCard key={index} trend={trend} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};