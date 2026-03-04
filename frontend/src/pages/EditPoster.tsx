import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import * as fabric from "fabric";
import { 
  Save, 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Type as TypeIcon,
  Layers,
  AlertCircle,
  RefreshCw,
  History,
  Info
} from "lucide-react";
import { toast } from "react-toastify";
import { usePosterStore } from "../store/posterStore";
import { Button } from "../components/ui/Button";
import { Loader } from "../components/ui/Loader";
import { ColorPicker } from "../components/ui/ColorPicker";
import { cn, getImageUrl } from "../utils/utils";
import type { LayoutJSON, CanvasElement } from "../types";

export const EditPoster = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentPoster, isLoading, fetchPosterById, updatePoster, regeneratePoster, exportPoster } = usePosterStore();
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<fabric.Canvas | null>(null);
  const [selectedObject, setSelectedObject] = useState<fabric.Object | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<"text" | "content" | "canvas">("content");

  // Load poster
  useEffect(() => {
    if (id && (!currentPoster || currentPoster.id !== id)) {
      fetchPosterById(id).catch(() => {
          toast.error("Failed to load poster");
          navigate("/dashboard");
      });
    }
  }, [id, currentPoster, fetchPosterById, navigate]);

  // Initialize Canvas
  useEffect(() => {
    if (currentPoster && canvasRef.current && !fabricCanvas.current) {
      const layout = currentPoster.layoutJson;
      const canvas = new fabric.Canvas(canvasRef.current, {
        width: layout.dimensions.width / 4, // Scale down for display
        height: layout.dimensions.height / 4,
        backgroundColor: layout.colors.background,
      });

      fabricCanvas.current = canvas;
      const scale = 0.25;

      // Load Elements with correct layering and sorting
      const loadElements = async () => {
        canvas.clear();
        canvas.backgroundColor = layout.colors.background || '#ffffff';

        const sortedElements = [...layout.elements].sort((a, b) => (a.style.zIndex || 0) - (b.style.zIndex || 0));

        for (const el of sortedElements) {
          try {
            if (el.type === 'text') {
              const textAlign = el.style.textAlign || 'center';
              const text = new fabric.Textbox(el.content, {
                left: el.position.x * scale,
                top: el.position.y * scale,
                width: (el.size.width || 800) * scale,
                fontSize: (el.style.fontSize || 40) * scale,
                fontFamily: el.style.fontFamily || "Inter, Arial, sans-serif",
                fill: el.style.color || layout.colors.text,
                fontWeight: el.style.fontWeight || 'normal',
                textAlign: textAlign,
                originX: 'left',
                id: el.id,
                zIndex: el.style.zIndex,
                splitByGrapheme: false,
              } as any);
              canvas.add(text);
            } else if (el.type === 'shape') {
              const rect = new fabric.Rect({
                left: el.position.x * scale,
                top: el.position.y * scale,
                width: el.size.width * scale,
                height: el.size.height * scale,
                fill: el.style.color || layout.colors.primary,
                rx: (el.style.borderRadius || 0) * scale,
                ry: (el.style.borderRadius || 0) * scale,
                opacity: el.style.opacity !== undefined ? el.style.opacity : 1,
                id: el.id,
                zIndex: el.style.zIndex,
              } as any);
              canvas.add(rect);
            } else if (el.type === 'image' && el.content) {
              const imageUrl = getImageUrl(el.content);
              const img = await fabric.Image.fromURL(imageUrl, { 
                crossOrigin: 'anonymous' 
              });
              img.set({
                left: el.position.x * scale,
                top: el.position.y * scale,
                scaleX: (el.size.width * scale) / img.width!,
                scaleY: (el.size.height * scale) / img.height!,
                id: el.id,
                zIndex: el.style.zIndex,
              } as any);
              canvas.add(img);
            }
          } catch (e) {
            console.error("Layer Load Error:", e);
          }
        }
        
        // Final force render and sort by zIndex (Fabric doesn't natively use zIndex for rendering order on add)
        canvas.getObjects().sort((a: any, b: any) => (a.zIndex || 0) - (b.zIndex || 0)).forEach(obj => canvas.bringObjectToFront(obj));
        canvas.renderAll();
      };

      loadElements();

      canvas.on("selection:created", (e) => setSelectedObject(e.selected![0]));
      canvas.on("selection:updated", (e) => setSelectedObject(e.selected![0]));
      canvas.on("selection:cleared", () => setSelectedObject(null));

      canvas.renderAll();
    }

    return () => {
      if (fabricCanvas.current) {
        fabricCanvas.current.dispose();
        fabricCanvas.current = null;
      }
    };
  }, [currentPoster]);

  const handleAddText = () => {
    if (!fabricCanvas.current) return;
    const text = new fabric.IText("Edit Text", {
      left: 50,
      top: 50,
      fontSize: 40,
      fontFamily: "Inter",
      fill: "#000000",
    });
    fabricCanvas.current.add(text);
    fabricCanvas.current.setActiveObject(text);
  };

  const handleUpdateText = (updates: any) => {
    if (selectedObject && (selectedObject instanceof fabric.IText || selectedObject instanceof fabric.Textbox)) {
      selectedObject.set(updates);
      fabricCanvas.current?.renderAll();
    }
  };

  const handleDeleteObject = () => {
    if (selectedObject) {
      fabricCanvas.current?.remove(selectedObject);
      fabricCanvas.current?.discardActiveObject();
      fabricCanvas.current?.renderAll();
    }
  };

  const handleSave = async () => {
    if (!fabricCanvas.current || !currentPoster) return;
    setIsSaving(true);
    
    const scale = 4; // Scale back up
    const layoutJson: LayoutJSON = {
      ...currentPoster.layoutJson,
      colors: {
          ...currentPoster.layoutJson.colors,
          background: fabricCanvas.current.backgroundColor as string,
      },
      elements: fabricCanvas.current.getObjects().map((obj: any) : CanvasElement => ({
        id: obj.id || Math.random().toString(36).substr(2, 9),
        type: (obj.type === 'i-text' || obj.type === 'textbox') ? 'text' : (obj.type === 'rect' ? 'shape' : 'image'),
        content: obj.text || '',
        position: { x: obj.left * scale, y: obj.top * scale },
        size: { width: obj.width * obj.scaleX * scale, height: obj.height * obj.scaleY * scale },
        style: {
          fontSize: obj.fontSize ? obj.fontSize * scale : undefined,
          fontFamily: obj.fontFamily,
          color: obj.fill,
          textAlign: obj.textAlign,
          borderRadius: obj.rx ? obj.rx * scale : undefined,
        },
      })),
    };

    try {
      await updatePoster(currentPoster.id, { layoutJson });
      toast.success("Design saved successfully!");
    } catch (err: any) {
      toast.error("Failed to save design");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!currentPoster) return;
    setIsRegenerating(true);
    try {
        await regeneratePoster(currentPoster.id);
        toast.success("AI is regenerating your poster...");
        // Store.ts handles the update and Re-render will happen due to useEffect
    } catch (err: any) {
        toast.error("Regeneration failed");
    } finally {
        setIsRegenerating(false);
    }
  };

  const handleExport = async (format: 'png' | 'jpg') => {
    if (!currentPoster) return;
    try {
        const blob = await exportPoster(currentPoster.id, format);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `poster-${currentPoster.id}.${format}`;
        link.click();
        toast.success(`Exported as ${format.toUpperCase()}`);
    } catch (err: any) {
        toast.error("Export failed");
    }
  };

  if (isLoading && !currentPoster) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  if (!currentPoster) {
      return (
          <div className="min-h-screen flex items-center justify-center flex-col gap-4">
              <AlertCircle className="h-12 w-12 text-red-500" />
              <h1 className="text-2xl font-bold">Poster Not Found</h1>
              <Button onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
          </div>
      )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      
      <div className="flex-grow flex h-[calc(100vh)] overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-80 bg-white border-r border-gray-200 flex flex-col shadow-sm z-10">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-bold text-gray-900">Poster Editor</h2>
            <div className="flex gap-1">
               <button onClick={handleRegenerate} disabled={isRegenerating} title="Regenerate with AI" className="p-1.5 hover:bg-gray-100 rounded text-blue-600">
                 <RefreshCw className={cn("h-4 w-4", isRegenerating && "animate-spin")} />
               </button>
            </div>
          </div>

          <div className="flex border-b border-gray-100">
            <button 
              onClick={() => setActiveTab("content")}
              className={cn(
                "flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors",
                activeTab === "content" ? "border-blue-600 text-blue-600 bg-blue-50/50" : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              <Info className="h-4 w-4" /> Info
            </button>
            <button 
              onClick={() => setActiveTab("text")}
              className={cn(
                "flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors",
                activeTab === "text" ? "border-blue-600 text-blue-600 bg-blue-50/50" : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              <TypeIcon className="h-4 w-4" /> Design
            </button>
            <button 
              onClick={() => setActiveTab("canvas")}
              className={cn(
                "flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 border-b-2 transition-colors",
                activeTab === "canvas" ? "border-blue-600 text-blue-600 bg-blue-50/50" : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              <Layers className="h-4 w-4" /> Styles
            </button>
          </div>

          <div className="flex-grow overflow-y-auto p-4 space-y-6">
            {activeTab === "content" ? (
                <div className="space-y-4 animate-in fade-in">
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">Business Name</label>
                        <p className="font-semibold text-gray-900 border-b border-gray-100 pb-2">{currentPoster.businessName}</p>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">Offer Title</label>
                        <p className="font-semibold text-gray-900 border-b border-gray-100 pb-2">{currentPoster.offerTitle}</p>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase">Description</label>
                        <p className="text-sm text-gray-600">{currentPoster.description}</p>
                    </div>
                    <div className="pt-4">
                        <Button variant="outline" size="sm" className="w-full gap-2 text-xs" onClick={() => navigate('/create')}>
                            <Plus className="h-3 w-3" /> Create New
                        </Button>
                    </div>
                </div>
            ) : activeTab === "text" ? (
              <div className="space-y-6 animate-in fade-in">
                <Button variant="outline" className="w-full gap-2 py-4 border-dashed text-sm" onClick={handleAddText}>
                  <Plus className="h-4 w-4" /> Add Text Layer
                </Button>

                {selectedObject ? (
                  <div className="space-y-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Layer Settings</h3>
                    
                    <div className="space-y-4">
                      {selectedObject.type === 'i-text' && (
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-2">Font Size</label>
                          <input 
                            type="range" 
                            min="2" 
                            max="100" 
                            step="1"
                            value={(selectedObject as any).fontSize}
                            onChange={(e) => handleUpdateText({ fontSize: parseInt(e.target.value) })}
                            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                          />
                        </div>
                      )}

                      <ColorPicker 
                        label="Object Color"
                        value={(selectedObject as any).fill as string} 
                        onChange={(color) => handleUpdateText({ fill: color })} 
                      />

                      <Button 
                        variant="danger" 
                        size="sm" 
                        className="w-full gap-2 h-9" 
                        onClick={handleDeleteObject}
                      >
                        <Trash2 className="h-4 w-4" /> Remove Element
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-10 px-4 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                    <p className="text-xs text-gray-400 font-medium">Select an element to edit</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in">
                 <ColorPicker 
                    label="Layout Background"
                    value={fabricCanvas.current?.backgroundColor as string || "#ffffff"}
                    onChange={(color) => {
                      if (fabricCanvas.current) {
                        fabricCanvas.current.backgroundColor = color;
                        fabricCanvas.current.renderAll();
                      }
                    }}
                 />
                 <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                     <div className="flex items-center gap-2 text-blue-700 font-bold text-xs mb-1">
                         <Info className="h-3 w-3" /> Tip
                     </div>
                     <p className="text-[11px] text-blue-600 leading-relaxed">
                         Changing background colors here updates the permanent layout structure.
                     </p>
                 </div>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-gray-100 bg-gray-50/50 space-y-2">
             <Button className="w-full h-11" onClick={handleSave} isLoading={isSaving}>
               <Save className="h-4 w-4 mr-2" /> Save Design
             </Button>
             <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="h-10 text-xs" onClick={() => handleExport('png')}>
                  Export PNG
                </Button>
                <Button variant="outline" size="sm" className="h-10 text-xs" onClick={() => handleExport('jpg')}>
                  Export JPG
                </Button>
             </div>
          </div>
        </aside>

        {/* Center Canvas */}
        <main className="flex-grow bg-[#E2E8F0] overflow-auto flex items-center justify-center p-8 relative">
           <div className="absolute top-4 left-4 z-20">
              <button 
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-blue-600 transition-colors bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> DASHBOARD
              </button>
           </div>
           
           <div className="shadow-[0_20px_50px_rgba(0,0,0,0.1)] bg-white relative">
              <canvas ref={canvasRef} />
              {isRegenerating && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex flex-col items-center justify-center z-20 rounded-lg">
                    <RefreshCw className="h-8 w-8 text-blue-600 animate-spin mb-3" />
                    <p className="text-sm font-bold text-blue-600 tracking-tight">AI REGENERATING...</p>
                </div>
              )}
           </div>
        </main>

        {/* Right Sidebar - History? */}
        <aside className="w-16 bg-white border-l border-gray-200 flex flex-col items-center py-4 gap-6 z-10">
            <button className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all" title="Version History">
                <History className="h-6 w-6" />
            </button>
            <div className="w-8 h-[1px] bg-gray-100" />
            <button className="p-3 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all" title="Help Guide">
                <Info className="h-6 w-6" />
            </button>
        </aside>
      </div>
    </div>
  );
};
