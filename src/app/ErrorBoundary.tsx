import {Component, type ErrorInfo, type ReactNode} from 'react';
import i18n from '@/i18n';

export class ErrorBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed: false};

  static getDerivedStateFromError() {
    return {failed: true};
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="page grid min-h-dvh content-center justify-items-start gap-5 bg-sun">
        <h1 className="headline">{i18n.t('error.title')}</h1>
        <p>{i18n.t('error.body')}</p>
        <button type="button" className="btn btn-ink" onClick={() => window.location.reload()}>
          {i18n.t('error.reload')}
        </button>
      </main>
    );
  }
}
