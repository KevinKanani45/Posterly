import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { toast } from "react-toastify";


const formSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  previewUrl: z.string().optional().or(z.literal('')),
  dimensions: z.object({
    width: z.coerce.number().positive(),
    height: z.coerce.number().positive(),
  }),
  backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Invalid hex color format (e.g. #FFFFFF)")
});


interface AddTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  isLoading: boolean;
}

export const AddTemplateModal = ({ isOpen, onClose, onSubmit, isLoading }: AddTemplateModalProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      previewUrl: "",
      dimensions: {
        width: 1080,
        height: 1080,
      },
      backgroundColor: "#ffffff",
    }
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleFormSubmit = async (data: any) => {
    // Transform into the structure expected by the backend
    const payload = {
      name: data.name,
      description: data.description,
      previewUrl: data.previewUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop",
      dimensions: data.dimensions,
      stylePresets: {
        colors: {
          background: data.backgroundColor,
          primary: "#3b82f6",
          text: "#1e293b"
        }
      },
      layoutRules: {
        elements: [
          {
            id: 'el-1',
            type: "text",
            content: "Sample Header",
            position: { x: data.dimensions.width / 2, y: 100 },
            size: { width: data.dimensions.width * 0.8, height: 100 },
            style: {
              fontSize: 48,
              fontFamily: "Inter",
              color: "#1e293b",
              fontWeight: "bold",
              textAlign: "center"
            }
          }
        ]
      },
      isActive: true
    };
    
    await onSubmit(payload);
    reset(); // Reset form after successful submission
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const onFormError = (errors: any) => {
    toast.error("Please fill in all required fields correctly.");
    console.error("Form validation errors:", errors);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Layout">
      <form onSubmit={handleSubmit(handleFormSubmit, onFormError)} className="space-y-4">
        <Input
          label="Layout Name"
          placeholder="e.g. Instagram Square"
          error={errors.name?.message}
          {...register("name")}
        />

        <Input
          label="Description"
          placeholder="A clean and minimalist design..."
          error={errors.description?.message}
          {...register("description")}
        />

        <Input
          label="Preview Image URL (Optional)"
          placeholder="https://example.com/thumbnail.png"
          error={errors.previewUrl?.message}
          {...register("previewUrl")}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Width (px)"
            type="number"
            min={100}
            step={1}
            error={errors.dimensions?.width?.message}
            {...register("dimensions.width")}
          />
          <Input
            label="Height (px)"
            type="number"
            min={100}
            step={1}
            error={errors.dimensions?.height?.message}
            {...register("dimensions.height")}
          />
        </div>

        <div>
           <label className="block text-sm font-medium text-gray-700 mb-1">
             Background Color
           </label>
           <div className="flex items-center gap-3">
             <input 
               type="color" 
               className="h-10 w-10 p-0 border-0 rounded cursor-pointer"
               {...register("backgroundColor")}
             />
             <Input
               className="flex-grow m-0"
               placeholder="#FFFFFF"
               error={errors.backgroundColor?.message}
               {...register("backgroundColor")}
             />
           </div>
           {errors.backgroundColor?.message && (
             <p className="mt-1 text-sm text-red-600">{errors.backgroundColor?.message}</p>
           )}
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="gap-2">
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Layout
          </Button>
        </div>
      </form>
    </Modal>
  );
};
