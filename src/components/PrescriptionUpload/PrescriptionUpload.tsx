import React, { useRef, useState } from 'react';
import { FileCheck2, FileText, Trash2, UploadCloud } from 'lucide-react';
import type { UploadedPrescription } from '../../types';

interface PrescriptionUploadProps {
  prescription: UploadedPrescription | null;
  onChange: (rx: UploadedPrescription | null) => void;
}

const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export const PrescriptionUpload: React.FC<PrescriptionUploadProps> = ({
  prescription,
  onChange,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File | undefined) => {
    setError('');
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please upload a PDF, JPG, PNG, or WEBP prescription file.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('File size must be under 5 MB.');
      return;
    }

    const baseInfo: UploadedPrescription = {
      id: `rx-${Date.now()}`,
      fileName: file.name,
      fileType: file.type,
      fileSizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
    };

    if (file.type.startsWith('image/') && file.size <= 750 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        onChange({
          ...baseInfo,
          previewDataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      onChange(baseInfo);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleFile(e.target.files?.[0])}
        className="hidden"
      />

      {!prescription ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition ${
            isDragging
              ? 'border-[#0E9AA7] bg-[#E6F6F7]/70'
              : 'border-slate-200 bg-slate-50/70 hover:border-[#0E9AA7]/50 hover:bg-[#E6F6F7]/40'
          }`}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F6F7] text-[#0E9AA7]">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="mt-2.5 text-sm font-bold text-[#0A2540]">
            Upload Doctor Prescription <span className="font-normal text-[#4B5F78]">(Optional)</span>
          </p>
          <p className="mt-1 text-xs text-[#4B5F78]">
            Drag & drop or click to select PDF, JPG, PNG (Max 5 MB)
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#16A36A]/35 bg-[#16A36A]/5 p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            {prescription.previewDataUrl ? (
              <img
                src={prescription.previewDataUrl}
                alt="Prescription preview"
                className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#16A36A]/15 text-[#16A36A]">
                <FileText className="h-5 w-5" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <FileCheck2 className="h-4 w-4 shrink-0 text-[#16A36A]" />
                <p className="truncate text-sm font-bold text-[#0A2540]">{prescription.fileName}</p>
              </div>
              <p className="text-xs text-[#4B5F78]">
                {(prescription.fileSizeBytes / 1024).toFixed(1)} KB • Attached for lab review
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0E9AA7] hover:bg-slate-50"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              aria-label="Remove prescription"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {error && <p className="mt-1.5 text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
};
