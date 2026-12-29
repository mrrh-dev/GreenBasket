'use client';

import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid min-h-screen place-content-center gap-4 p-6 text-center">
        <h1 className="heading">Something broke on this page</h1>
        <p className="text-muted">
          Reload the page, or go back to the homepage.
        </p>
        <div className="flex justify-center gap-3">
          <button className="btn btn-primary" onClick={() => location.reload()}>
            Reload
          </button>
          <a className="btn btn-soft" href="/">
            Go home
          </a>
        </div>
      </div>
    );
  }
}
