import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#faf7ff] text-[#231b3a] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl p-6 shadow-xl border border-[#eee6fb] text-center space-y-4">
            <div className="text-4xl">⚠️</div>
            <h2 className="text-xl font-bold">Something went wrong</h2>
            <p className="text-sm text-[#6f6885] break-words">
              {this.state.message.startsWith('{')
                ? 'Permission or database connection error. Please sign in or try again.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.hash = '#projects';
              }}
              className="px-5 py-2.5 rounded-xl bg-[#6d32c9] text-white font-bold text-sm cursor-pointer hover:bg-[#5c26b3]"
            >
              Back to Projects
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
