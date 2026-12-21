import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
  message: string;
}

function formatFriendlyError(raw: string): string {
  try {
    const parsed = JSON.parse(raw) as { error?: string; operationType?: string; path?: string };
    if (parsed && parsed.error && parsed.operationType) {
      if (/quota exceeded/i.test(parsed.error)) {
        return 'Daily cloud database quota reached. Offline Solo mode still works, and cloud sync resets at midnight Pacific.';
      }
      if (/permission/i.test(parsed.error)) {
        return `Cloud sync permission error during ${parsed.operationType}${parsed.path ? ` (${parsed.path})` : ''}. Please make sure you are signed in with a verified Google account.`;
      }
      return parsed.error;
    }
  } catch {
    // not JSON
  }
  return raw || 'Unexpected error';
}

export class FirebaseErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: formatFriendlyError(error?.message || 'Unexpected error'),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App error boundary caught:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0c0e14] p-6 text-center text-[#f3f5fa]">
          <div className="w-full max-w-[440px] rounded-2xl border-2 border-[#f5b942] bg-[#161923] p-6 shadow-2xl">
            <h1 className="font-display text-xl font-black text-white">Oops — Something Interrupted</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#98a0b8]">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 w-full rounded-xl bg-[#f5b942] px-5 py-2.5 text-sm font-black uppercase tracking-wide text-[#111] hover:brightness-110"
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
