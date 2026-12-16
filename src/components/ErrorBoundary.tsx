import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Terjadi kesalahan yang tidak terduga.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary menangkap kesalahan:', error, info.componentStack);
  }

  private handleReload = (): void => {
    window.location.href = '/';
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh-screen flex items-center justify-center bg-canvas p-4 text-ink">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-card">
            <h1 className="text-xl font-bold tracking-tight text-ink">Terjadi kendala pada tampilan</h1>
            <p className="mt-2 text-sm text-muted">
              Halaman mengalami kesalahan saat diproses: {this.state.errorMessage}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="min-h-[44px] rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition active:scale-[0.98]"
              >
                Kembali ke Beranda
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

