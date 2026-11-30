'use client';

import * as React from 'react';

/**
 * What a host's compose-then-result frame tells the frame components of a
 * layout - the facts no descriptor carries.
 *
 * A layout written for the `composer` frame places the host's action row
 * through `Composer`, and one written for the `result` frame places the
 * host's actions through `ResultHeader`. What those rows SAY beyond the
 * layout's own words is the host's knowledge: how long a run usually takes,
 * what the result's actions are called and what they do, and the value a
 * reference was given last. The layout names
 * where they go; the host fills them.
 */
export interface FrameHost {
  /** How long a run usually takes, from the app's past runs: "Takes about 30 seconds". */
  eta?: string;
  /** The result's actions, primary first: "Download PDF", "Share". */
  actions?: readonly string[];
  /** What an action does, by its label. */
  onAction?: (label: string) => void;
  /**
   * The value a reference input was given on the app's last run, by the
   * input's path, with the words its one-tap button shows ("Use last: Q3
   * playbook"): a `ReferencePicker` offers it. The host keeps its runs, so
   * it alone knows; absent, the picker offers nothing.
   */
  lastValue?: (path: string) => { value: unknown; label: string } | undefined;
}

const FrameHostContext = React.createContext<FrameHost>({});

export function FrameHostProvider({
  host,
  children,
}: {
  host: FrameHost;
  children: React.ReactNode;
}) {
  return <FrameHostContext.Provider value={host}>{children}</FrameHostContext.Provider>;
}

export function useFrameHost(): FrameHost {
  return React.useContext(FrameHostContext);
}
