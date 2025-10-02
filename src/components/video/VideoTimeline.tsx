import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Scissors,
  Copy,
  Trash2,
  Plus,
  Settings,
  Maximize2
} from 'lucide-react';

interface VideoClip {
  id: string;
  name: string;
  url: string;
  duration: number;
  startTime: number;
  endTime: number;
  track: number;
  thumbnail?: string;
}

interface VideoTimelineProps {
  clips: VideoClip[];
  onClipsChange: (clips: VideoClip[]) => void;
  duration: number;
  onSeek: (time: number) => void;
  currentTime: number;
  isPlaying: boolean;
  onPlayPause: () => void;
}

export const VideoTimeline: React.FC<VideoTimelineProps> = ({
  clips,
  onClipsChange,
  duration,
  onSeek,
  currentTime,
  isPlaying,
  onPlayPause,
}) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [selectedClip, setSelectedClip] = useState<VideoClip | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [zoom, setZoom] = useState(1);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getTimelinePosition = (time: number) => {
    return (time / duration) * 100;
  };

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (timelineRef.current && !isDragging) {
      const rect = timelineRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const timePercent = (x / rect.width) * zoom;
      const clickTime = (timePercent * duration) / zoom;
      onSeek(Math.max(0, Math.min(duration, clickTime)));
    }
  };

  const duplicateClip = (clip: VideoClip) => {
    const newClip: VideoClip = {
      ...clip,
      id: `${clip.id}-copy-${Date.now()}`,
      startTime: clip.endTime,
      endTime: clip.endTime + (clip.endTime - clip.startTime),
    };
    onClipsChange([...clips, newClip]);
  };

  const deleteClip = (clipId: string) => {
    onClipsChange(clips.filter(c => c.id !== clipId));
  };

  const splitClip = (clip: VideoClip, splitTime: number) => {
    const splitPosition = clip.startTime + splitTime;
    const clip1: VideoClip = {
      ...clip,
      id: `${clip.id}-1`,
      endTime: splitPosition,
    };
    const clip2: VideoClip = {
      ...clip,
      id: `${clip.id}-2`,
      startTime: splitPosition,
    };

    const newClips = clips.filter(c => c.id !== clip.id);
    newClips.push(clip1, clip2);
    onClipsChange(newClips);
  };

  return (
    <div className="bg-gray-900 text-white p-4 rounded-lg">
      {/* Transport Controls */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSeek(Math.max(0, currentTime - 10))}
            className="p-2 hover:bg-gray-700 rounded-lg"
          >
            <SkipBack size={20} />
          </button>
          <button
            onClick={onPlayPause}
            className="p-3 bg-blue-600 hover:bg-blue-700 rounded-lg"
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} />}
          </button>
          <button
            onClick={() => onSeek(Math.min(duration, currentTime + 10))}
            className="p-2 hover:bg-gray-700 rounded-lg"
          >
            <SkipForward size={20} />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm font-mono">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-700 rounded-lg">
              <Volume2 size={16} />
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              defaultValue="1"
              className="w-20"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm">Zoom:</span>
            <input
              type="range"
              min="0.5"
              max="5"
              step="0.5"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-20"
            />
            <span className="text-sm">{zoom}x</span>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Time ruler */}
        <div className="h-8 bg-gray-800 rounded-t-lg relative overflow-hidden">
          {Array.from({ length: Math.ceil(duration / 10) }, (_, i) => (
            <div
              key={i}
              className="absolute top-0 h-full border-l border-gray-600"
              style={{ left: `${getTimelinePosition(i * 10) / zoom}%` }}
            >
              <span className="text-xs text-gray-400 ml-1">
                {formatTime(i * 10)}
              </span>
            </div>
          ))}
        </div>

        {/* Timeline tracks */}
        <div
          ref={timelineRef}
          className="relative bg-gray-800 rounded-b-lg cursor-pointer"
          style={{ height: '200px' }}
          onClick={handleTimelineClick}
        >
          {/* Playhead */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-30 pointer-events-none"
            style={{ left: `${getTimelinePosition(currentTime) / zoom}%` }}
          >
            <div className="absolute -top-2 -left-2 w-4 h-4 bg-red-500 rounded-full"></div>
          </div>

          {/* Video tracks */}
          {[0, 1, 2].map(trackIndex => (
            <div
              key={trackIndex}
              className="absolute w-full bg-gray-700 border-b border-gray-600"
              style={{
                top: `${trackIndex * 60}px`,
                height: '60px'
              }}
            >
              <div className="p-2 text-xs text-gray-400">
                Track {trackIndex + 1}
              </div>

              {/* Clips in this track */}
              {clips
                .filter(clip => clip.track === trackIndex)
                .map(clip => (
                  <div
                    key={clip.id}
                    className={`absolute top-2 bottom-2 bg-blue-600 rounded cursor-move border-2 ${
                      selectedClip?.id === clip.id ? 'border-yellow-400' : 'border-transparent'
                    } hover:border-blue-300 transition-colors`}
                    style={{
                      left: `${getTimelinePosition(clip.startTime) / zoom}%`,
                      width: `${getTimelinePosition(clip.endTime - clip.startTime) / zoom}%`
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedClip(clip);
                    }}
                  >
                    {/* Clip thumbnail */}
                    {clip.thumbnail && (
                      <img
                        src={clip.thumbnail}
                        alt={clip.name}
                        className="absolute inset-1 object-cover rounded opacity-50"
                      />
                    )}

                    {/* Clip info */}
                    <div className="absolute inset-2 flex flex-col justify-between">
                      <span className="text-xs font-medium truncate text-white">
                        {clip.name}
                      </span>
                      <span className="text-xs text-blue-200">
                        {formatTime(clip.endTime - clip.startTime)}
                      </span>
                    </div>

                    {/* Resize handles */}
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-yellow-400 opacity-0 hover:opacity-100 cursor-w-resize"></div>
                    <div className="absolute right-0 top-0 bottom-0 w-1 bg-yellow-400 opacity-0 hover:opacity-100 cursor-e-resize"></div>
                  </div>
                ))}
            </div>
          ))}\n        </div>\n      </div>\n\n      {/* Clip Controls */}\n      {selectedClip && (\n        <div className=\"mt-4 p-4 bg-gray-800 rounded-lg\">\n          <div className=\"flex items-center justify-between mb-3\">\n            <h3 className=\"font-medium\">{selectedClip.name}</h3>\n            <div className=\"flex gap-2\">\n              <button\n                onClick={() => duplicateClip(selectedClip)}\n                className=\"p-2 hover:bg-gray-700 rounded-lg\"\n                title=\"Duplicera klipp\"\n              >\n                <Copy size={16} />\n              </button>\n              <button\n                onClick={() => splitClip(selectedClip, (currentTime - selectedClip.startTime))}\n                className=\"p-2 hover:bg-gray-700 rounded-lg\"\n                title=\"Dela klipp\"\n                disabled={currentTime < selectedClip.startTime || currentTime > selectedClip.endTime}\n              >\n                <Scissors size={16} />\n              </button>\n              <button\n                onClick={() => deleteClip(selectedClip.id)}\n                className=\"p-2 hover:bg-red-700 text-red-400 rounded-lg\"\n                title=\"Ta bort klipp\"\n              >\n                <Trash2 size={16} />\n              </button>\n            </div>\n          </div>\n\n          <div className=\"grid grid-cols-3 gap-4 text-sm\">\n            <div>\n              <label className=\"block text-gray-400 mb-1\">Start tid</label>\n              <input\n                type=\"text\"\n                value={formatTime(selectedClip.startTime)}\n                className=\"w-full bg-gray-700 rounded px-2 py-1 font-mono\"\n                readOnly\n              />\n            </div>\n            <div>\n              <label className=\"block text-gray-400 mb-1\">Slut tid</label>\n              <input\n                type=\"text\"\n                value={formatTime(selectedClip.endTime)}\n                className=\"w-full bg-gray-700 rounded px-2 py-1 font-mono\"\n                readOnly\n              />\n            </div>\n            <div>\n              <label className=\"block text-gray-400 mb-1\">L\u00e4ngd</label>\n              <input\n                type=\"text\"\n                value={formatTime(selectedClip.endTime - selectedClip.startTime)}\n                className=\"w-full bg-gray-700 rounded px-2 py-1 font-mono\"\n                readOnly\n              />\n            </div>\n          </div>\n        </div>\n      )}\n    </div>\n  );\n};