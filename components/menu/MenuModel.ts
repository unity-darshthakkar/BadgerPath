/* Generated with the assistance of Codex and Claude */

import type { ComponentProps } from "react";
import type { Ionicons } from "@expo/vector-icons";

export type MenuItemId = "settings";

export type MenuItem = {
  id: MenuItemId;
  title: string;
  subtitle: string;
  icon: ComponentProps<typeof Ionicons>["name"];
};

// Static copy for the menu screen opened from the hamburger button on Home.
export const MENU_CONTENT = {
  title: "Menu",
  homeLabel: "Back to home",
};

// Entries listed on the menu screen, in display order.
export const MENU_ITEMS: MenuItem[] = [
  {
    id: "settings",
    title: "Settings",
    subtitle: "Appearance, distance units, history",
    icon: "settings-outline",
  },
];
