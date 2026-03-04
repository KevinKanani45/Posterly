import { useEffect, useState } from "react";
import { Layout, Plus, Trash2, Edit2 } from "lucide-react";
import { toast } from "react-toastify";
import { templatesService } from "../../services/apis/templatesService";
import type { Template } from "../../types";
import { Button } from "../../components/ui/Button";
import { Loader } from "../../components/ui/Loader";
import { AddTemplateModal } from "./AddTemplateModal";
import { EditTemplateModal } from "./EditTemplateModal";

export const AdminTemplates = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const fetchTemplates = async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log("AdminTemplates: Fetching templates...");
      const response = await templatesService.getTemplates();
      console.log("AdminTemplates: Received response:", JSON.stringify(response, null, 2));
      
      // The backend returns a paginated response or just data
      const templatesData = Array.isArray(response) ? response : response.data;
      
      if (Array.isArray(templatesData)) {
        setTemplates(templatesData);
      } else {
        console.error("AdminTemplates: templatesData is not an array:", templatesData);
        setError("Invalid data format received");
      }
    } catch (err: any) {
      console.error("AdminTemplates: Catch error:", err);
      setError(err.message || "Failed to fetch templates");
      toast.error("Failed to fetch templates");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this template?")) {
      try {
        await templatesService.deleteTemplate(id);
        toast.success("Template deleted successfully");
        setTemplates(templates.filter(t => t.id !== id));
      } catch {
        toast.error("Failed to delete template");
      }
    }
  };

  const handleCreateTemplate = async (data: Record<string, unknown>) => {
    setIsCreating(true);
    try {
      const newTemplate = await templatesService.createTemplate(data);
      setTemplates([newTemplate, ...templates]);
      toast.success("Layout created successfully!");
      setIsModalOpen(false);
    } catch {
      toast.error("Failed to create layout");
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateTemplate = async (id: string, data: Partial<Template>) => {
    setIsUpdating(true);
    try {
      const updated = await templatesService.updateTemplate(id, data);
      setTemplates(templates.map(t => t.id === id ? updated : t));
      toast.success("Template updated successfully!");
      setIsEditModalOpen(false);
      setSelectedTemplate(null);
    } catch {
      toast.error("Failed to update template");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="bg-gray-50">
      <main className="flex-grow container mx-auto py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Layout className="h-8 w-8 text-blue-600" />
              Template Management
            </h1>
            <p className="text-gray-600">Configure global templates for generation</p>
          </div>
          <Button className="gap-2" onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Template
          </Button>
        </div>

        {isLoading ? (
          <div className="py-20 flex justify-center"><Loader size="lg" /></div>
        ) : error ? (
          <div className="py-20 text-center">
            <div className="bg-red-50 text-red-600 p-4 rounded-lg inline-block mb-4">
              <p className="font-bold">Error loading templates</p>
              <p className="text-sm">{error}</p>
            </div>
            <br />
            <Button onClick={fetchTemplates}>Try Again</Button>
          </div>
        ) : (
          <>
            {templates.length === 0 && (
              <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
                <Layout className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No templates found</h3>
                <p className="text-gray-500">Create your first template to get started</p>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template) => (
                <div key={template?.id || Math.random().toString()} className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:border-blue-300 transition-colors group">
                  <div className="aspect-video bg-gray-50 relative">
                    {template?.previewUrl ? (
                      <img 
                        src={template.previewUrl} 
                        alt={template.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Layout className="h-10 w-10 text-gray-300" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                      <Button size="sm" variant="outline" className="bg-white" onClick={() => {
                        setSelectedTemplate(template);
                        setIsEditModalOpen(true);
                      }}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => template?.id && handleDelete(template.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900">{template?.name || 'Unnamed Template'}</h3>
                    <p className="text-sm text-gray-500 truncate">{template?.description || 'No description'}</p>
                    <div className="mt-3 flex items-center justify-between text-xs font-medium text-gray-400">
                      <span>{template?.dimensions?.width}x{template?.dimensions?.height}px</span>
                      <span className={template?.isActive ? "text-green-600" : "text-gray-400"}>
                        {template?.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

      </main>

      <AddTemplateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTemplate}
        isLoading={isCreating}
      />
      
      <EditTemplateModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedTemplate(null);
        }}
        onSubmit={handleUpdateTemplate}
        isLoading={isUpdating}
        template={selectedTemplate}
      />
    </div>
  );
};
