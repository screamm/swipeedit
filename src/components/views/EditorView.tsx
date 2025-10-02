import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Download,
  Upload,
  Undo,
  Redo,
  Type,
  Image,
  Square,
  Circle,
  Palette,
  Layers,
  Save,
  Calendar,
  Send,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Clock,
  Hash,
  AtSign,
  X,
  Film,
  Filter,
  Sliders,
  RotateCw,
  Crop,
  Eye,
  EyeOff,
  Move,
  Trash2,
  Copy
} from 'lucide-react';
import { fabric } from 'fabric';
import { useAppStore } from '@/store/appStore';
import { SocialPlatform, SocialMediaPost } from '@/types';
import { format } from 'date-fns';
import { sv } from 'date-fns/locale';
import { MediaUpload } from '@/components/common/MediaUpload';

const platformSpecs = {
  instagram: {
    post: { width: 1080, height: 1080, aspectRatio: '1:1', maxCharacters: 2200 },
    story: { width: 1080, height: 1920, aspectRatio: '9:16', maxCharacters: 2200 },
  },
  facebook: {
    post: { width: 1200, height: 630, aspectRatio: '1.91:1', maxCharacters: 63206 },
  },
  twitter: {
    post: { width: 1200, height: 675, aspectRatio: '16:9', maxCharacters: 280 },
  },
  linkedin: {
    post: { width: 1200, height: 627, aspectRatio: '1.91:1', maxCharacters: 3000 },
  },
};

