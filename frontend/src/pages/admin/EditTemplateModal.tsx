import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { Modal } from "../../components/ui/Modal";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { toast } from "react-toastify";
import type { Template } from "../../types";

const formSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  previewUrl: z.string().optional().or(z.literal('')),
  dimensions: z.object({
    width: z.coerce.number().positive(),
    height: z.coerce.number().positive(),
  }),
});

interface EditTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (id: string, data: Partial<Template>) => Promise<void>;
  isLoading: boolean;
  template: Template | null;
}

export const EditTemplateModal = ({ isOpen, onClose, onSubmit, isLoading, template }: EditTemplateModalProps) => {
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
      }
    }
  });

  useEffect(() => {
    if (template) {
      reset({
        name: template.name,
        description: template.description || "",
        previewUrl: template.previewUrl || "",
        dimensions: {
          width: template.dimensions.width,
          height: template.dimensions.height,
        }
      });
    }
  }, [template, reset]);

  const handleFormSubmit = async (data: any) => {
    if (!template) return;
    
    // We only update the metadata aspects of the template, not the complex JSON rules for now
    const payload = {
      name: data.name,
      description: data.description,
      previewUrl: data.previewUrl || undefined,
      dimensions: data.dimensions,
    };
    
    await onSubmit(template.id, payload);
    onClose();
  };

  const onFormError = (errors: any) => {
    toast.error("Please fill in all required fields correctly.");
    console.error("Form validation errors:", errors);
  };

  if (!template) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Template">
      <form onSubmit={handleSubmit(handleFormSubmit, onFormError)} className="space-y-4">
        <Input
          label="Template Name"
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

        <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="gap-2">
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
