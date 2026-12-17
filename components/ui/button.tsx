import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 rounded-xl font-semibold transition duration-200 active:scale-[.98] disabled:opacity-45 disabled:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-white shadow-sm hover:bg-primary-hover",
        outline: "border border-outline bg-surface/60 text-ink hover:bg-surface",
        ghost: "hover:bg-ink/6 text-ink"
      },
      size: {
        default: "min-h-13 px-6 text-[16px]",
        sm: "min-h-10 px-4 text-sm",
        icon: "size-11 rounded-full"
      }
    },
    defaultVariants: { variant: "default", size: "default" }
  }
);
function Button({ className, asChild, variant, size, ...props }: ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
export { Button, buttonVariants };
