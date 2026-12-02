import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  /** Changing this value clears the error (e.g. on navigation). */
  resetKey: unknown
  fallback: (error: Error, retry: () => void) => ReactNode
  children: ReactNode
}

interface State {
  error: Error | null
  resetKey: unknown
}

/** Shows `fallback` when a child throws, including rejected `use()` promises. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null, resetKey: this.props.resetKey }

  static getDerivedStateFromError(error: unknown): Partial<State> {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    return props.resetKey === state.resetKey ? null : { error: null, resetKey: props.resetKey }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) console.error(error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (error) return this.props.fallback(error, () => this.setState({ error: null }))
    return this.props.children
  }
}
