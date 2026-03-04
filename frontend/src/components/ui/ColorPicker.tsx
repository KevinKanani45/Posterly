import { cn } from "../../utils/utils";

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
  className?: string;
}

const PRESET_COLORS = [
  "#000000", "#FFFFFF", "#FF0000", "#00FF00", "#0000FF", 
  "#FFFF00", "#FF00FF", "#00FFFF", "#FFA500", "#800080"
];

export const ColorPicker = ({ value, onChange, label, className }: ColorPickerProps) => {
  return (
    <div className={cn("space-y-2", className)}>
      {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}
      <div className="flex flex-wrap gap-2 mb-2">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            onClick={() => onChange(color)}
            className={cn(
              "w-6 h-6 rounded-full border border-gray-200 transition-transform hover:scale-110",
              value === color && "ring-2 ring-blue-500 ring-offset-2"
            )}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
        <div className="relative flex items-center">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-8 h-8 rounded p-0 border-none cursor-pointer bg-transparent"
          />
        </div>
      </div>
    </div>
  );
};
