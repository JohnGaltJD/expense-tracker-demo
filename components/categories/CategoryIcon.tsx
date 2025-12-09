'use client';

import { useState, useEffect, type ComponentType } from 'react';
import { HelpCircle, type LucideProps } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

export interface CategoryIconProps {
  iconName: string;
  color: string;
  size?: number | string;
  className?: string;
}

// Type for Lucide icon components
type LucideIcon = ComponentType<LucideProps>;

// Cache for resolved icons to avoid redundant lookups
const iconCache = new Map<string, LucideIcon | null>();

/**
 * Converts an icon name to PascalCase (e.g., "shopping-cart" -> "ShoppingCart")
 */
function toPascalCase(str: string): string {
  return str
    .split(/[-_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}

/**
 * Resolves a Lucide icon by name with multiple naming convention attempts
 */
function resolveIcon(iconName: string): LucideIcon | null {
  // Check cache first
  if (iconCache.has(iconName)) {
    return iconCache.get(iconName) || null;
  }

  const icons = LucideIcons as Record<string, unknown>;

  // Try different naming conventions
  const namesToTry = [
    iconName, // Original name (e.g., "ShoppingCart")
    toPascalCase(iconName), // Convert to PascalCase (e.g., "shopping-cart" -> "ShoppingCart")
    iconName.charAt(0).toUpperCase() + iconName.slice(1), // Capitalize first letter
  ];

  for (const name of namesToTry) {
    const icon = icons[name];
    if (icon && typeof icon === 'function') {
      const resolvedIcon = icon as LucideIcon;
      iconCache.set(iconName, resolvedIcon);
      return resolvedIcon;
    }
  }

  // Cache the miss
  iconCache.set(iconName, null);
  return null;
}

/**
 * CategoryIcon component that displays a Lucide icon with a specified color.
 * Dynamically resolves icons by name and falls back to HelpCircle for invalid names.
 *
 * @example
 * <CategoryIcon iconName="ShoppingCart" color="#10B981" size={24} />
 * <CategoryIcon iconName="shopping-cart" color="#10B981" />
 */
export default function CategoryIcon({
  iconName,
  color,
  size = 24,
  className = '',
}: CategoryIconProps): JSX.Element {
  const [IconComponent, setIconComponent] = useState<LucideIcon | null>(null);
  const [isResolved, setIsResolved] = useState(false);

  useEffect(() => {
    const resolved = resolveIcon(iconName);
    setIconComponent(resolved);
    setIsResolved(true);
  }, [iconName]);

  // Show nothing while resolving to avoid flicker
  if (!isResolved) {
    return (
      <span
        className={className}
        style={{ display: 'inline-flex', width: size, height: size }}
        aria-hidden="true"
      />
    );
  }

  // Use the resolved icon or fallback to HelpCircle
  const Icon = IconComponent || HelpCircle;

  return (
    <Icon
      size={size}
      color={color}
      className={className}
      aria-hidden="true"
    />
  );
}
