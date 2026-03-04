import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Image as ImageIcon, Trash2, Calendar, Building2 } from "lucide-react";
import { toast } from "react-toastify";
import { usePosterStore } from "../store/posterStore";
import { Button } from "../components/ui/Button";
import { Loader } from "../components/ui/Loader";
import { formatDate, cn, getImageUrl } from "../utils/utils";

export const Dashboard = () => {
  const { posters, isLoading, fetchPosters, deletePoster, page, totalPages } = usePosterStore();

  useEffect(() => {
    fetchPosters();
  }, [fetchPosters]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this poster?")) {
      try {
        await deletePoster(id);
        toast.success("Poster deleted");
      } catch (err: any) {
        toast.error("Failed to delete poster");
      }
    }
  };

  return (
    <div className="bg-gray-50/50">
      <main className="flex-grow container mx-auto py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Your Creatives</h1>
            <p className="text-gray-500 text-sm">Manage your AI-powered marketing materials</p>
          </div>
          <Link to="/create">
            <Button className="gap-2 px-6">
              <Plus className="h-4 w-4" />
              Create New
            </Button>
          </Link>
        </div>

        {isLoading && posters.length === 0 ? (
          <div className="flex flex-col justify-center items-center py-32 gap-4">
            <Loader size="lg" />
            <p className="text-gray-400 text-sm">Loading your collection...</p>
          </div>
        ) : posters.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl py-24 text-center">
              <div className="bg-blue-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Plus className="h-8 w-8 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No designs yet</h3>
              <p className="text-gray-500 mb-8 max-w-xs mx-auto text-sm">
                Transform your marketing strategy with AI. Generate your first high-converting poster today.
              </p>
              <Link to="/create">
                <Button variant="outline" className="px-8">Get Started</Button>
              </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {posters.map((poster) => (
                <div key={poster.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-blue-300 transition-all group">
                  <Link to={`/edit/${poster.id}`}>
                    <div className="aspect-[3/4] bg-gray-50 relative overflow-hidden flex items-center justify-center border-b border-gray-100">
                      {poster.thumbnailUrl ? (
                        <div className="w-full h-full relative">
                            <img 
                                src={getImageUrl(poster.thumbnailUrl)} 
                                alt={poster.offerTitle}
                                className="w-full h-full object-cover"
                            />
                            {poster.status === 'processing' && (
                                <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                                    <div className="flex flex-col items-center gap-2">
                                        <Loader />
                                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Rendering...</span>
                                    </div>
                                </div>
                            )}
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2 opacity-20">
                          <ImageIcon className="h-10 w-10" />
                          <span className="text-[10px] font-bold uppercase tracking-widest">Generating Card</span>
                        </div>
                      )}
                      
                      {/* Action Overlays */}
                      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2 z-10">
                        <button
                          onClick={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            try {
                              const { usePosterStore } = await import('../store/posterStore');
                              const store = usePosterStore.getState();
                              const blob = await store.exportPoster(poster.id, 'png');
                              const url = window.URL.createObjectURL(blob);
                              const link = document.createElement('a');
                              link.href = url;
                              link.download = `${poster.businessName.replace(/\s+/g, '_')}_Poster.png`;
                              link.click();
                            } catch(err) {
                              toast.error("Export failed");
                            }
                          }}
                          className="p-2 bg-white hover:bg-green-50 text-green-600 rounded-lg border border-gray-200 shadow-sm transition-colors"
                          title="Download PNG"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                        </button>
                        <button
                          onClick={(e) => handleDelete(poster.id, e)}
                          className="p-2 bg-white hover:bg-red-50 text-red-500 rounded-lg border border-gray-200 shadow-sm transition-colors"
                          title="Delete Poster"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <div>
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-1">
                              <Building2 className="h-3 w-3" /> {poster.businessName}
                          </div>
                          <h3 className="font-bold text-gray-900 line-clamp-1 text-sm">{poster.offerTitle}</h3>
                      </div>
                      
                      <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                        <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-medium">
                          <Calendar className="h-3 w-3" />
                          {formatDate(poster.createdAt)}
                        </div>
                        <div className={cn(
                            "px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-tighter",
                            poster.status === 'completed' ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-600"
                        )}>
                            {poster.status}
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
            
            {/* Pagination Placeholder */}
            {totalPages > 1 && (
                <div className="mt-12 flex justify-center gap-2">
                    {[...Array(totalPages)].map((_, i) => (
                        <Button 
                            key={i} 
                            variant={page === i + 1 ? "primary" : "outline"}
                            size="sm"
                            className="w-10 h-10 p-0 rounded-lg font-bold"
                            onClick={() => fetchPosters(i + 1)}
                        >
                            {i + 1}
                        </Button>
                    ))}
                </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
