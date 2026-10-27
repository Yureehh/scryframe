/** Mapping for the first, untransformed top-frame video proof. */
export interface PointerSample {
  x: number; y: number; viewportWidth: number; viewportHeight: number;
  left: number; top: number; width: number; height: number;
  videoWidth: number; videoHeight: number;
  fit?: "contain" | "cover";
  videoTime?: number;
}
export function isViewport(value: unknown): value is {width:number; height:number} {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.width === "number" && typeof v.height === "number" &&
    Number.isInteger(v.width) && Number.isInteger(v.height) &&
    v.width > 0 && v.height > 0 && v.width <= 8192 && v.height <= 8192 && v.width * v.height <= 16777216;
}
export function isSample(value: unknown): value is PointerSample {
  if (value === null || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (record.videoTime===undefined || (typeof record.videoTime==="number" && Number.isFinite(record.videoTime) && record.videoTime>=0)) && (record.fit === undefined || record.fit === "contain" || record.fit === "cover") && ["x", "y", "viewportWidth", "viewportHeight", "left", "top", "width", "height", "videoWidth", "videoHeight"].every(key => typeof record[key] === "number" && Number.isFinite(record[key]));
}
export function mapPointer(sample: PointerSample, captureWidth: number, captureHeight: number) {
  const s = sample;
  if (![s.viewportWidth, s.viewportHeight, s.width, s.height, s.videoWidth, s.videoHeight, captureWidth, captureHeight].every(n => Number.isFinite(n) && n > 0)) return null;
  if (s.x < 0 || s.y < 0 || s.x >= s.viewportWidth || s.y >= s.viewportHeight) return null;
  // Reject mismatched/stale viewport geometry rather than silently scaling it.
  if (Math.abs(captureWidth / captureHeight / (s.viewportWidth / s.viewportHeight) - 1) > 0.02) return null;
  if (s.x < s.left || s.y < s.top || s.x >= s.left + s.width || s.y >= s.top + s.height) return null;
  const scale = s.fit === "cover" ? Math.max(s.width / s.videoWidth, s.height / s.videoHeight) : Math.min(s.width / s.videoWidth, s.height / s.videoHeight);
  const contentWidth = s.videoWidth * scale, contentHeight = s.videoHeight * scale;
  const left = s.left + (s.width - contentWidth) / 2, top = s.top + (s.height - contentHeight) / 2;
  if (s.x < left || s.x >= left + contentWidth || s.y < top || s.y >= top + contentHeight) return null;
  return {captureX: s.x * captureWidth / s.viewportWidth, captureY: s.y * captureHeight / s.viewportHeight,
    videoX: (s.x - left) / scale, videoY: (s.y - top) / scale};
}
