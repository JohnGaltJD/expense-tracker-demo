import { type HTMLAttributes } from 'react';

/**
 * Props for the base Skeleton component
 */
export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Width of the skeleton (use Tailwind classes or inline style) */
  width?: string;
  /** Height of the skeleton (use Tailwind classes or inline style) */
  height?: string;
  /** Shape variant */
  variant?: 'rectangular' | 'circular' | 'text';
  /** Custom className for additional styling */
  className?: string;
}

/**
 * Base Skeleton component
 *
 * A pulsing placeholder element that indicates loading state.
 * Uses Tailwind's animate-pulse for smooth animation.
 *
 * @example
 * ```tsx
 * // Text skeleton
 * <Skeleton variant="text" width="w-32" height="h-4" />
 *
 * // Circular skeleton (avatar)
 * <Skeleton variant="circular" width="w-12" height="h-12" />
 *
 * // Rectangular skeleton (card)
 * <Skeleton variant="rectangular" width="w-full" height="h-48" />
 * ```
 */
export function Skeleton({
  width = 'w-full',
  height = 'h-4',
  variant = 'rectangular',
  className = '',
  ...props
}: SkeletonProps): React.ReactElement {
  const baseClasses = 'animate-pulse bg-gray-200';

  const variantClasses = {
    rectangular: 'rounded-md',
    circular: 'rounded-full',
    text: 'rounded',
  };

  const classes = [baseClasses, variantClasses[variant], width, height, className]
    .filter(Boolean)
    .join(' ');

  return <div className={classes} {...props} />;
}

/**
 * Props for SkeletonText component
 */
export interface SkeletonTextProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of text lines to display */
  lines?: number;
  /** Width of the last line (to create natural-looking text blocks) */
  lastLineWidth?: string;
  /** Custom className for container */
  className?: string;
}

/**
 * SkeletonText component for multi-line text placeholders
 *
 * @example
 * ```tsx
 * <SkeletonText lines={3} lastLineWidth="w-2/3" />
 * ```
 */
export function SkeletonText({
  lines = 3,
  lastLineWidth = 'w-2/3',
  className = '',
  ...props
}: SkeletonTextProps): React.ReactElement {
  return (
    <div className={`space-y-2 ${className}`} {...props}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          variant="text"
          width={index === lines - 1 ? lastLineWidth : 'w-full'}
          height="h-4"
        />
      ))}
    </div>
  );
}

/**
 * Props for SkeletonCard component
 */
export interface SkeletonCardProps extends HTMLAttributes<HTMLDivElement> {
  /** Whether to show a header skeleton */
  showHeader?: boolean;
  /** Number of content lines */
  contentLines?: number;
  /** Whether to show a footer skeleton */
  showFooter?: boolean;
  /** Custom className for the card */
  className?: string;
}

/**
 * SkeletonCard component for card placeholder
 *
 * @example
 * ```tsx
 * <SkeletonCard showHeader showFooter contentLines={4} />
 * ```
 */
export function SkeletonCard({
  showHeader = true,
  contentLines = 3,
  showFooter = false,
  className = '',
  ...props
}: SkeletonCardProps): React.ReactElement {
  return (
    <div
      className={`bg-white border border-gray-200 rounded-lg p-4 shadow-md ${className}`}
      {...props}
    >
      {showHeader && (
        <div className="mb-4 pb-4 border-b border-gray-100">
          <Skeleton variant="text" width="w-1/3" height="h-6" />
        </div>
      )}
      <SkeletonText lines={contentLines} />
      {showFooter && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <Skeleton variant="text" width="w-1/4" height="h-4" />
        </div>
      )}
    </div>
  );
}

/**
 * Props for SkeletonAvatar component
 */
export interface SkeletonAvatarProps extends HTMLAttributes<HTMLDivElement> {
  /** Size of the avatar */
  size?: 'sm' | 'md' | 'lg';
  /** Custom className */
  className?: string;
}

/**
 * SkeletonAvatar component for avatar/icon placeholders
 *
 * @example
 * ```tsx
 * <SkeletonAvatar size="md" />
 * ```
 */
export function SkeletonAvatar({
  size = 'md',
  className = '',
  ...props
}: SkeletonAvatarProps): React.ReactElement {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  return (
    <Skeleton
      variant="circular"
      width={sizeClasses[size].split(' ')[0]}
      height={sizeClasses[size].split(' ')[1]}
      className={className}
      {...props}
    />
  );
}

/**
 * Props for SkeletonButton component
 */
export interface SkeletonButtonProps extends HTMLAttributes<HTMLDivElement> {
  /** Size of the button */
  size?: 'sm' | 'md' | 'lg';
  /** Whether to show full width */
  fullWidth?: boolean;
  /** Custom className */
  className?: string;
}

/**
 * SkeletonButton component for button placeholders
 *
 * @example
 * ```tsx
 * <SkeletonButton size="md" />
 * ```
 */
export function SkeletonButton({
  size = 'md',
  fullWidth = false,
  className = '',
  ...props
}: SkeletonButtonProps): React.ReactElement {
  const sizeClasses = {
    sm: 'h-8 w-20',
    md: 'h-10 w-24',
    lg: 'h-12 w-32',
  };

  return (
    <Skeleton
      variant="rectangular"
      width={fullWidth ? 'w-full' : sizeClasses[size].split(' ')[1]}
      height={sizeClasses[size].split(' ')[0]}
      className={`rounded-lg ${className}`}
      {...props}
    />
  );
}

// Default export for convenience
export default Skeleton;
