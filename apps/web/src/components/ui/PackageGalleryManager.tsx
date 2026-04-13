'use client';
import Image from 'next/image';
import { Crown, X, Check } from 'lucide-react';
import { CloudinaryUploader } from './CloudinaryUploader';
import { cn } from '@/lib/utils/cn';

interface Props {
  images: string[];
  coverUrl: string;
  onChange: (images: string[], cover: string) => void;
}

export function PackageGalleryManager({ images, coverUrl, onChange }: Props) {
  function addImages(urls: string[]) {
    const next = [...images, ...urls.filter(u => !images.includes(u))];
    onChange(next, coverUrl || next[0]);
  }

  function remove(url: string) {
    const next = images.filter(u => u !== url);
    // If we removed the cover, pick the first remaining or empty
    const nextCover = url === coverUrl ? (next[0] ?? '') : coverUrl;
    onChange(next, nextCover);
  }

  function setCover(url: string) {
    onChange(images, url);
  }

  return (
    <div className="space-y-3">
      {/* Grid of current images */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {images.map(url => {
            const isCover = url === coverUrl;
            return (
              <div key={url} className={cn('relative group rounded-xl overflow-hidden bg-sand-100 aspect-video', isCover && 'ring-2 ring-forest-500')}>
                <Image src={url} alt="" fill className="object-cover" sizes="150px" unoptimized />

                {/* Cover badge */}
                {isCover && (
                  <div className="absolute top-1.5 left-1.5 flex items-center gap-1 bg-forest-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    <Crown className="h-2.5 w-2.5" />
                    Cover
                  </div>
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100">
                  {!isCover && (
                    <button
                      type="button"
                      onClick={() => setCover(url)}
                      title="Set as cover"
                      className="h-7 w-7 rounded-lg bg-forest-600 text-white flex items-center justify-center hover:bg-forest-700 transition-colors"
                    >
                      <Crown className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(url)}
                    title="Remove"
                    className="h-7 w-7 rounded-lg bg-red-600 text-white flex items-center justify-center hover:bg-red-700 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload area */}
      <CloudinaryUploader onUploaded={addImages} multiple compact={images.length > 0} />

      {images.length > 0 && (
        <p className="text-xs text-sand-400">
          <span className="inline-flex items-center gap-1"><Crown className="h-3 w-3 text-forest-500" /> = cover image shown in listings and hero.</span>
          {' '}Hover any image to change cover or remove it.
        </p>
      )}
    </div>
  );
}
