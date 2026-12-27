import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'solid' | 'outline' | 'ghost'

const variantClass: Record<Variant, string> = {
  solid: 'btn btn-solid',
  outline: 'btn btn-outline',
  ghost: 'btn btn-ghost',
}

interface CommonProps {
  variant?: Variant
  children: ReactNode
  className?: string
}

type LinkButtonProps = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string
  }

type NativeButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>

export function LinkButton({
  variant = 'solid',
  children,
  className = '',
  ...rest
}: LinkButtonProps) {
  return (
    <a className={`${variantClass[variant]} magnetic ${className}`} {...rest}>
      {children}
    </a>
  )
}

export function Button({
  variant = 'solid',
  children,
  className = '',
  ...rest
}: NativeButtonProps) {
  return (
    <button className={`${variantClass[variant]} magnetic ${className}`} {...rest}>
      {children}
    </button>
  )
}
