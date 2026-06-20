import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-accent-muted text-accent border border-accent/20',
        secondary: 'bg-surface text-muted border border-border',
        critical: 'bg-red-500/10 text-red-400 border border-red-500/20',
        high: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
        medium: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
        low: 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20',
        pin: 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/25',
        source: 'bg-surface text-muted-foreground border border-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
