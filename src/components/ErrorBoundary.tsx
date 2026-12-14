import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

/** Keeps a broken section from taking down the whole page. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Section crashed:", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="container-x py-16">
          <div className="mx-auto max-w-lg rounded-2xl border border-line bg-paper p-6 text-center">
            <h2 className="display text-[1.3rem] text-ink">Something broke on this section.</h2>
            <p className="mt-2 text-[0.86rem] text-muted">
              Reload the page, or reset the content from the admin panel if it keeps happening.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ error: null });
                window.location.reload();
              }}
              className="mt-4 rounded-full bg-inverse px-5 py-2.5 text-[0.84rem] font-bold text-inverse-fg"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
