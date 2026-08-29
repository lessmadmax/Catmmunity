import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';

interface ImageUploaderProps {
  onFileChange: (file: File | null) => void;
  previewUrl?: string;
}

const ImageUploader = ({ onFileChange, previewUrl }: ImageUploaderProps) => {
  const [preview, setPreview] = useState<string | null>(previewUrl || null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        onFileChange(file);
        const reader = new FileReader();
        reader.onload = () => setPreview(reader.result as string);
        reader.readAsDataURL(file);
      }
    },
    [onFileChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    onDropRejected: () => {
      alert('10MB 이하의 이미지 파일만 업로드 가능합니다.');
    },
  });

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    onFileChange(null);
  };

  return (
    <div
      {...getRootProps()}
      className={`relative w-full aspect-video sm:aspect-square max-w-lg mx-auto rounded-2xl border-2 border-dashed transition-all cursor-pointer flex items-center justify-center overflow-hidden ${
        isDragActive
          ? 'border-primary bg-primary/5 scale-[1.02]'
          : preview
          ? 'border-gray-200'
          : 'border-gray-300 bg-gray-50 hover:border-primary hover:bg-primary/5'
      }`}
    >
      <input {...getInputProps()} />

      {preview ? (
        <>
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          <button
            onClick={handleRemove}
            className="absolute top-3 right-3 w-8 h-8 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
          >
            ✕
          </button>
          <div className="absolute bottom-3 left-3 bg-black/60 text-white text-xs px-3 py-1 rounded-full">
            클릭해서 사진 바꾸기
          </div>
        </>
      ) : (
        <div className="text-center p-8">
          <div className="text-6xl mb-4">🐱</div>
          <p className="text-lg font-medium text-gray-700 mb-2">
            {isDragActive ? '이곳에 사진을 놓아주세요!' : '고양이 사진을 드래그하거나 클릭하세요'}
          </p>
          <p className="text-sm text-gray-500">PNG, JPG, GIF, WEBP (최대 10MB)</p>
          <div className="mt-4 inline-flex items-center px-4 py-2 bg-primary text-white text-sm rounded-full shadow-sm hover:bg-primary/90 transition-colors">
            📷 사진 선택하기
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
