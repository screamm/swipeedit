import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Film, Image, X, Play, Pause } from 'lucide-react';

interface MediaFile {
  id: string;
  file: File;
  url: string;
  type: 'image' | 'video';
  duration?: number;
  thumbnail?: string;
}

interface MediaUploadProps {
  accept?: 'image' | 'video' | 'both';
  maxFiles?: number;
  maxSize?: number; // in MB
  onFilesChange: (files: MediaFile[]) => void;
  className?: string;
}

export const MediaUpload: React.FC<MediaUploadProps> = ({
  accept = 'both',
  maxFiles = 10,
  maxSize = 100,
  onFilesChange,
  className = ''
}) => {
  const [uploadedFiles, setUploadedFiles] = useState<MediaFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const acceptedFileTypes = {
    image: { 'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp'] },
    video: { 'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm'] },
    both: {
      'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
      'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm']
    }
  };

  const processVideoFile = async (file: File): Promise<{ duration: number; thumbnail: string }> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.preload = 'metadata';

      video.onloadedmetadata = () => {
        // Create thumbnail from first frame
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        video.currentTime = 1; // Go to 1 second to get a good frame

        video.onseeked = () => {
          ctx?.drawImage(video, 0, 0);
          const thumbnail = canvas.toDataURL('image/jpeg', 0.7);

          resolve({
            duration: video.duration,
            thumbnail
          });
        };
      };

      video.src = URL.createObjectURL(file);
    });
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setIsProcessing(true);

    const newMediaFiles: MediaFile[] = [];

    for (const file of acceptedFiles) {
      if (file.size > maxSize * 1024 * 1024) {
        alert(`Filen ${file.name} är för stor. Max storlek är ${maxSize}MB.`);
        continue;
      }

      const isVideo = file.type.startsWith('video/');
      const isImage = file.type.startsWith('image/');

      if (!isVideo && !isImage) {
        alert(`Filtypen för ${file.name} stöds inte.`);
        continue;
      }

      const mediaFile: MediaFile = {
        id: `${Date.now()}-${Math.random()}`,
        file,
        url: URL.createObjectURL(file),
        type: isVideo ? 'video' : 'image'
      };

      if (isVideo) {
        try {
          const { duration, thumbnail } = await processVideoFile(file);
          mediaFile.duration = duration;
          mediaFile.thumbnail = thumbnail;
        } catch (error) {
          console.error('Error processing video:', error);
        }
      }

      newMediaFiles.push(mediaFile);
    }

    const updatedFiles = [...uploadedFiles, ...newMediaFiles].slice(0, maxFiles);
    setUploadedFiles(updatedFiles);
    onFilesChange(updatedFiles);
    setIsProcessing(false);
  }, [uploadedFiles, maxFiles, maxSize, onFilesChange]);

  const removeFile = (id: string) => {
    const file = uploadedFiles.find(f => f.id === id);
    if (file) {
      URL.revokeObjectURL(file.url);
    }

    const updatedFiles = uploadedFiles.filter(f => f.id !== id);
    setUploadedFiles(updatedFiles);
    onFilesChange(updatedFiles);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedFileTypes[accept],
    maxFiles,
    disabled: isProcessing
  });

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={className}>
      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-primary hover:bg-accent'
        } ${isProcessing ? 'pointer-events-none opacity-50' : ''}`}
      >
        <input {...getInputProps()} />

        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Upload size={32} className="text-primary" />
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-2">
              {isDragActive ? 'Släpp filerna här' : 'Ladda upp media'}
            </h3>
            <p className="text-muted-foreground mb-2">
              Dra och släpp {accept === 'image' ? 'bilder' : accept === 'video' ? 'videos' : 'bilder eller videos'} här, eller klicka för att välja
            </p>
            <p className="text-sm text-muted-foreground">
              Max {maxFiles} filer, {maxSize}MB per fil
            </p>
          </div>

          {isProcessing && (
            <div className="text-sm text-primary">Bearbetar filer...</div>
          )}
        </div>
      </div>

      {/* Uploaded Files Grid */}
      {uploadedFiles.length > 0 && (
        <div className="mt-6">
          <h4 className="text-md font-semibold mb-3">Uppladdade filer ({uploadedFiles.length})</h4>
          <div className="grid grid-cols-3 gap-4">
            {uploadedFiles.map((mediaFile) => (
              <MediaFileCard
                key={mediaFile.id}
                mediaFile={mediaFile}
                onRemove={() => removeFile(mediaFile.id)}
                formatDuration={formatDuration}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MediaFileCard: React.FC<{
  mediaFile: MediaFile;
  onRemove: () => void;
  formatDuration: (seconds: number) => string;
}> = ({ mediaFile, onRemove, formatDuration }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="relative group bg-card rounded-lg overflow-hidden border">
      {/* Remove Button */}
      <button
        onClick={onRemove}
        className="absolute top-2 right-2 z-10 p-1 bg-black/70 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X size={16} />
      </button>

      {/* Media Preview */}
      <div className="aspect-video bg-muted relative">
        {mediaFile.type === 'video' ? (
          <>
            {mediaFile.thumbnail ? (
              <img
                src={mediaFile.thumbnail}
                alt="Video thumbnail"
                className="w-full h-full object-cover"
              />
            ) : (
              <video
                ref={videoRef}
                src={mediaFile.url}
                className="w-full h-full object-cover"
                onEnded={() => setIsPlaying(false)}
              />
            )}

            {/* Play/Pause Button */}
            <button
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              {isPlaying ? (
                <Pause size={24} className="text-white" />
              ) : (
                <Play size={24} className="text-white" />
              )}
            </button>

            {/* Duration Badge */}
            {mediaFile.duration && (
              <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                {formatDuration(mediaFile.duration)}
              </div>
            )}

            {/* Video Icon */}
            <div className="absolute top-2 left-2 bg-black/70 text-white p-1 rounded">
              <Film size={16} />
            </div>
          </>
        ) : (
          <>
            <img
              src={mediaFile.url}
              alt="Uploaded image"
              className="w-full h-full object-cover"
            />

            {/* Image Icon */}
            <div className="absolute top-2 left-2 bg-black/70 text-white p-1 rounded">
              <Image size={16} />
            </div>
          </>
        )}
      </div>

      {/* File Info */}
      <div className="p-3">
        <p className="text-sm font-medium truncate">{mediaFile.file.name}</p>
        <p className="text-xs text-muted-foreground">
          {(mediaFile.file.size / 1024 / 1024).toFixed(1)} MB
        </p>
      </div>
    </div>
  );
};