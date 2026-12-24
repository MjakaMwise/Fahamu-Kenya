import { Component, type ReactNode } from "react";

/** Shows a message when a page cannot be drawn. React would leave the whole screen blank */
class PageErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex min-h-screen items-center justify-center px-5 text-center text-[15px]">
        <p>
          This page could not be shown. Please{" "}
          <button type="button" onClick={() => window.location.reload()} className="font-semibold underline cursor-pointer">
            load it again
          </button>
          .
        </p>
      </div>
    );
  }
}

export default PageErrorBoundary;
