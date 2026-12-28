interface SignalAnchorProps {
  id: string
  /** Horizontal position as a percentage of viewport width, desktop only. */
  x: number
  /** Vertical position as a percentage of this anchor's positioned ancestor. */
  top?: number
}

/**
 * An invisible marker consumed by SignalLayer to know where, in document
 * space, each narrative beat of the signal's journey should sit. Needs a
 * `position: relative` ancestor to anchor `top` against.
 */
export function SignalAnchor({ id, x, top = 50 }: SignalAnchorProps) {
  return (
    <span
      data-signal-anchor={id}
      data-signal-x={x}
      aria-hidden="true"
      style={{ position: 'absolute', top: `${top}%`, left: 0, width: 1, height: 1 }}
    />
  )
}
