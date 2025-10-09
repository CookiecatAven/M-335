/**
 * App entry point for MoodArt.
 * Mounts the RootNavigator which sets up the navigation container and screens.
 */
import React from "react";
import RootNavigator from "./src/navigation/RootNavigator";

/**
 * Root application component.
 * @returns React element containing the navigation tree
 */
export default function App() {
  return <RootNavigator />;
}