import React, { useRef, useState } from 'react';
import {
  Upload,
  X,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';

interface ImageDropUploaderProps {
  token: string;
  images: string[];
  multiple?: boolean;
  label: string;
  helperText?: string;
  onChange: (nextImages: string[]) => void;
  onNotify?: (type: 'success' | 'error', message: string) => void;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export const ImageDropUploader: React.FC<ImageDropUploaderProps> = ({
  token,
  images,
  multiple = false,
  label,
  helperText,
  onChange,
  onNotify,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [previewPendingUrls, setPreviewPendingUrls] = useState<string[]>([]);

  const uploadSingleFile = async (file: File): Promise<string | null> => {
    if (!file.type.startsWith('image/')) {
      onNotify?.('error', `Skipped "${file.name}": only image files are supported.`);
      return null;
    }
    if (file.size > 6 * 1024 * 1024) {
      onNotify?.('error', `"${file.name}" exceeds the 6 MB image limit.`);
      return null;
    }

    const dataBase64 = await fileToBase64(file);
    if (token.startsWith('local-admin-')) {
      return dataBase64;
    }
    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          dataBase64,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json') || res.status === 404 || res.status === 405) {
        return dataBase64;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Image upload failed.');
      }
      return data.url as string;
    } catch {
      return dataBase64;
    }
  };

  const handleFiles = async (fileList: FileList | null, targetReplaceIdx: number | null = null) => {
    if (!fileList || fileList.length === 0) return;
    const files = multiple && targetReplaceIdx === null ? Array.from(fileList) : [fileList[0]];

    const objectPreviews = files.map((f) => URL.createObjectURL(f));
    setPreviewPendingUrls(objectPreviews);
    setUploadingCount(files.length);

    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadSingleFile(file);
        if (url) uploadedUrls.push(url);
      }

      if (uploadedUrls.length > 0) {
        if (targetReplaceIdx !== null) {
          const next = [...images];
          next[targetReplaceIdx] = uploadedUrls[0];
          onChange(next);
          onNotify?.('success', 'Image replaced and preview ready.');
        } else if (multiple) {
          onChange([...images, ...uploadedUrls]);
          onNotify?.(
            'success',
            `${uploadedUrls.length} image${uploadedUrls.length > 1 ? 's' : ''} uploaded.`
          );
        } else {
          onChange([uploadedUrls[0]]);
          onNotify?.('success', 'Image uploaded and ready to save.');
        }
      }
    } catch (err) {
      onNotify?.('error', err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      objectPreviews.forEach((url) => URL.revokeObjectURL(url));
      setPreviewPendingUrls([]);
      setUploadingCount(0);
      setReplaceIndex(null);
      if (inputRef.current) inputRef.current.value = '';
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  const handleRemoveAt = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const handleMove = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#E8E8E8]">
          {label}
        </label>
        {helperText && (
          <span className="text-[11px] text-[#BDBDBD]">{helperText}</span>
        )}
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFiles(e.dataTransfer.files, null);
        }}
        onClick={() => inputRef.current?.click()}
        className={`border border-dashed p-5 text-center transition-colors cursor-pointer ${
          isDragging
            ? 'border-white bg-white/10'
            : 'border-white/25 bg-[#121212] hover:border-white/60 hover:bg-[#161616]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple={multiple}
          onChange={(e) => void handleFiles(e.target.files, null)}
          className="hidden"
        />
        <input
          ref={replaceInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={(e) => void handleFiles(e.target.files, replaceIndex)}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-2">
          {uploadingCount > 0 ? (
            <Loader2 className="w-5 h-5 text-white animate-spin" />
          ) : (
            <Upload className="w-5 h-5 text-white/80" />
          )}
          <div className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-white">
            {uploadingCount > 0
              ? `Uploading ${uploadingCount} file${uploadingCount > 1 ? 's' : ''}...`
              : multiple
              ? 'Drag & drop photos or click to upload'
              : images.length > 0
              ? 'Drag & drop or click to replace image'
              : 'Drag & drop image or click to upload'}
          </div>
          <div className="text-[11px] text-[#BDBDBD]">
            JPG, PNG, WEBP or GIF up to 6 MB
          </div>
        </div>
      </div>

      {/* Instant Pre-Upload Preview Strip */}
      {previewPendingUrls.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {previewPendingUrls.map((previewUrl, idx) => (
            <div
              key={idx}
              className="relative aspect-square bg-[#181818] border border-white/30 overflow-hidden opacity-70"
            >
              <img src={previewUrl} alt="Uploading preview" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center font-mono-tabular text-[10px] uppercase tracking-wider text-white">
                Uploading...
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Uploaded / Active Image Gallery Preview with Replace, Remove & Reorder */}
      {images.length > 0 ? (
        <div
          className={`grid gap-3 ${
            multiple ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1 max-w-sm'
          }`}
        >
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative bg-[#141414] border border-white/20 overflow-hidden"
            >
              <div className={multiple ? 'aspect-[4/5]' : 'aspect-[16/10]'}>
                <img
                  src={url}
                  alt={`Preview ${idx + 1}`}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              {idx === 0 && multiple && (
                <div className="absolute top-2 left-2 bg-black/85 border border-white/20 px-2 py-0.5 font-mono-tabular text-[9px] uppercase tracking-[0.14em] text-white">
                  PRIMARY
                </div>
              )}

              <div className="p-2 bg-[#0B0B0B] border-t border-white/10 flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  {multiple && images.length > 1 && (
                    <>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        title="Move Earlier"
                        className="p-1.5 border border-white/15 text-white/80 hover:border-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === images.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        title="Move Later"
                        className="p-1.5 border border-white/15 text-white/80 hover:border-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1 ml-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceIndex(idx);
                      replaceInputRef.current?.click();
                    }}
                    title="Replace Image"
                    className="px-2 py-1 border border-white/20 text-[10px] font-mono-tabular uppercase tracking-wider text-white hover:bg-white hover:text-[#0B0B0B] transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveAt(idx)}
                    title="Remove Image"
                    className="p-1.5 border border-white/20 text-[#BDBDBD] hover:text-white hover:border-white transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 border border-white/10 bg-[#0F0F0F] flex items-center gap-3 text-xs text-[#BDBDBD]">
          <ImageIcon className="w-4 h-4 shrink-0" />
          <span>No image selected yet.</span>
        </div>
      )}
    </div>
  );
};
