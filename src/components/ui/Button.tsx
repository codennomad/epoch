import { type ButtonHTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'outline'
  size?: 'sm' | 'md' | 'lg'
}

export function Button({ variant = 'primary', size = 'md', className, children, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-medium uppercase tracking-widest transition-all duration-300 cursor-none disabled:opacity-40 disabled:pointer-events-none',
        size === 'lg' ? 'text-sm' : 'text-xs',
        {
          'px-3 py-1.5 rounded': size === 'sm',
          'px-5 py-2.5 rounded-lg': size === 'md',
          'px-7 py-3 rounded-lg': size === 'lg',
        },
        {
          'bg-[#6366f1] text-white hover:bg-[#4f46e5] shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5': variant === 'primary',
          'bg-transparent text-slate-400 hover:text-white hover:bg-white/5 border border-white/10': variant === 'ghost',
          'bg-transparent text-red-400 hover:text-white hover:bg-red-500/10 border border-red-500/20': variant === 'danger',
          'bg-transparent text-white border border-white/10 hover:bg-white/5 hover:-translate-y-0.5': variant === 'outline',
        },
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
