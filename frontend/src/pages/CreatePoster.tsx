import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Wand2, ArrowLeft, Layout, CheckCircle2, LayoutDashboard, Edit3 } from "lucide-react";
import { toast } from "react-toastify";
import { usePosterStore } from "../store/posterStore";
import { Button } from "../components/ui/Button";
import { getImageUrl } from "../utils/utils";
import type { Poster } from "../types";

export const CreatePoster = () => {
  const navigate = useNavigate();
  const { createPoster, isLoading } = usePosterStore();
  const [prompt, setPrompt] = useState("");
  const [generatedPoster, setGeneratedPoster] = useState<Poster | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      toast.error("Please enter a description for your poster");
      return;
    }

    try {
      const poster = await createPoster({ prompt });
      setGeneratedPoster(poster);
      toast.success("Poster generated successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.error?.message || "Generation failed. Please try again.");
    }
  };

  if (generatedPoster) {
    return (
      <div className="bg-gray-50/50 min-h-screen">
        <main className="container mx-auto py-12 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-xl">
              <div className="p-8 md:p-12">
                <div className="flex flex-col md:flex-row gap-12 items-center">
                  <div className="w-full md:w-1/2">
                    <div className="aspect-[4/5] bg-gray-100 rounded-2xl overflow-hidden shadow-inner relative group border border-gray-100 flex items-center justify-center">
                      {!generatedPoster.fileUrl ? (
                        <div className="flex flex-col items-center gap-3">
                           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                           <div className="text-gray-400 font-bold text-xs uppercase tracking-widest">Finalizing Design...</div>
                        </div>
                      ) : (
                        <>
                          <img 
                            src={`${getImageUrl(generatedPoster.fileUrl)}?t=${Date.now()}`} // Anti-cache
                            alt="Generated Poster" 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            onLoad={() => console.log('Image Loaded Successfully')}
                            onError={(e) => {
                              console.warn('Image Load Error, retrying...');
                              const target = e.target as HTMLImageElement;
                              // Simple retry logic
                              setTimeout(() => {
                                target.src = `${generatedPoster.fileUrl}?retry=${Date.now()}`;
                              }, 2000);
                            }}
                          />
                          <div className="absolute inset-0 bg-black/0 hover:bg-black/5 transition-colors pointer-events-none" />
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions & Success Info */}
                  <div className="w-full md:w-1/2 space-y-8">
                    <div className="space-y-4">
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-bold border border-green-100 animate-in fade-in slide-in-from-bottom-2">
                        <CheckCircle2 size={18} />
                        DESIGN READY
                      </div>
                      <h1 className="text-4xl font-black text-gray-900 tracking-tight leading-tight">
                        Your AI Masterpiece is Ready!
                      </h1>
                      <p className="text-gray-500 text-lg leading-relaxed">
                        AI has transformed your idea into a professional marketing asset. You can now edit it further or head back to your dashboard.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 pt-4">
                      <Button 
                        onClick={() => navigate(`/edit/${generatedPoster.id}`)}
                        className="w-full py-7 text-lg font-bold gap-3 rounded-2xl shadow-lg shadow-blue-200"
                      >
                        <Edit3 size={20} />
                        Open in Editor
                      </Button>
                      
                      <Button 
                        variant="outline"
                        onClick={() => navigate("/dashboard")}
                        className="w-full py-7 text-lg font-bold gap-3 rounded-2xl border-2"
                      >
                        <LayoutDashboard size={20} />
                        Go to Dashboard
                      </Button>
                    </div>

                    <button 
                      onClick={() => {
                        setGeneratedPoster(null);
                        setPrompt("");
                      }}
                      className="text-gray-400 hover:text-gray-600 text-sm font-bold uppercase tracking-widest flex items-center gap-2 pt-4 transition-colors mx-auto md:mx-0"
                    >
                      <ArrowLeft size={14} />
                      Create Another One
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-gray-50/50 min-h-screen">
      <main className="container mx-auto py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <button 
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-blue-600 mb-10 transition-colors uppercase tracking-widest"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </button>

          <div className="mb-12 text-center space-y-3">
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">What are we designing?</h1>
            <p className="text-gray-500 text-lg font-medium italic">Describe your offer, and our AI will do the rest</p>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-xl p-6 md:p-10 space-y-8">
              <div className="space-y-3">
                <label className="text-xs font-black text-gray-400 flex items-center gap-2 uppercase tracking-widest">
                  <Layout size={14} className="text-blue-500" /> 
                  Your Concept
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={6}
                  placeholder="e.g. A summer sale poster for a beach resort called 'SunWave' with 30% off on all bookings. Use high-end visuals and a professional blue/teal color scheme."
                  className="w-full p-5 rounded-2xl border-2 border-gray-100 bg-gray-50/30 text-lg focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white outline-none transition-all resize-none placeholder:text-gray-300 font-medium leading-relaxed"
                />
              </div>

              <Button
                type="submit"
                isLoading={isLoading}
                className="w-full py-8 text-xl font-black rounded-2xl shadow-xl shadow-blue-200 transition-all active:scale-[0.98]"
              >
                {!isLoading && <Wand2 className="mr-3 h-6 w-6" />}
                {isLoading ? 'Crafting Your Design...' : 'Generate New Creative'}
              </Button>

              <div className="text-center">
                <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">
                  Powered by Gemini Pro & Stable Diffusion
                </p>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
