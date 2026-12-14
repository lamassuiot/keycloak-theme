import { cn } from "@/components/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react";
import * as React from "react";

/*
 * Borderless callout: a tinted surface with a thicker accent bar on the left.
 * The variant colours the bar, the tint and the icon; text keeps the
 * foreground colour so it stays readable in both themes.
 */
const alertVariants = cva(
    "relative flex w-full items-start gap-3 border-l-[3px] px-4 py-3 text-sm text-foreground [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
    {
        variants: {
            variant: {
                info: "border-l-primary bg-primary/[0.06] [&>svg]:text-primary dark:bg-white/[0.06]",
                success:
                    "border-l-emerald-500 bg-emerald-500/[0.08] [&>svg]:text-emerald-600 dark:bg-emerald-400/10 dark:[&>svg]:text-emerald-400",
                warning:
                    "border-l-amber-500 bg-amber-500/[0.09] [&>svg]:text-amber-600 dark:bg-amber-400/10 dark:[&>svg]:text-amber-400",
                error: "border-l-destructive bg-destructive/[0.07] [&>svg]:text-destructive dark:bg-destructive/[0.12]"
            }
        },
        defaultVariants: {
            variant: "info"
        }
    }
);

interface AlertProps
    extends React.ComponentProps<"div">,
    VariantProps<typeof alertVariants> {
    showIcon?: boolean;
}

function Alert({
    className,
    variant = "info",
    showIcon = true,
    children,
    ...props
}: AlertProps) {
    const Icon = {
        info: Info,
        error: CircleX,
        warning: TriangleAlert,
        success: CircleCheck,
    }[variant as string] || Info;

    return (
        <div
            data-slot="alert"
            role="alert"
            className={cn(alertVariants({ variant }), className)}
            {...props}
        >
            {showIcon && <Icon aria-hidden="true" data-slot="alert-icon" />}
            {/* We use a div wrapper for children to ensure Title and Description stack vertically */}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                {children}
            </div>
        </div>
    );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="alert-title"
            className={cn(
                "font-medium leading-5 tracking-tight",
                className
            )}
            {...props}
        />
    );
}

function AlertDescription({
    className,
    ...props
}: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="alert-description"
            className={cn(
                "text-sm leading-5 text-foreground/80 [&_p]:leading-relaxed",
                className
            )}
            {...props}
        />
    );
}

export { Alert, AlertDescription, AlertTitle };
