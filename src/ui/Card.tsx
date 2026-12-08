import type { HTMLAttributes, ReactNode } from 'react';

export type Accent = 'surface' | 'primary' | 'secondary' | 'tertiary' | 'violet' | 'sky' | 'rose';

interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: 'filled' | 'elevated' | 'outlined';
  accent?: Accent;
  as?: 'div' | 'section' | 'article';
  children: ReactNode;
}

export function Card({ variant = 'filled', accent = 'surface', as: Tag = 'div', className, children, ...rest }: CardProps) {
  return (
    <Tag className={`card card--${variant} accent--${accent} ${className ?? ''}`} {...rest}>
      {children}
    </Tag>
  );
}
