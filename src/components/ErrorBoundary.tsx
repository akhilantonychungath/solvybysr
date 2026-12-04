import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = parsed.error.includes('insufficient permissions')
          ? 'You do not have permission for this action. Please sign in with an authorized account.'
          : parsed.error;
      }
    } catch {
      // Keep original message
    }
    return { hasError: true, errorMessage: readable };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2E5E2] p-8">
            <p className="text-xs font-mono text-[#115E46] mb-2">Application Notice</p>
            <h1 className="font-serif text-2xl text-[#121614] mb-3">
              Something interrupted your session
            </h1>
            <p className="text-sm text-[#525C57] leading-relaxed mb-6">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="px-5 py-2.5 text-sm font-medium bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors"
            >
              Reload Travel with Solvya
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
