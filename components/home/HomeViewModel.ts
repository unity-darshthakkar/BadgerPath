/* Generated with the assistance of Codex */

import { useCallback } from "react";
import { HOME_CONTENT, type HomeAction } from "./HomeModel";

type HomeNavigation = Record<HomeAction, () => void> & {
  menu: () => void;
  profile: () => void;
};

// Provide the home view with its content and screen actions.
export function useHomeViewModel(navigation: HomeNavigation) {
  const activate = useCallback((action: HomeAction) => {
    navigation[action]();
  }, [navigation]);

  return {
    content: HOME_CONTENT,
    openMenu: navigation.menu,
    openProfile: navigation.profile,
    activate,
  };
}
