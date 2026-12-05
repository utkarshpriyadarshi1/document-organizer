import React from "react";

/**
 * Robust Error Boundary component catching uncaught rendering errors
 * and presenting a recoverable fallback view instead of crashing to a blank screen.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary captured a rendering crash:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[300px] p-8 m-4 rounded-2xl bg-slate-900/50 border border-rose-500/30 text-center animate-fadeIn shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 text-2xl mb-4">
            <i className="fa-solid fa-triangle-exclamation"></i>
          </div>
          <h3 className="text-xl font-bold text-slate-100 mb-2">
            {this.props.fallbackTitle || "Something went wrong in this view"}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mb-4 leading-relaxed">
            {this.state.error?.message || "An unexpected runtime error was caught safely by the application boundary."}
          </p>
          <div className="flex space-x-3">
            <button
              onClick={this.handleReset}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-550 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-indigo-600/20 cursor-pointer flex items-center space-x-2"
            >
              <i className="fa-solid fa-rotate-right text-[11px]"></i>
              <span>Try Again</span>
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-all cursor-pointer border border-slate-700/60"
            >
              Reload Window
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

