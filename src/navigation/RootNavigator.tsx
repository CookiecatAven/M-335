/**
 * Root navigation setup for MoodArt using React Navigation native stack.
 * Defines route names and maps them to screen components.
 */
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/HomeScreen";
import PromptOfDayScreen from "../screens/PromptOfDayScreen";
import PaletteScreen from "../screens/PaletteScreen";
import IdeaGeneratorScreen from "../screens/IdeaGeneratorScreen";
import GalleryScreen from "../screens/GalleryScreen";
import WelcomeScreen from "../screens/WelcomeScreen";

/**
 * Route list for the app. Use with NativeStackScreenProps for typed navigation.
 */
export type RootStackParamList = {
    Welcome: undefined;
    Home: undefined;
    PromptOfDay: undefined;
    Palette: undefined;
    IdeaGen: undefined;
    Gallery: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Provides the navigation container and stack navigator for the app.
 * @returns React element containing the stack and screens
 */
export default function RootNavigator() {
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="Welcome" component={WelcomeScreen} />
                <Stack.Screen name="Home" component={HomeScreen} />
                <Stack.Screen name="PromptOfDay" component={PromptOfDayScreen} />
                <Stack.Screen name="Palette" component={PaletteScreen} />
                <Stack.Screen name="IdeaGen" component={IdeaGeneratorScreen} />
                <Stack.Screen name="Gallery" component={GalleryScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
