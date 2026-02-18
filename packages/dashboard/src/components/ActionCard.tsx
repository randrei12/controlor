import { Play, Loader2, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import type { ActionDefinition, ActionState } from '../types';
import { twMerge } from 'tailwind-merge';

interface ActionCardProps {
    action: ActionDefinition;
    state: ActionState;
    onTrigger: () => void;
    disabled?: boolean;
}

export function ActionCard({ action, state, onTrigger, disabled }: ActionCardProps) {
    const isRunning = state.status === 'running';

    return (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden flex flex-col">
            <div className="p-5 flex-1">
                <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-lg text-gray-900">{action.name}</h3>
                    {action.danger && (
                        <div className="text-amber-500" title="Danger Action">
                            <AlertTriangle size={18} />
                        </div>
                    )}
                </div>

                {action.description && (
                    <p className="text-gray-500 text-sm mb-4 leading-relaxed">
                        {action.description}
                    </p>
                )}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                    {state.status === 'idle' && <span className="text-gray-400">Ready</span>}
                    {state.status === 'running' && (
                        <span className="text-blue-600 flex items-center gap-1.5 font-medium">
                            <Loader2 size={14} className="animate-spin" /> Running
                        </span>
                    )}
                    {state.status === 'success' && (
                        <span className="text-green-600 flex items-center gap-1.5 font-medium">
                            <CheckCircle2 size={14} /> Done
                        </span>
                    )}
                    {state.status === 'error' && (
                        <span className="text-red-600 flex items-center gap-1.5 font-medium">
                            <XCircle size={14} /> Failed
                        </span>
                    )}
                </div>

                <button
                    onClick={onTrigger}
                    disabled={disabled || isRunning}
                    className={twMerge(
                        "flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors focus:ring-2 focus:ring-offset-1 focus:outline-none",
                        action.danger
                            ? "bg-red-50 text-red-700 hover:bg-red-100 focus:ring-red-500 disabled:bg-red-50/50"
                            : "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow-sm disabled:bg-blue-400",
                        (disabled || isRunning) && "opacity-70 cursor-not-allowed"
                    )}
                >
                    {isRunning ? (
                        <Loader2 size={16} className="animate-spin" />
                    ) : (
                        <Play size={16} fill="currentColor" className="opacity-80" />
                    )}
                    Run
                </button>
            </div>

            {state.error && (
                <div className="px-5 pb-4 text-xs text-red-600 font-mono break-all">
                    Error: {state.error}
                </div>
            )}
        </div>
    );
}
