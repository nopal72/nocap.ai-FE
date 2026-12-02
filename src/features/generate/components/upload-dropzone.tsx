"use client";

import Image from "next/image";
import { Upload } from "lucide-react";
import { useRef, type ChangeEvent, type DragEvent } from "react";

interface UploadDropzoneProps {
  preview: string | null;
  onFileSelect: (file: File) => void;
}

export function UploadDropzone({ preview, onFileSelect }: UploadDropzoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSelectFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.classList.add("border-cyan-400");
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.classList.remove("border-cyan-400");
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.classList.remove("border-cyan-400");

    const file = event.dataTransfer.files?.[0];
    if (file?.type.startsWith("image/")) {
      onFileSelect(file);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleSelectFileClick}
      className="mb-6 cursor-pointer rounded-2xl border-2 border-dashed border-gray-600 p-12 transition-colors duration-300 hover:border-cyan-400"
    >
      {preview ? (
        <div className="flex flex-col items-center gap-4">
          <Image
            src={preview}
            alt="preview"
            className="max-h-48 rounded-lg object-cover"
            width={300}
            height={200}
          />
          <p className="text-sm text-gray-400">Click atau drag untuk ubah file</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <Upload size={48} className="text-cyan-400" />
          <p className="text-lg text-gray-300">Drag file anda kesini</p>
          <p className="text-sm text-gray-500">atau klik tombol di bawah</p>
        </div>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
}
