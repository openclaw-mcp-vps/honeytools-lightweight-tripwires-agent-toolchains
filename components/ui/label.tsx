"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const labelVariants = cva("text-sm font-medium text-[#d2deed]", {
  variants: {
    tone: {
      default: "text-[#d2deed]",
      muted: "text-[#9db0c7]"
    }
  },
  defaultVariants: {
    tone: "default"
  }
});

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>
>(({ className, tone, ...props }, ref) => {
  return <LabelPrimitive.Root ref={ref} className={cn(labelVariants({ tone }), className)} {...props} />;
});
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
