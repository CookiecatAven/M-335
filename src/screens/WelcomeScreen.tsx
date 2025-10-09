/**
 * Welcome screen for MoodArt.
 * Shows the app title and a single call-to-action to enter the Home screen.
 */
import React from "react";
import {View, Text, StyleSheet, Pressable} from "react-native";
import {LinearGradient} from "expo-linear-gradient";
import {NativeStackScreenProps} from "@react-navigation/native-stack";
import {RootStackParamList} from "../navigation/RootNavigator";

/**
 * Props for the WelcomeScreen, typed with the Root stack.
 */
 type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

/**
 * Initial landing screen.
 * @param navigation - React Navigation object used to navigate to Home
 */
export default function WelcomeScreen({navigation}: Props) {
    return (
        <LinearGradient colors={["#340a47", "#5f2775", "#b971d6"]} style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>MoodArt</Text>
                {/* Navigate into the app */}
                <Pressable
                    style={styles.button}
                    onPress={() => navigation.navigate("Home")}
                >
                    <Text style={styles.buttonText}>Los geht’s</Text>
                </Pressable>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1, padding: 24},
    content: {flex: 1, justifyContent: "center", alignItems: "center", gap: 16},
    title: {color: "#fff", fontSize: 40, fontWeight: "800"},
    subtitle: {color: "rgba(255,255,255,0.9)", textAlign: "center"},
    button: {backgroundColor: "#ffffff", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 14},
    buttonText: {color: "#0b0f1a", fontWeight: "700"}
});
