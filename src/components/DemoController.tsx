import React from 'react';
import { Play, Pause, SkipForward, SkipBack, X, CheckCircle2 } from 'lucide-react';
import { DEMO_STEPS } from '../data/mockData';

interface DemoControllerProps {
  currentStep: number;
  isPlaying: boolean;
  onNext: () => void;
  onPrev: () => void;
  onTogglePlay: () => void;
  onStop: () => void;
}

export const DemoController: React.FC<DemoControllerProps> = ({
  currentStep,
  isPlaying,
  onNext,
  onPrev,
  onTogglePlay,
  onStop
}) => {
  const stepInfo = DEMO_STEPS[currentStep] || DEMO_STEPS[0];

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 w-full max-w-xl px-4 pointer-events-auto select-none">
      <div className="bg-[#0d0d0d]/95 backdrop-blur-md border-2 border-purple-500/80 rounded-lg p-4 shadow-2xl shadow-purple-900/40 text-white space-y-3">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-ping" />
            <span className="text-xs font-mono font-bold text-purple-300 uppercase tracking-widest">
              SIH 2026 12-Step Automated Tour
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded border border-purple-500/40">
              STEP {stepInfo.id} / 12
            </span>
          </div>

          <button
            onClick={onStop}
            className="text-neutral-400 hover:text-white p-1 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step details */}
        <div>
          <h4 className="text-sm font-bold text-white font-display">{stepInfo.title}</h4>
          <p className="text-xs text-neutral-300 mt-1 leading-relaxed">{stepInfo.desc}</p>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${(stepInfo.id / 12) * 100}%` }}
          />
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between pt-1">
          <span className="text-[10px] font-mono text-neutral-400">
            Target View: <strong className="text-white uppercase">{stepInfo.targetTab}</strong>
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={onPrev}
              disabled={currentStep === 0}
              className="p-1.5 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-30 rounded text-neutral-200"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onTogglePlay}
              className="px-3 py-1 bg-purple-600 hover:bg-purple-500 rounded text-xs font-mono font-bold flex items-center gap-1.5 shadow-md shadow-purple-600/30"
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
              <span>{isPlaying ? 'Pause' : 'Resume'}</span>
            </button>
            <button
              onClick={onNext}
              disabled={currentStep === DEMO_STEPS.length - 1}
              className="p-1.5 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-30 rounded text-neutral-200"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
