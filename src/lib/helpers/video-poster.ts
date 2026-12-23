export type Poster = { blob: Blob; width: number; height: number; durationSec: number };

const encode = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.8));

/** Grabs a frame about 1s in. Returns null if the browser can't decode the video. */
export function makePoster(file: File): Promise<Poster | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    const finish = (result: Poster | null) => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(result);
    };
    const timer = setTimeout(() => finish(null), 10_000);

    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.onerror = () => finish(null);
    video.onloadedmetadata = () => {
      video.currentTime = Math.min(1, (video.duration || 0) / 2);
    };
    video.onseeked = async () => {
      const { videoWidth: w, videoHeight: h } = video;
      if (!w || !h) return finish(null); // audio-only or unreadable
      const scale = Math.min(1, 960 / Math.max(w, h));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);

      let blob = await encode(canvas, 'image/webp');
      if (blob?.type !== 'image/webp') blob = await encode(canvas, 'image/jpeg');
      finish(blob ? { blob, width: w, height: h, durationSec: Math.round(video.duration) } : null);
    };
    video.src = url;
  });
}
