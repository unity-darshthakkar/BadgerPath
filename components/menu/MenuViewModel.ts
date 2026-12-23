/* Generated with the assistance of Codex and Claude */

import { useAppTheme } from "../../lib/settings";
import { MENU_CONTENT, MENU_ITEMS, type MenuItemId } from "./MenuModel";

type MenuActions = {
  onHome: () => void;
  onSettings: () => void;
};

// Provide menu content, the current theme, and the action behind each menu entry.
export function useMenuViewModel({ onHome, onSettings }: MenuActions) {
  const theme = useAppTheme();
  const actions: Record<MenuItemId, () => void> = { settings: onSettings };
  const items = MENU_ITEMS.map((item) => ({ ...item, onPress: actions[item.id] }));
  return { theme, content: MENU_CONTENT, items, returnHome: onHome };
}
