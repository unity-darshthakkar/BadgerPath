/* Generated with the assistance of Codex */

import { ActivityIndicator, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAppViewModel } from "./AppViewModel";
import LoginView from "./components/login/LoginView";
import HomeView from "./components/home/HomeView";
import MenuView from "./components/menu/MenuView";
import NavigationView from "./components/navigation/NavigationView";
import Navigation2DView from "./components/navigation/navigation2d/Navigation2DView";
import Navigation3DView from "./components/navigation/navigation3d/Navigation3DView";
import ProfileView from "./components/profile/ProfileView";
import SchedulePage from "./components/schedule/SchedulePage";
import LocationHistoryPage from "./components/history/LocationHistoryPage";
import SettingsView from "./components/settings/SettingsView";
import { SettingsProvider, useAppTheme } from "./lib/settings";

export default function App() {
  return (
    <SafeAreaProvider>
      {/* Provide safe area insets and saved settings to every screen. */}
      <SettingsProvider>
        <AppContent />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}

function AppContent() {
  const { user, route, setRoute, selectedDestination, setSelectedDestination, selectDestination } = useAppViewModel();
  const theme = useAppTheme();

  // Show a loading indicator while Firebase restores the saved session.
  if (user === undefined) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color="#C5050C" />
      </View>
    );
  }

  // Require authentication before showing the app screens.
  if (user === null) {
    return (
      <>
        <StatusBar style="light" />
        <LoginView />
      </>
    );
  }

  return (
    <>
      <StatusBar style={theme.isDark ? "light" : "dark"} />

      {/* Home route */}
      {route === "home" && (
        <HomeView
          onMenu={() => setRoute("menu")}
          onProfile={() => setRoute("profile")}
          onNavigate={() => {
            setSelectedDestination("");
            setRoute("navigation");
          }}
          onSchedule={() => setRoute("schedule")}
          onHistory={() => setRoute("history")}
        />
      )}

      {/* Menu route */}
      {route === "menu" && (
        <MenuView onHome={() => setRoute("home")} onSettings={() => setRoute("settings")} />
      )}

      {/* Profile route */}
      {route === "profile" && (
        <ProfileView onHome={() => setRoute("home")} />
      )}

      {/* Settings route, opened from the Menu */}
      {route === "settings" && <SettingsView onBack={() => setRoute("menu")} />}

      {/* Main navigation route */}
      {route === "navigation" && (
        <NavigationView
          destination={selectedDestination || undefined}
          onHome={() => {
            setSelectedDestination("");
            setRoute("home");
          }}
          onSelect2D={() => setRoute("navigation2d")}
          onSelect3D={() => setRoute("navigation3d")}
        />
      )}

      {/* 2D navigation route */}
      {route === "navigation2d" && (
        <Navigation2DView
          destination={selectedDestination || undefined}
          onBack={() => setRoute("navigation")}
        />
      )}

      {/* 3D navigation route */}
      {route === "navigation3d" && (
        <Navigation3DView
          destination={selectedDestination || undefined}
          onBack={() => setRoute("navigation")}
        />
      )}

      {/* Schedule route */}
      {route === "schedule" && (
        <SchedulePage
          onHome={() => setRoute("home")}
          onNavigate={selectDestination}
        />
      )}

      {/* Location history route */}
      {route === "history" && (
        <LocationHistoryPage
          onHome={() => setRoute("home")}
          onNavigate={selectDestination}
        />
      )}
    </>
  );
}
