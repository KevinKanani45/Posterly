import * as React from "react";
import { cn } from "../../utils/utils";
import { EyeIcon, EyeOffIcon } from "lucide-react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  isValid?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", label, error, icon, isValid, ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const isPasswordType = type === "password";
    const currentType = isPasswordType && showPassword ? "text" : type;

    return (
      <div className="w-full relative group">
        {label && (
          <label className="block text-sm font-semibold text-gray-700 mb-1.5 transition-colors group-focus-within:text-blue-600">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <div className="absolute left-3.5 text-gray-400 group-focus-within:text-blue-500 transition-colors z-10">
              {icon}
            </div>
          )}
          
          <input
            type={currentType}
            className={cn(
              "flex h-12 w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-2 text-sm text-gray-900",
              "placeholder:text-gray-400 focus:outline-none focus:ring-0 focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50 transition-all shadow-sm",
              icon && "pl-11", // Make room for left icon
              (isPasswordType || isValid) && "pr-11", // Make room for right icons
              error && "border-red-500 focus:border-red-500 bg-red-50/10",
              isValid && !error && "border-green-500 focus:border-green-500 bg-green-50/10",
              className
            )}
            ref={ref}
            {...props}
          />
          
          {/* Right side icons */}
          <div className="absolute right-3.5 flex items-center space-x-2">
            {isValid && !error && (
              <svg className="w-5 h-5 text-green-500 animate-in zoom-in duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            )}
            
            {isPasswordType && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-gray-600 focus:outline-none p-1 rounded-md hover:bg-gray-100 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOffIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        </div>
        {/* Error message */}
        {error && (
          <p className="mt-1.5 text-xs text-red-500 animate-in slide-in-from-top-1 duration-200 font-medium">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
