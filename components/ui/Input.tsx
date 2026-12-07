import * as React from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leadingIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", label, error, leadingIcon, id, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={id}
            className="block text-sm font-medium text-text-primary"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leadingIcon && (
            <span className="absolute left-3.5 text-text-secondary pointer-events-none flex items-center">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={id}
            className={`w-full bg-surface border ${
              error ? "border-error" : "border-border"
            } rounded-[10px] py-2.5 ${
              leadingIcon ? "pl-10 pr-3.5" : "px-3.5"
            } text-sm text-text-primary placeholder:text-text-secondary/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all ${className}`}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-error">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
