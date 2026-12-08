import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text' | 'tertiary';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: IconName;
  trailingIcon?: IconName;
  size?: 'medium' | 'large';
  children?: ReactNode;
}

export function Button({
  variant = 'filled',
  icon,
  trailingIcon,
  size = 'medium',
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={`btn btn--${variant} btn--${size} ${className ?? ''}`} {...rest}>
      {icon && <Icon name={icon} size={20} />}
      <span>{children}</span>
      {trailingIcon && <Icon name={trailingIcon} size={20} />}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
  variant?: 'standard' | 'tonal';
}

export function IconButton({ icon, label, variant = 'standard', className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      className={`icon-btn icon-btn--${variant} ${className ?? ''}`}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  );
}
