import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';

import { FilePreviewBase64Input, FilePreviewItem, FilePreviewKind, ResolvedFilePreviewItem } from '../models/file-preview.models';
import { detectFileKind } from './file-kind-detector';
import { base64InputToDataUrl, isBase64Input as isBase64InputSource, sanitizeSourceUrl } from './renderers/source-utils';
import { PdfRenderer } from './renderers/pdf-renderer';

/**
 * Core service for the Material Addons File Preview component.
 *
 * Responsibilities:
 *  - Detecting file kind from MIME type / extension
 *  - Resolving any source format (URL, data URI, Base64 input, Blob, ArrayBuffer) to a URL
 *  - Generating rasterised PDF thumbnails via pdfjs-dist (optional — gracefully falls back to icon)
 *  - Triggering browser file downloads
 *  - Cleaning up blob object URLs on destroy
 *
 * Note: DOCX rendering is now component-driven via DocxPreviewComponent for both full preview
 * and thumbnail modes. The service no longer renders DOCX content; it only detects the kind
 * and resolves the source URL. The dialog and gallery handle rendering.
 */
const MAX_VIDEO_THUMBNAIL_EDGE = 480;

@Injectable()
export class FilePreviewService {
  /** Tracks object URLs created by this service so they can be revoked on destroy. */
  private readonly objectUrls = new Set<string>();
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT, { optional: true });
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly pdfRenderer = inject(PdfRenderer, { optional: true });

  // ------------------------------------------------------------------
  // Public API
  // ------------------------------------------------------------------

  /** Resolves an array of FilePreviewItems in parallel. */
  async resolveItems(
    items: FilePreviewItem[],
    thumbnailConfig: { generatePdfThumbnails?: boolean; generateDocxThumbnails?: boolean; generateVideoThumbnails?: boolean } = {},
  ): Promise<ResolvedFilePreviewItem[]> {
    if (items.length === 0) {
      return [];
    }

    const maxConcurrent = Math.min(4, items.length);
    const resolved = new Array<ResolvedFilePreviewItem>(items.length);
    let cursor = 0;

    await Promise.all(
      Array.from({ length: maxConcurrent }, async () => {
        while (true) {
          const index = cursor++;
          if (index >= items.length) {
            return;
          }
          resolved[index] = await this.resolveItem(items[index], thumbnailConfig);
        }
      }),
    );

    return resolved;
  }

  /**
   * Resolves a single FilePreviewItem:
   *  1. Detects the rendering kind (image / pdf / docx / unknown)
   *  2. Converts the source to a URL usable by <img>, <object>, or fetch
   *  3. Generates a thumbnail URL if none is supplied
   */
  async resolveItem(
    item: FilePreviewItem,
    thumbnailConfig: { generatePdfThumbnails?: boolean; generateDocxThumbnails?: boolean; generateVideoThumbnails?: boolean } = {},
  ): Promise<ResolvedFilePreviewItem> {
    const kind = this.detectKind(item);
    const resolvedPreviewUrl = this.sanitizeResolvedUrl(item.previewUrl) ?? this.resolveSourceUrl(item.source);

    let resolvedThumbnailUrl = this.sanitizeResolvedUrl(item.thumbnailUrl);
    if (!resolvedThumbnailUrl) {
      if (kind === 'image') {
        // Current image strategy: use resolved preview URL directly as thumbnail.
        resolvedThumbnailUrl = resolvedPreviewUrl;
      } else if (kind === 'pdf' && thumbnailConfig.generatePdfThumbnails && resolvedPreviewUrl) {
        resolvedThumbnailUrl = await this.tryGeneratePdfThumbnail(item.source, resolvedPreviewUrl);
      } else if (kind === 'video' && thumbnailConfig.generateVideoThumbnails && resolvedPreviewUrl) {
        resolvedThumbnailUrl = await this.tryGenerateVideoThumbnail(resolvedPreviewUrl);
      }
      // DOCX thumbnails are now component-driven (DocxPreviewComponent with scaling via CSS transform).
      // The gallery defers rendering the component until the tile scrolls into view (@defer on viewport),
      // and falls back to an icon if rendering fails.
    }

    return {
      ...item,
      kind,
      extension: this.getExtension(item.name),
      resolvedPreviewUrl,
      resolvedThumbnailUrl,
    };
  }

  /**
   * Detects the rendering kind from MIME type and/or file extension.
   * Extension-based detection serves as a reliable fallback for
   * scenarios where the MIME type is generic (e.g. 'application/octet-stream').
   */
  detectKind(item: Pick<FilePreviewItem, 'mimeType' | 'name'>): FilePreviewKind {
    const mimeType = item.mimeType?.toLowerCase() ?? '';
    const extension = this.getExtension(item.name);
    return detectFileKind(mimeType, extension);
  }

  /**
   * Attempts to generate a rasterised first-page thumbnail for a PDF source.
   * Requires `pdfjs-dist` to be installed in the host application.
   * Returns undefined (triggering icon fallback) if the library is absent or rendering fails.
   *
   * To install: npm install pdfjs-dist
   */
  async tryGeneratePdfThumbnail(source: FilePreviewItem['source'], resolvedUrl: string): Promise<string | undefined> {
    if (!this.pdfRenderer) {
      return undefined;
    }

    try {
      const blob = await this.pdfRenderer.generateThumbnail(source, resolvedUrl);
      if (!blob) {
        return undefined;
      }
      return this.createObjectUrl(blob);
    } catch {
      // Rendering failed (corrupted PDF, worker unavailable, etc.) — use icon
      return undefined;
    }
  }

  /**
   * Captures an early frame of a video on a canvas and returns it as an object URL.
   * Returns undefined (triggering icon fallback) when the frame cannot be captured.
   */
  async tryGenerateVideoThumbnail(resolvedUrl: string): Promise<string | undefined> {
    if (!this.isBrowser || !this.document) {
      return undefined;
    }
    try {
      const blob = await this.captureVideoFrame(resolvedUrl);
      return blob ? this.createObjectUrl(blob) : undefined;
    } catch {
      return undefined;
    }
  }

  private captureVideoFrame(url: string, timeoutMs = 10000): Promise<Blob | null> {
    const doc = this.document!;
    return new Promise((resolve) => {
      const video = doc.createElement('video');
      let settled = false;
      const finish = (blob: Blob | null) => {
        if (settled) {
          return;
        }
        settled = true;
        clearTimeout(timer);
        video.removeAttribute('src');
        video.load();
        resolve(blob);
      };
      const timer = setTimeout(() => finish(null), timeoutMs);

      video.muted = true;
      video.preload = 'auto';
      video.crossOrigin = 'anonymous';
      video.addEventListener('error', () => finish(null));
      video.addEventListener('loadedmetadata', () => {
        const duration = Number.isFinite(video.duration) ? video.duration : 0;
        video.currentTime = Math.min(1, duration / 10);
      });
      video.addEventListener('seeked', () => {
        if (!video.videoWidth || !video.videoHeight) {
          finish(null);
          return;
        }
        const scale = Math.min(1, MAX_VIDEO_THUMBNAIL_EDGE / Math.max(video.videoWidth, video.videoHeight));
        const canvas = doc.createElement('canvas');
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        const context = canvas.getContext('2d');
        if (!context) {
          finish(null);
          return;
        }
        try {
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => finish(blob), 'image/jpeg', 0.8);
        } catch {
          // Tainted canvas (cross-origin without CORS)
          finish(null);
        }
      });
      video.src = url;
    });
  }

  /** Triggers a browser download for the resolved file. */
  download(item: ResolvedFilePreviewItem): void {
    const href = this.sanitizeResolvedUrl(item.resolvedPreviewUrl);
    if (!href || !this.isBrowser || !this.document) {
      return;
    }
    const anchor = this.document.createElement('a');
    anchor.href = href;
    anchor.download = item.name;
    anchor.rel = 'noopener';
    this.document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  /**
   * Formats a byte count as a human-readable string (B / KB / MB).
   * Exposed for use in templates and tests.
   */
  formatFileSize(bytes?: number): string {
    if (bytes == null || bytes < 0) {
      return '';
    }
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  /** Revokes all object URLs created during this service's lifetime. Call on component destroy. */
  releaseResources(): void {
    if (this.canUseObjectUrls()) {
      this.objectUrls.forEach((url) => URL.revokeObjectURL(url));
    }
    this.objectUrls.clear();
  }

  /**
   * Keeps only currently used object URLs and revokes all others.
   * Useful for long-lived components receiving many list updates.
   */
  retainOnlyObjectUrls(urlsToKeep: Iterable<string | undefined>): void {
    if (!this.canUseObjectUrls()) {
      this.objectUrls.clear();
      return;
    }

    const keep = new Set<string>();
    for (const url of urlsToKeep) {
      if (url && this.objectUrls.has(url)) {
        keep.add(url);
      }
    }

    this.objectUrls.forEach((url) => {
      if (!keep.has(url)) {
        URL.revokeObjectURL(url);
        this.objectUrls.delete(url);
      }
    });
  }

  // ------------------------------------------------------------------
  // Private helpers
  // ------------------------------------------------------------------

  /**
   * Converts any accepted source format to a URL string.
   *
   * Accepted forms:
   *  - `string`                → returned as-is (data URI or http/https URL)
   *  - `FilePreviewBase64Input` → assembled into a data URI
   *  - `Blob | File`           → converted to an object URL (tracked for cleanup)
   *  - `ArrayBuffer`           → wrapped in a Blob, then object URL
   */
  resolveSourceUrl(source?: FilePreviewItem['source']): string | undefined {
    if (!source) {
      return undefined;
    }

    // ① Structured Base64 input (e.g. from carCAT backend API)
    if (this.isBase64Input(source)) {
      return this.base64InputToDataUrl(source);
    }

    // ② Plain string — data URI (data:image/png;base64,...) or http/https URL
    if (typeof source === 'string') {
      return this.sanitizeResolvedUrl(source);
    }

    // ③ Blob / File — create a revocable object URL
    if (source instanceof Blob) {
      return this.createObjectUrl(source);
    }

    // ④ ArrayBuffer — wrap in a generic Blob
    const blob = new Blob([source]);
    return this.createObjectUrl(blob);
  }

  /**
   * Type guard for `FilePreviewBase64Input`.
   * Checks for the shape `{ data: string; mimeType: string }`.
   */
  isBase64Input(source: FilePreviewItem['source']): source is FilePreviewBase64Input {
    return isBase64InputSource(source);
  }

  /**
   * Converts a `FilePreviewBase64Input` to a fully qualified data URI.
   * Accepts both raw base64 strings and pre-formed data URIs.
   */
  private base64InputToDataUrl(input: FilePreviewBase64Input): string {
    return base64InputToDataUrl(input);
  }

  private createObjectUrl(blob: Blob): string | undefined {
    // On server (SSR) do not create object URLs.
    if (!this.isBrowser) {
      return undefined;
    }

    try {
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        const objectUrl = URL.createObjectURL(blob);
        this.objectUrls.add(objectUrl);
        return objectUrl;
      }
    } catch {
      // ignore and fall through to synthetic fallback
    }

    // Fallback for browser-like test environments without URL.createObjectURL (JSDOM/Node):
    const synthetic = `blob:local/${this.objectUrls.size + 1}`;
    this.objectUrls.add(synthetic);
    return synthetic;
  }

  private canUseObjectUrls(): boolean {
    return (
      this.isBrowser && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && typeof URL.revokeObjectURL === 'function'
    );
  }

  private sanitizeResolvedUrl(url?: string): string | undefined {
    return url ? sanitizeSourceUrl(url, this.document?.baseURI) : undefined;
  }

  private getExtension(fileName: string): string {
    if (!fileName) {
      return '';
    }
    const parts = fileName.split('.');
    if (parts.length <= 1) {
      return '';
    }

    return parts[parts.length - 1].toLowerCase();
  }
}
