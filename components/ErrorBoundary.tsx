import { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldIcon, RepeatIcon } from './Icons'; // Assuming you have these icons

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-6 text-center">
                    <div className="p-4 bg-rose-500/10 rounded-full mb-6 animate-pulse">
                        <ShieldIcon size={48} className="text-rose-500" />
                    </div>
                    <h1 className="text-3xl font-black mb-2">Something went wrong.</h1>
                    <p className="text-slate-400 mb-8 max-w-md">
                        We encountered an unexpected error. Please try reloading the page.
                    </p>

                    {this.state.error && (
                        <div className="bg-slate-900/50 p-4 rounded-xl border border-rose-500/20 mb-8 max-w-lg overflow-auto max-h-40 text-left w-full">
                            <p className="font-mono text-xs text-rose-400">{this.state.error.toString()}</p>
                        </div>
                    )}

                    <button
                        onClick={() => window.location.reload()}
                        className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-full font-bold transition-all shadow-lg hover:shadow-indigo-500/25"
                    >
                        <RepeatIcon size={20} />
                        Reload Application
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
