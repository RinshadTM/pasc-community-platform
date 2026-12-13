import React from 'react';
import { Link } from 'react-router-dom';

/**
 * App-level error boundary. Catches render/runtime errors anywhere in the
 * tree and shows a recovery screen instead of a blank page.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Keep a console trail; wire to a monitoring service here if needed.
    console.error('[PASC] Unhandled UI error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAF9] px-6 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#047857]">
            Something went wrong
          </p>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#064E3B]">
            The PASC platform hit an unexpected error.
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#4B5563]">
            Please try reloading the page. If the problem persists, contact the club
            office with the reference below.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#064E3B] transition-colors cursor-pointer"
            >
              Try again
            </button>
            <Link
              to="/"
              onClick={this.handleReset}
              className="rounded-xl border border-[#E5ECE9] bg-white px-5 py-2.5 text-sm font-semibold text-[#1F2937] hover:border-[#047857] hover:text-[#047857] transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
