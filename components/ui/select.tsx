import * as React from "react";
import { cn } from "@/lib/utils";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({ className, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={cn(
        "h-10 w-full rounded-md border border-[#34465d] bg-[#0f1724] px-3 text-sm text-[#e6edf3] outline-none ring-[#f59e0b] focus:border-[#5f789e] focus:ring-2",
        className
      )}
      {...props}
    />
  );
});
Select.displayName = "Select";

export { Select };
