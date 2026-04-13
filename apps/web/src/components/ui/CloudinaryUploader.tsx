'use client';
import { useRef, useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export async function uploadToCloudinary(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/upload', { method: 'POST', body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Upload failed');
  return data.url as string;
}

interface Props {
  onUploaded: (urls: string[]) => void;
  multiple?: boolean;
  className?: string;
  compact?: boolean;
}

export function CloudinaryUploader({ onUploaded, multiple = true, className, compact }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setProgress(0);
    const urls: string[] = [];
    const total = files.length;
    for (let i = 0; i < total; i++) {
      try {
        const url = await uploadToCloudinary(files[i]);
        urls.push(url);
        setProgress(Math.round(((i + 1) / total) * 100));
      } catch {
        // skip failed file
      }
    }
    setUploading(false);
    setProgress(0);
    if (urls.length > 0) onUploaded(urls);
  }

  return (
    <div
      className={cn(
        'relative border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer',
        dragOver ? 'border-forest-500 bg-forest-50' : 'border-sand-200 hover:border-forest-400 bg-sand-50 hover:bg-forest-50/40',
        compact ? 'p-4' : 'p-8',
        className
      )}
      onClick={() => !uploading && inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />

      {uploading ? (
        <div className="flex flex-col items-center gap-3 pointer-events-none">
          <Loader2 className="h-7 w-7 text-forest-500 animate-spin" />
          <p className="text-sm font-semibold text-forest-600">Uploading… {progress}%</p>
          <div className="w-full max-w-[180px] h-1.5 bg-sand-200 rounded-full overflow-hidden">
            <div className="h-full bg-forest-500 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : (
        <div className={cn('flex flex-col items-center gap-2 text-center pointer-events-none', compact && 'gap-1')}>
          <Upload className={cn('text-sand-400', compact ? 'h-5 w-5' : 'h-8 w-8')} />
          <p className={cn('font-semibold text-sand-600', compact ? 'text-xs' : 'text-sm')}>
            {compact ? 'Upload images' : 'Drop images here or click to browse'}
          </p>
          {!compact && <p className="text-xs text-sand-400">JPG, PNG, WEBP — max 10MB each</p>}
        </div>
      )}
    </div>
  );
}
