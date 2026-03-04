import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import { Modal } from "../components/ui/Modal";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { toast } from "react-toastify";
import type { User } from "../types";

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
});

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string }) => Promise<void>;
  isLoading: boolean;
  user: User | null;
}

export const EditProfileModal = ({ isOpen, onClose, onSubmit, isLoading, user }: EditProfileModalProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    }
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
      });
    }
  }, [user, reset]);

  const handleFormSubmit = async (data: { name: string }) => {
    if (!user) return;
    await onSubmit(data);
    onClose();
  };

  const onFormError = (errors: any) => {
    toast.error("Please fill in all required fields correctly.");
    console.error("Form validation errors:", errors);
  };

  if (!user) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile">
      <form onSubmit={handleSubmit(handleFormSubmit, onFormError)} className="space-y-4">
        <Input
          label="Full Name"
          placeholder="e.g. Jane Doe"
          error={errors.name?.message}
          {...register("name")}
        />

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
