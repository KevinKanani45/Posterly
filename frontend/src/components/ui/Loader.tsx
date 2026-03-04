import { cn } from "../../utils/utils";

export const Loader = ({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) => {
  const sizes = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <div className={cn("flex justify-center items-center", className)}>
      <div className={cn(
        "animate-spin rounded-full border-b-2 border-blue-600",
        sizes[size]
      )}></div>
    </div>
  );
};

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse bg-gray-200 rounded", className)}></div>
);
