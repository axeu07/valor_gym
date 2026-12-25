/**
 * Media registry. Asset data comes from media-manifest.json, which `npm run media` regenerates.
 * Which asset goes in which section is set in content.ts.
 */
import manifest from "./media-manifest.json";

export type VideoAsset = {
  id: string;
  label: string;
  width: number;
  height: number;
  duration: number;
  mp4: string;
  webm: string;
  poster: string;
  posterAvif: string;
  /** tiny blurred webp data URI */
  placeholder: string;
};

export type ImageAsset = {
  id: string;
  label: string;
  width: number;
  height: number;
  widths: number[];
  /** base path; files are `${base}-${w}.avif|webp` */
  base: string;
  placeholder: string;
};

type BgVariant = { width: number; height: number; widths: number[]; base: string };
/** Full-bleed section background: `pano` is served ≥768px, `portrait` below (see backgrounds in media.config.mjs). */
export type BgAsset = { id: string; label: string; pano: BgVariant; portrait: BgVariant; placeholder: string };

type Manifest = { videos: Record<string, VideoAsset>; images: Record<string, ImageAsset>; backgrounds: Record<string, BgAsset> };
const m = manifest as Manifest;

/** Prefix a /public path with the site's base path (next.config.ts). */
export const asset = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${p}`;

const each = <T,>(o: Record<string, T>, fn: (v: T) => T) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fn(v)]));
const rebase = <T extends { base: string }>(v: T): T => ({ ...v, base: asset(v.base) });

export const videos = each(m.videos, (v) => ({ ...v, mp4: asset(v.mp4), webm: asset(v.webm), poster: asset(v.poster), posterAvif: asset(v.posterAvif) }));
export const images = each(m.images, rebase);
export const backgrounds = each(m.backgrounds, (b) => ({ ...b, pano: rebase(b.pano), portrait: rebase(b.portrait) }));

export const srcSet = (img: { widths: number[]; base: string }, ext: "avif" | "webp") => img.widths.map((w) => `${img.base}-${w}.${ext} ${w}w`).join(", ");
/** Media query that switches a background from portrait to pano. */
export const BG_WIDE = "(min-width: 768px)";
