'use client';

import { Component } from 'react';
import SimpleRocket from './SimpleRocket';

export default class RocketErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Rocket GLB failed to load, using fallback:', error?.message);
    }
  }

  render() {
    if (this.state.hasError) return <SimpleRocket />;
    return this.props.children;
  }
}
