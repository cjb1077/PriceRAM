import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface Props { children: ReactNode }
interface State { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info)
  }

  handleRetry = () => {
    this.setState({ error: null })
    window.location.reload()
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-brand-darkest flex items-center justify-center p-8">
          <div className="bg-red-900/30 border border-red-700/50 rounded-xl p-6 max-w-2xl w-full">
            <h2 className="text-red-300 font-bold text-lg mb-2">Something went wrong</h2>
            <p className="text-red-200 text-sm mb-4">{this.state.error.message}</p>
            <details className="mb-4">
              <summary className="text-red-400 text-xs cursor-pointer hover:text-red-300">Show error details</summary>
              <pre className="text-red-400 text-xs mt-2 whitespace-pre-wrap overflow-auto max-h-40">{this.state.error.stack}</pre>
            </details>
            <button
              onClick={this.handleRetry}
              className="bg-brand-accent hover:bg-brand-accent/80 text-brand-darkest font-medium px-4 py-2 rounded-lg transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
