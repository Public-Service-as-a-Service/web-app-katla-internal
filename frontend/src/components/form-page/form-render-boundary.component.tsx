'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface FormRenderBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface FormRenderBoundaryState {
  failed: boolean;
}

/**
 * Catches a form that cannot be rendered, so a broken schema shows a message instead of taking
 * the whole page down. React only offers this as a class component.
 */
export class FormRenderBoundary extends Component<FormRenderBoundaryProps, FormRenderBoundaryState> {
  override state: FormRenderBoundaryState = { failed: false };

  static getDerivedStateFromError(): FormRenderBoundaryState {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('The form could not be rendered', error, info.componentStack);
  }

  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
