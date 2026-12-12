import { EnvironmentId, ThreadId } from "@t3tools/contracts";
import { describe, expect, it } from "vite-plus/test";
import {
  createChatCanvasStore,
  resolveChatCanvasModel,
  type ChatCanvasMeasurements,
} from "./canvasStore";

const threadRef = {
  environmentId: EnvironmentId.make("environment-1"),
  threadId: ThreadId.make("thread-1"),
};
const measurements = (width: number, height = 900): ChatCanvasMeasurements => ({
  width,
  height,
  padding: 48,
  maxChatWidth: 768,
  maxHtmlPreviewWidth: 768,
  minChatWidth: 640,
  detailsCardWidth: 280,
  composerHeight: 180,
  timelineGutter: 0,
  findBar: null,
});

describe("chat canvas model", () => {
  it("keeps the details card docked at any width, except on phones", () => {
    const resolve = (width: number, phone = false, open = true, height = 900) =>
      resolveChatCanvasModel({
        measurements: { ...measurements(width, height), detailsCardPopoverWhenNarrow: phone },
        detailsCardMeasurement: null,
        threadRef,
        preview: null,
        detailsCardInlineOpen: open,
      });
    expect(resolve(1400).detailsCardMode).toBe("inline");
    expect(resolve(400).detailsCardMode).toBe("inline");
    expect(resolve(400, true).detailsCardMode).toBe("popover");

    // Over a narrow chat, the open card changes nothing about the chat and clears the composer.
    expect(resolve(900).layout.chat).toEqual(resolve(900, false, false).layout.chat);
    expect(resolve(900).detailsCardPlacement?.height).toBe(696);
    expect(resolve(900, false, true, 150).detailsCardPlacement?.height).toBe(126);
  });

  it("keeps state identity when a measurement repeats", () => {
    const store = createChatCanvasStore();
    store.getState().setMeasurements(measurements(1400), false);
    const before = store.getState();
    store.getState().setMeasurements(measurements(1400), false);
    store.getState().measureDetailsCard({ threadRef, width: 280, fullContentHeight: 300 });
    const measured = store.getState();
    store.getState().measureDetailsCard({ threadRef, width: 280, fullContentHeight: 300 });
    expect(measured.measurements).toBe(before.measurements);
    expect(store.getState()).toBe(measured);
    store.getState().setMeasurements({ ...measurements(1400), narrowestWidth: 900 }, false);
    expect(store.getState().measurements.narrowestWidth).toBe(900);
    expect(store.getState()).not.toBe(measured);
  });
});