export const EditorView: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  const { selectedProject, setActiveView, updateProject, addProject } = useAppStore();

  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([
    { type: 'instagram', selected: true, specifications: platformSpecs.instagram.post },
    { type: 'facebook', selected: false, specifications: platformSpecs.facebook.post },
    { type: 'twitter', selected: false, specifications: platformSpecs.twitter.post },
    { type: 'linkedin', selected: false, specifications: platformSpecs.linkedin.post },
  ]);

  const [postContent, setPostContent] = useState({
    title: selectedProject?.socialPost?.title || '',
    caption: selectedProject?.socialPost?.content || '',
    hashtags: selectedProject?.socialPost?.hashtags?.join(' ') || '',
    scheduledDate: selectedProject?.socialPost?.scheduledDate || '',
    scheduledTime: '',
  });

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showMediaUpload, setShowMediaUpload] = useState(false);
  const [showLayerPanel, setShowLayerPanel] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeFormat, setActiveFormat] = useState<'instagram-post' | 'instagram-story'>('instagram-post');
  const [uploadedMedia, setUploadedMedia] = useState<any[]>([]);
  const [canvasHistory, setCanvasHistory] = useState<string[]>([]);
  const [historyStep, setHistoryStep] = useState(-1);
  const [selectedObject, setSelectedObject] = useState<fabric.Object | null>(null);
  const [layers, setLayers] = useState<fabric.Object[]>([]);

  useEffect(() => {
    if (canvasRef.current && !fabricCanvasRef.current) {
      fabricCanvasRef.current = new fabric.Canvas(canvasRef.current, {
        width: 600,
        height: 600,
        backgroundColor: '#ffffff',
      });

      // Add initial background
      const rect = new fabric.Rect({
        width: 600,
        height: 600,
        fill: '#f0f0f0',
        selectable: false,
        evented: false,
        name: 'background'
      });
      fabricCanvasRef.current.add(rect);

      // Set up event listeners
      fabricCanvasRef.current.on('object:added', () => {
        saveCanvasState();
        updateLayers();
      });

      fabricCanvasRef.current.on('object:removed', () => {
        saveCanvasState();
        updateLayers();
      });

      fabricCanvasRef.current.on('object:modified', () => {
        saveCanvasState();
      });

      fabricCanvasRef.current.on('selection:created', (e) => {
        setSelectedObject(e.selected?.[0] || null);
      });

      fabricCanvasRef.current.on('selection:updated', (e) => {
        setSelectedObject(e.selected?.[0] || null);
      });

      fabricCanvasRef.current.on('selection:cleared', () => {
        setSelectedObject(null);
      });

      // Save initial state
      saveCanvasState();
      updateLayers();
    }

    return () => {
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
      }
    };
  }, []);

  const addText = () => {
    if (fabricCanvasRef.current) {
      const text = new fabric.IText('Klicka för att redigera', {
        left: 50,
        top: 50,
        fontFamily: 'Arial',
        fontSize: 24,
        fill: '#000000',
      });
      fabricCanvasRef.current.add(text);
    }
  };

  const addShape = (type: 'rect' | 'circle') => {
    if (fabricCanvasRef.current) {
      const shape = type === 'rect'
        ? new fabric.Rect({
            left: 100,
            top: 100,
            width: 100,
            height: 100,
            fill: '#3498db',
          })
        : new fabric.Circle({
            left: 100,
            top: 100,
            radius: 50,
            fill: '#e74c3c',
          });
      fabricCanvasRef.current.add(shape);
    }
  };

  const saveCanvasState = () => {
    if (fabricCanvasRef.current) {
      const currentState = JSON.stringify(fabricCanvasRef.current.toJSON());
      const newHistory = canvasHistory.slice(0, historyStep + 1);
      newHistory.push(currentState);
      setCanvasHistory(newHistory);
      setHistoryStep(newHistory.length - 1);
    }
  };

  const updateLayers = () => {
    if (fabricCanvasRef.current) {
      const objects = fabricCanvasRef.current.getObjects().filter(obj => (obj as any).name !== 'background');
      setLayers([...objects]);
    }
  };

  const undo = () => {
    if (historyStep > 0 && fabricCanvasRef.current) {
      const previousState = canvasHistory[historyStep - 1];
      fabricCanvasRef.current.loadFromJSON(previousState, () => {
        fabricCanvasRef.current?.renderAll();
        setHistoryStep(historyStep - 1);
        updateLayers();
      });
    }
  };

  const redo = () => {
    if (historyStep < canvasHistory.length - 1 && fabricCanvasRef.current) {
      const nextState = canvasHistory[historyStep + 1];
      fabricCanvasRef.current.loadFromJSON(nextState, () => {
        fabricCanvasRef.current?.renderAll();
        setHistoryStep(historyStep + 1);
        updateLayers();
      });
    }
  };

  const exportCanvas = (format: 'png' | 'jpg' = 'png') => {
    if (fabricCanvasRef.current) {
      const dataURL = fabricCanvasRef.current.toDataURL({
        format: format === 'jpg' ? 'jpeg' : 'png',
        quality: 0.9,
        multiplier: 2 // High resolution export
      });

      const link = document.createElement('a');
      link.download = `swipeedit-design.${format}`;
      link.href = dataURL;
      link.click();
    }
  };

  const duplicateObject = () => {
    if (selectedObject && fabricCanvasRef.current) {
      selectedObject.clone((cloned: fabric.Object) => {
        cloned.set({
          left: (cloned.left || 0) + 20,
          top: (cloned.top || 0) + 20,
        });
        fabricCanvasRef.current?.add(cloned);
        fabricCanvasRef.current?.setActiveObject(cloned);
      });
    }
  };

  const deleteObject = () => {
    if (selectedObject && fabricCanvasRef.current) {
      fabricCanvasRef.current.remove(selectedObject);
      setSelectedObject(null);
    }
  };

  const handleMediaFiles = (files: any[]) => {
    setUploadedMedia(files);

    // Add the latest uploaded file to canvas
    if (files.length > 0 && fabricCanvasRef.current) {
      const latestFile = files[files.length - 1];

      if (latestFile.type === 'image') {
        fabric.Image.fromURL(latestFile.url, (img) => {
          img.scaleToWidth(300);
          img.set({ name: `image-${Date.now()}` });
          fabricCanvasRef.current?.add(img);
        });
      } else if (latestFile.type === 'video') {
        // For video, use the thumbnail
        if (latestFile.thumbnail) {
          fabric.Image.fromURL(latestFile.thumbnail, (img) => {
            img.scaleToWidth(300);
            img.set({ name: `video-${Date.now()}` });
            fabricCanvasRef.current?.add(img);
          });
        }
      }
    }
  };

  const togglePlatform = (platform: SocialPlatform['type']) => {
    setSelectedPlatforms(prev =>
      prev.map(p =>
        p.type === platform ? { ...p, selected: !p.selected } : p
      )
    );
  };

  const handleSave = () => {
    const projectId = selectedProject?.id || `project-${Date.now()}`;
    const socialPost: SocialMediaPost = {
      id: `post-${Date.now()}`,
      projectId,
      title: postContent.title,
      content: postContent.caption,
      platforms: selectedPlatforms,
      hashtags: postContent.hashtags.split(' ').filter(h => h.startsWith('#')),
      status: 'draft',
      canvasData: fabricCanvasRef.current?.toJSON(),
    };

    const project = {
      id: projectId,
      title: postContent.title || 'Namnlöst projekt',
      thumbnail: fabricCanvasRef.current?.toDataURL() || '',
      createdAt: selectedProject?.createdAt || new Date(),
      updatedAt: new Date(),
      type: activeFormat as any,
      socialPost,
    };

    if (selectedProject) {
      updateProject(projectId, project);
    } else {
      addProject(project as any);
    }
  };

  const handleSchedule = () => {
    if (!postContent.scheduledDate || !postContent.scheduledTime) {
      alert('Välj både datum och tid');
      return;
    }

    const scheduledDateTime = new Date(`${postContent.scheduledDate}T${postContent.scheduledTime}`);

    const projectId = selectedProject?.id || `project-${Date.now()}`;
    const socialPost: SocialMediaPost = {
      id: `post-${Date.now()}`,
      projectId,
      title: postContent.title,
      content: postContent.caption,
      platforms: selectedPlatforms,
      hashtags: postContent.hashtags.split(' ').filter(h => h.startsWith('#')),
      scheduledDate: scheduledDateTime,
      status: 'scheduled',
      canvasData: fabricCanvasRef.current?.toJSON(),
    };

    const project = {
      id: projectId,
      title: postContent.title || 'Namnlöst projekt',
      thumbnail: fabricCanvasRef.current?.toDataURL() || '',
      createdAt: selectedProject?.createdAt || new Date(),
      updatedAt: new Date(),
      type: activeFormat as any,
      socialPost,
    };

    if (selectedProject) {
      updateProject(projectId, project);
    } else {
      addProject(project as any);
    }

    setShowScheduleModal(false);
    setActiveView('calendar');
  };

  const characterCount = postContent.caption.length;
  const maxCharacters = Math.min(
    ...selectedPlatforms
      .filter(p => p.selected && p.specifications?.maxCharacters)
      .map(p => p.specifications!.maxCharacters!)
  );

  return (
    <div className="flex-1 flex h-full">
      {/* Left Sidebar - Tools */}
      <div className="w-16 border-r border-border bg-background flex flex-col items-center py-4 gap-2">
        <button
          onClick={() => setActiveView('home')}
          className="p-3 hover:bg-accent rounded-lg"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="h-px w-10 bg-border my-2" />
        <button
          onClick={addText}
          className="p-3 hover:bg-accent rounded-lg"
          title="Lägg till text"
        >
          <Type size={20} />
        </button>
        <button
          onClick={() => setShowMediaUpload(true)}
          className="p-3 hover:bg-accent rounded-lg"
          title="Ladda upp media"
        >
          <Upload size={20} />
        </button>
        <button
          className="p-3 hover:bg-accent rounded-lg"
          title="Lägg till bild från bibliotek"
        >
          <Image size={20} />
        </button>
        <button
          className="p-3 hover:bg-accent rounded-lg"
          title="Video från bibliotek"
        >
          <Film size={20} />
        </button>
        <div className="h-px w-10 bg-border my-2" />
        <button
          onClick={() => addShape('rect')}
          className="p-3 hover:bg-accent rounded-lg"
          title="Lägg till rektangel"
        >
          <Square size={20} />
        </button>
        <button
          onClick={() => addShape('circle')}
          className="p-3 hover:bg-accent rounded-lg"
          title="Lägg till cirkel"
        >
          <Circle size={20} />
        </button>
        <div className="h-px w-10 bg-border my-2" />
        <button
          onClick={() => setShowFilters(true)}
          className="p-3 hover:bg-accent rounded-lg"
          title="Filter & Effekter"
        >
          <Filter size={20} />
        </button>
        <button className="p-3 hover:bg-accent rounded-lg" title="Färgpalett">
          <Palette size={20} />
        </button>
        <button
          onClick={() => setShowLayerPanel(!showLayerPanel)}
          className={`p-3 hover:bg-accent rounded-lg ${showLayerPanel ? 'bg-accent' : ''}`}
          title="Lager"
        >
          <Layers size={20} />
        </button>
        <div className="h-px w-10 bg-border my-2" />
        {selectedObject && (
          <>
            <button
              onClick={duplicateObject}
              className="p-3 hover:bg-accent rounded-lg"
              title="Duplicera"
            >
              <Copy size={20} />
            </button>
            <button
              onClick={deleteObject}
              className="p-3 hover:bg-accent rounded-lg text-red-500"
              title="Ta bort"
            >
              <Trash2 size={20} />
            </button>
          </>
        )}
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveFormat('instagram-post')}
                className={`px-3 py-1 text-sm rounded-lg ${
                  activeFormat === 'instagram-post' ? 'bg-primary text-white' : 'bg-gray-100'
                }`}
              >
                Instagram Post (1:1)
              </button>
              <button
                onClick={() => setActiveFormat('instagram-story')}
                className={`px-3 py-1 text-sm rounded-lg ${
                  activeFormat === 'instagram-story' ? 'bg-primary text-white' : 'bg-gray-100'
                }`}
              >
                Instagram Story (9:16)
              </button>
            </div>
            <div className="flex gap-2">
              <button
                onClick={undo}
                disabled={historyStep <= 0}
                className="p-2 hover:bg-accent rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                title="Ångra"
              >
                <Undo size={18} />
              </button>
              <button
                onClick={redo}
                disabled={historyStep >= canvasHistory.length - 1}
                className="p-2 hover:bg-accent rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                title="Gör om"
              >
                <Redo size={18} />
              </button>
              <button
                onClick={() => exportCanvas('png')}
                className="p-2 hover:bg-accent rounded-lg"
                title="Exportera som PNG"
              >
                <Download size={18} />
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} />
        </div>
      </div>

      {/* Right Sidebar - Post Details */}
      <div className="w-80 border-l border-border bg-background p-4 overflow-y-auto">
        <h3 className="font-semibold mb-4">Inläggsinformation</h3>

        {/* Title */}
        <div className="mb-4">
          <label className="text-sm text-muted-foreground">Titel</label>
          <input
            type="text"
            value={postContent.title}
            onChange={(e) => setPostContent({ ...postContent, title: e.target.value })}
            placeholder="Ge ditt inlägg ett namn..."
            className="w-full mt-1 p-2 border rounded-lg"
          />
        </div>

        {/* Platform Selection */}
        <div className="mb-4">
          <label className="text-sm text-muted-foreground mb-2 block">Plattformar</label>
          <div className="grid grid-cols-2 gap-2">
            {selectedPlatforms.map(platform => (
              <button
                key={platform.type}
                onClick={() => togglePlatform(platform.type)}
                className={`flex items-center gap-2 p-2 rounded-lg border ${
                  platform.selected
                    ? 'bg-primary/10 border-primary text-primary'
                    : 'bg-background border-border hover:bg-accent'
                }`}
              >
                {platform.type === 'instagram' && <Instagram size={16} />}
                {platform.type === 'facebook' && <Facebook size={16} />}
                {platform.type === 'twitter' && <Twitter size={16} />}
                {platform.type === 'linkedin' && <Linkedin size={16} />}
                <span className="text-sm capitalize">{platform.type}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Caption */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-1">
            <label className="text-sm text-muted-foreground">Bildtext</label>
            <span className={`text-xs ${characterCount > maxCharacters ? 'text-red-500' : 'text-muted-foreground'}`}>
              {characterCount} / {maxCharacters || 2200}
            </span>
          </div>
          <textarea
            value={postContent.caption}
            onChange={(e) => setPostContent({ ...postContent, caption: e.target.value })}
            placeholder="Skriv din bildtext här..."
            className="w-full mt-1 p-2 border rounded-lg h-32 resize-none"
          />
        </div>

        {/* Hashtags */}
        <div className="mb-4">
          <label className="text-sm text-muted-foreground flex items-center gap-1">
            <Hash size={14} /> Hashtags
          </label>
          <input
            type="text"
            value={postContent.hashtags}
            onChange={(e) => setPostContent({ ...postContent, hashtags: e.target.value })}
            placeholder="#exempel #socialmedia"
            className="w-full mt-1 p-2 border rounded-lg"
          />
        </div>

        {/* Uploaded Media */}
        {uploadedMedia.length > 0 && (
          <div className="mb-4">
            <label className="text-sm text-muted-foreground mb-2 block">Uppladdade filer</label>
            <div className="grid grid-cols-2 gap-2">
              {uploadedMedia.map((media) => (
                <div key={media.id} className="relative aspect-square bg-muted rounded-lg overflow-hidden">
                  {media.type === 'image' ? (
                    <img src={media.url} alt={media.file.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="relative">
                      {media.thumbnail ? (
                        <img src={media.thumbnail} alt={media.file.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <Film size={24} className="text-gray-400" />
                        </div>
                      )}
                      <div className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1 rounded">
                        {media.duration && `${Math.floor(media.duration / 60)}:${Math.floor(media.duration % 60).toString().padStart(2, '0')}`}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={handleSave}
            className="w-full adobe-button bg-secondary text-secondary-foreground px-4 py-2 flex items-center justify-center gap-2"
          >
            <Save size={18} />
            Spara utkast
          </button>
          <button
            onClick={() => setShowScheduleModal(true)}
            className="w-full adobe-button bg-primary text-primary-foreground px-4 py-2 flex items-center justify-center gap-2"
          >
            <Calendar size={18} />
            Schemalägg
          </button>
          <button className="w-full adobe-button border border-border px-4 py-2 flex items-center justify-center gap-2">
            <Send size={18} />
            Publicera nu
          </button>
        </div>
      </div>

      {/* Media Upload Modal */}
      {showMediaUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Ladda upp media</h3>
              <button
                onClick={() => setShowMediaUpload(false)}
                className="p-1 hover:bg-accent rounded"
              >
                <X size={20} />
              </button>
            </div>

            <MediaUpload
              accept="both"
              maxFiles={10}
              maxSize={100}
              onFilesChange={handleMediaFiles}
              className="mb-4"
            />

            <div className="flex justify-end">
              <button
                onClick={() => setShowMediaUpload(false)}
                className="adobe-button bg-primary text-primary-foreground px-4 py-2"
              >
                Klar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters Modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Filter & Effekter</h3>
              <button
                onClick={() => setShowFilters(false)}
                className="p-1 hover:bg-accent rounded"
              >
                <X size={20} />
              </button>
            </div>

            {selectedObject && selectedObject.type === 'image' ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Ljusstyrka</label>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    defaultValue="0"
                    onChange={(e) => {
                      const filter = new fabric.Image.filters.Brightness({
                        brightness: parseInt(e.target.value) / 100
                      });
                      (selectedObject as fabric.Image).filters = [filter];
                      (selectedObject as fabric.Image).applyFilters();
                      fabricCanvasRef.current?.renderAll();
                    }}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Kontrast</label>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    defaultValue="0"
                    onChange={(e) => {
                      const filter = new fabric.Image.filters.Contrast({
                        contrast: parseInt(e.target.value) / 100
                      });
                      (selectedObject as fabric.Image).filters = [filter];
                      (selectedObject as fabric.Image).applyFilters();
                      fabricCanvasRef.current?.renderAll();
                    }}
                    className="w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      const filter = new fabric.Image.filters.Grayscale();
                      (selectedObject as fabric.Image).filters = [filter];
                      (selectedObject as fabric.Image).applyFilters();
                      fabricCanvasRef.current?.renderAll();
                    }}
                    className="adobe-button border border-border px-3 py-2 text-sm"
                  >
                    Gråskala
                  </button>
                  <button
                    onClick={() => {
                      const filter = new fabric.Image.filters.Sepia();
                      (selectedObject as fabric.Image).filters = [filter];
                      (selectedObject as fabric.Image).applyFilters();
                      fabricCanvasRef.current?.renderAll();
                    }}
                    className="adobe-button border border-border px-3 py-2 text-sm"
                  >
                    Sepia
                  </button>
                  <button
                    onClick={() => {
                      (selectedObject as fabric.Image).filters = [];
                      (selectedObject as fabric.Image).applyFilters();
                      fabricCanvasRef.current?.renderAll();
                    }}
                    className="adobe-button border border-border px-3 py-2 text-sm col-span-2"
                  >
                    Återställ filter
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">Välj en bild för att använda filter</p>
            )}

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowFilters(false)}
                className="adobe-button bg-primary text-primary-foreground px-4 py-2"
              >
                Klar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Layer Panel */}
      {showLayerPanel && (
        <div className="mb-4">
          <label className="text-sm text-muted-foreground mb-2 block">Lager</label>
          <div className="bg-muted rounded-lg p-3 max-h-40 overflow-y-auto">
            {layers.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">Inga lagerännu</p>
            ) : (
              layers.reverse().map((layer, index) => {
                const layerName = (layer as any).name || `Lager ${layers.length - index}`;
                const isSelected = selectedObject === layer;
                return (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-2 rounded mb-1 cursor-pointer ${
                      isSelected ? 'bg-primary/20' : 'hover:bg-background'
                    }`}
                    onClick={() => {
                      if (fabricCanvasRef.current) {
                        fabricCanvasRef.current.setActiveObject(layer);
                        fabricCanvasRef.current.renderAll();
                      }
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <Eye size={14} />
                      <span className="text-sm">{layerName}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (fabricCanvasRef.current) {
                          fabricCanvasRef.current.remove(layer);
                        }
                      }}
                      className="text-red-500 hover:bg-red-100 p-1 rounded"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Selected Object Controls */}
      {selectedObject && (
        <div className="mb-4">
          <label className="text-sm text-muted-foreground mb-2 block">Objekt kontroller</label>
          <div className="bg-muted rounded-lg p-3">
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button
                onClick={duplicateObject}
                className="adobe-button border border-border px-3 py-2 text-sm flex items-center justify-center gap-2"
              >
                <Copy size={14} /> Duplicera
              </button>
              <button
                onClick={deleteObject}
                className="adobe-button border border-red-200 text-red-600 px-3 py-2 text-sm flex items-center justify-center gap-2"
              >
                <Trash2 size={14} /> Ta bort
              </button>
            </div>

            {/* Object Properties */}
            <div className="space-y-2">
              <div>
                <label className="text-xs text-muted-foreground">Opacity</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  defaultValue={selectedObject.opacity || 1}
                  onChange={(e) => {
                    selectedObject.set('opacity', parseFloat(e.target.value));
                    fabricCanvasRef.current?.renderAll();
                  }}
                  className="w-full"
                />
              </div>

              {selectedObject.type === 'i-text' && (
                <div>
                  <label className="text-xs text-muted-foreground">Font Size</label>
                  <input
                    type="range"
                    min="12"
                    max="72"
                    defaultValue={(selectedObject as fabric.IText).fontSize || 24}
                    onChange={(e) => {
                      (selectedObject as fabric.IText).set('fontSize', parseInt(e.target.value));
                      fabricCanvasRef.current?.renderAll();
                    }}
                    className="w-full"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Schemalägg inlägg</h3>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="p-1 hover:bg-accent rounded"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">Datum</label>
                <input
                  type="date"
                  value={postContent.scheduledDate}
                  onChange={(e) => setPostContent({ ...postContent, scheduledDate: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>

              <div>
                <label className="text-sm text-muted-foreground">Tid</label>
                <input
                  type="time"
                  value={postContent.scheduledTime}
                  onChange={(e) => setPostContent({ ...postContent, scheduledTime: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  onClick={() => setShowScheduleModal(false)}
                  className="flex-1 adobe-button border border-border px-4 py-2"
                >
                  Avbryt
                </button>
                <button
                  onClick={handleSchedule}
                  className="flex-1 adobe-button bg-primary text-primary-foreground px-4 py-2"
                >
                  Schemalägg
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};