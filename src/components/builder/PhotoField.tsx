"use client";
import { Camera } from "lucide-react";
import { useRef, useState } from "react";
import { SAMPLE_PHOTOS } from "@/lib/sample";

type Crop = { zoom: number; x: number; y: number };
const SIZE = 480;
/** A square cut from the picture. Portraits start near the top, where the face usually is. */
function cut(img: ImageBitmap, { zoom, x, y }: Crop) {
  const side = Math.min(img.width, img.height) / zoom, c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, (img.width - side) * x, (img.height - side) * y, side, side, 0, 0, SIZE, SIZE);
  return c.toDataURL("image/jpeg", 0.85);
}
const Slide = ({ label, value, min = 0, max = 1, set }: { label: string; value: number; min?: number; max?: number; set: (n: number) => void }) => <label className="flex items-center gap-3 text-[15px]"><span className="w-24 flex-none">{label}</span><input type="range" className="h-7 w-full accent-ink" min={min} max={max} step={0.01} value={value} onChange={(e) => set(Number(e.target.value))} /></label>;

export function PhotoField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null), [error, setError] = useState(""), [over, setOver] = useState(false);
  const [img, setImg] = useState<ImageBitmap | null>(null), [crop, setCrop] = useState<Crop>({ zoom: 1, x: 0.5, y: 0.5 });
  const example = SAMPLE_PHOTOS.some((p) => p === value);
  const load = async (f: File) => {
    setError("");
    try {
      const next = await createImageBitmap(f), start = { zoom: 1, x: 0.5, y: next.height > next.width ? 0.2 : 0.5 };
      onChange(cut(next, start)); setImg(next); setCrop(start);
    } catch { setError("That image could not be opened. Use a JPG or PNG."); }
  };
  const move = (p: Partial<Crop>) => { const n = { ...crop, ...p }; setCrop(n); if (img) onChange(cut(img, n)); };
  return (
    <div className={`rounded-2xl border-[1.5px] border-dashed p-3.5 ${over ? "border-ink bg-lime" : "border-ink/30 bg-white"}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) load(f); }}>
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? <img src={value} alt={example ? "Example photo" : "Your photo"} className="size-[72px] flex-none rounded-xl object-cover" /> : <span className="grid size-[72px] flex-none place-items-center rounded-xl bg-lime"><Camera className="size-7" aria-hidden /></span>}
        <div className="min-w-0"><p className="font-semibold">{example ? "This is an example photo" : value ? "Your photo" : "Add your photo"}</p><p className="text-[15px] leading-snug text-soft">{value && !example ? "Works in every template." : "Optional. Drop a JPG or PNG here, or choose one."}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2"><button type="button" className="btn btn-main btn-sm" onClick={() => ref.current?.click()}>{value && !example ? "Change photo" : "Upload photo"}</button>{value && <button type="button" className="tap font-medium underline" onClick={() => { onChange(""); setImg(null); }}>Remove</button>}</div></div>
      </div>
      {img && value && !example && <div className="mt-3 border-t border-line pt-2"><p className="text-sm text-soft">Which part of the picture shows</p><Slide label="Zoom" min={1} max={3} value={crop.zoom} set={(zoom) => move({ zoom })} /><Slide label="Left, right" value={crop.x} set={(x) => move({ x })} /><Slide label="Up, down" value={crop.y} set={(y) => move({ y })} /></div>}
      <input ref={ref} type="file" accept="image/*" aria-label="Photo file" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) load(f); }} />
      {error && <p role="alert" className="mt-2 text-danger">{error}</p>}
    </div>
  );
}
