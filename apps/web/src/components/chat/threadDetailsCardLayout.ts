import type { PreviewMiniPlayerFrame } from "../preview/previewMiniPlayerLayout";
import { DETAILS_CARD_CLEARANCE } from "./chatCanvasLayout";

export const THREAD_DETAILS_CARD_GAP = 12;

export function resolveThreadDetailsCardDensity(
  height: number,
  content: { full: number; compact: number },
) {
  if (content.full === 0 || content.full <= height) return "full";
  if (content.compact === 0 || content.compact <= height) return "compact";
  return "essential";
}

export function detailsCardFitsBesideChat({
  container,
  narrowestWidth,
  width,
  lane,
}: {
  container: { width: number };
  // While a panel animates the container, the card fits only if it fits at both ends.
  narrowestWidth: number;
  width: number;
  lane: { padding: number; minChatWidth: number };
}) {
  // The transition ends are sampled once, so a resize mid-animation can leave them
  // wider than the container is now.
  const fitWidth = Math.min(narrowestWidth, container.width);
  return (
    fitWidth - width - THREAD_DETAILS_CARD_GAP - DETAILS_CARD_CLEARANCE - lane.padding >=
    lane.minChatWidth
  );
}

export function resolveThreadDetailsCardLayout({
  container,
  narrowestWidth = container.width,
  width,
  lane,
  frame,
  overlapsDetailsCard = false,
  topInset = 0,
  composerHeight = 0,
  popoverWhenNarrow = false,
}: {
  container: { width: number; height: number };
  narrowestWidth?: number;
  /** The measured --thread-details-panel-width, which scales with the interface font size. */
  width: number;
  lane: { padding: number; minChatWidth: number };
  frame: PreviewMiniPlayerFrame | null;
  overlapsDetailsCard?: boolean;
  topInset?: number;
  composerHeight?: number;
  /** Phones only: a docked card would cover every thread there, since it starts open. */
  popoverWhenNarrow?: boolean;
}) {
  const gap = THREAD_DETAILS_CARD_GAP;
  const x = container.width - width - gap;
  const overlaysChat = !detailsCardFitsBesideChat({ container, narrowestWidth, width, lane });
  const unmeasured = container.width === 0 || container.height === 0;
  if (unmeasured || (overlaysChat && popoverWhenNarrow)) return null;
  const y = gap + topInset;
  // Over the chat, the card stops above the composer so Send stays reachable.
  const available = Math.max(0, container.height - y - gap);
  const maxHeight = overlaysChat ? available - composerHeight : available;
  const fittingHeight =
    overlapsDetailsCard && frame && frame.x + frame.width > x - gap && frame.x < x + width + gap
      ? Math.min(maxHeight, frame.y - y - gap)
      : maxHeight;
  // A short canvas or a preview over the card shrinks it, but never hides it.
  const height = Math.max(Math.min(160, available), fittingHeight);
  return {
    x,
    right: gap,
    width,
    y,
    height,
  } as const;
}
