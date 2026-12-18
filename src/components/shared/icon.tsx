"use client";

import { Icon as IconifyIcon } from "@iconify-icon/react";
import type { ComponentProps } from "react";

type IconProps = ComponentProps<typeof IconifyIcon>;

/**
 * Wrapper around Iconify's web component for consistent icon usage.
 * Browse icons at https://icon-sets.iconify.design/
 *
 * @example
 * <Icon icon="lucide:rocket" width={20} />
 * <Icon icon="mdi:wallet-outline" className="text-primary" />
 */
export function Icon(props: IconProps) {
  return <IconifyIcon {...props} />;
}
