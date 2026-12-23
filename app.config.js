/* Generated with the assistance of Codex */

// Dynamic Expo config. The static config lives in the "expo" block in package.json.
// Environment variables are loaded from .env.
module.exports = ({ config }) => ({
  ...config,

  // URL scheme the Google (NetID) sign-in redirects back to: com.badgerpath.app:/oauthredirect
  scheme: "com.badgerpath.app",

  android: {
    ...config.android,
    package: "com.badgerpath.app",
    config: {
      ...config.android?.config,
      googleMaps: {
        apiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY,
      },
    },
  },

  ios: {
    ...config.ios,
    bundleIdentifier: "com.badgerpath.app",
  },

  plugins: [
    ...(config.plugins ?? []),

    // Expo dependencies
    "expo-status-bar",
    "expo-font",
    "expo-web-browser",

    // Google Maps for Android and iOS
    [
      "react-native-maps",
      {
        androidGoogleMapsApiKey:
          process.env.GOOGLE_MAPS_ANDROID_API_KEY,

        iosGoogleMapsApiKey:
          process.env.EXPO_PUBLIC_GOOGLE_MAPS_IOS_API_KEY,
      },
    ],

    // Location permissions
    [
      "expo-location",
      {
        locationWhenInUsePermission:
          "BadgerPath uses your location to show where you are on the campus map and guide you to your building.",
      },
    ],

    // Camera permissions
    [
      "expo-camera",
      {
        cameraPermission:
          "BadgerPath uses your camera to show the 3D AR navigation view.",
        recordAudioAndroid: false,
      },
    ],

    // ViroReact / ARCore
    [
      "@reactvision/react-viro",
      {
        android: { xRMode: "AR" },
        provider: "arcore",
      },
    ],
  ],
});
