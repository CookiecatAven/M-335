import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/HomeScreen";
import PromptOfDayScreen from "../screens/PromptOfDayScreen";
import PaletteScreen from "../screens/PaletteScreen";
import IdeaGeneratorScreen from "../screens/IdeaGeneratorScreen";
import GalleryScreen from "../screens/GalleryScreen";
import WelcomeScreen from "../screens/WelcomeScreen";

export type RootStackParamList = {
    Home: undefined;
    PromptOfDay: undefined;
    Palette: undefined;
    IdeaGen: undefined;
    Gallery: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
    // @ts-ignore
    // @ts-ignore
    // @ts-ignore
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
