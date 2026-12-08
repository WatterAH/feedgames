import React, { PropsWithChildren } from "react";
import Error from "./Error";

interface State {
  failed: boolean;
}

class Boundary extends React.Component<PropsWithChildren, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  // Activity mounts it again each time the tab is shown, so it retries there.
  componentDidMount() {
    if (this.state.failed) this.setState({ failed: false });
  }

  render() {
    if (this.state.failed) return <Error />;
    return this.props.children;
  }
}

export default Boundary;
