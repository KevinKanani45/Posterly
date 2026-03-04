import * as React from "react";
import { cn } from "../../utils/utils";
import { EyeIcon, EyeOffIcon } from "lucide-react";

export interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
  isValid?: boolean;
}

const AuthInput = React.forwardRef<HTMLInputElement, AuthInputProps>(
  ({ className, type = "text", label, error, icon, isValid, ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const isPasswordType = type === "password";
    const currentType = isPasswordType && showPassword ? "text" : type;

    return (
      <div className="w-full relative group">
        <div className="relative">
          {icon && (
            <div className={cn(
              "absolute left-4 top-1/2 -translate-y-1/2 transition-colors z-10",
              error ? "text-red-400" : "text-slate-400 group-focus-within:text-blue-500"
            )}>
              {icon}
            </div>
          )}
          
          <input
            {...props}
            type={currentType}
            // Add a single space as placeholder so the CSS :placeholder-shown pseudo-class works perfectly
            placeholder=" "
            className={cn(
              "peer flex h-[58px] w-full rounded-xl border border-slate-200 bg-white px-4 pt-5 pb-1 text-[15px] font-medium text-slate-900 shadow-sm",
              "focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200",
              icon ? "pl-11" : "pl-4",
              (isPasswordType || isValid) && "pr-12",
              error && "border-red-500 focus:border-red-500 focus:ring-red-500/10 bg-red-50/20",
              isValid && !error && "border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/10 bg-emerald-50/20",
              className
            )}
            ref={ref}
          />

          <label 
            className={cn(
              "absolute left-4 text-[14px] text-slate-500 transition-all duration-300 pointer-events-none",
              icon && "left-11",
              "top-1/2 -translate-y-1/2", // By default when placeholder is shown (empty)
              "peer-focus:top-3.5 peer-focus:-translate-y-1/2 peer-focus:text-[11px] peer-focus:font-semibold peer-focus:text-blue-600",
              "peer-[:not(:placeholder-shown)]:top-3.5 peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:text-[11px] peer-[:not(:placeholder-shown)]:font-semibold",
              error && "peer-focus:text-red-500 text-red-500/80"
            )}
          >
            {label}
          </label>
          
          {/* Right side icons */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-2">
            {isValid && !error && (
              <svg className="w-5 h-5 text-emerald-500 animate-in zoom-in duration-300 drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            )}
            
            {isPasswordType && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600 focus:outline-none p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOffIcon className="h-4.5 w-4.5" />
                ) : (
                  <EyeIcon className="h-4.5 w-4.5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
);

AuthInput.displayName = "AuthInput";

export { AuthInput };
