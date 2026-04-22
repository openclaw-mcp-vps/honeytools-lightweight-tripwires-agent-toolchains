import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
  {
    variants: {
      variant: {
        default: "border-[#4f6485] bg-[#172233] text-[#cfe1f9]",
        low: "border-[#476f97] bg-[#12253f] text-[#8bc2ff]",
        medium: "border-[#6f6e30] bg-[#2e2d10] text-[#f7db77]",
        high: "border-[#7a5124] bg-[#331f0f] text-[#f9b06b]",
        critical: "border-[#8f2d4a] bg-[#391525] text-[#ff8cab]",
        open: "border-[#8f2d4a] bg-[#391525] text-[#ff8cab]",
        acknowledged: "border-[#2e634e] bg-[#132a22] text-[#86e2be]"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
