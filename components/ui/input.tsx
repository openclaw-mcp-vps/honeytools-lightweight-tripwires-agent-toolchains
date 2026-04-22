import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-md border border-[#34465d] bg-[#0f1724] px-3 py-2 text-sm text-[#e6edf3] outline-none ring-[#f59e0b] placeholder:text-[#6f829b] focus:border-[#5f789e] focus:ring-2",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
