/**
 * Home screen acts as the main menu for MoodArt.
 * Provides navigation shortcuts to all core experiences.
 */
import React from "react";
import {View, Text, StyleSheet, Pressable, Image} from "react-native";
import {LinearGradient} from "expo-linear-gradient";
import type {NativeStackScreenProps} from "@react-navigation/native-stack";
import type {RootStackParamList} from "../navigation/RootNavigator";


/**
 * Typed props for the Home screen.
 */
 type Props = NativeStackScreenProps<RootStackParamList, "Home">;

/**
 * Simple button used in the home menu grid.
 */
function MenuButton({
                        label,
                        onPress,
                        color,
                    }: { label: string; onPress: () => void; color: string }) {
    return (
        <Pressable onPress={onPress} style={({pressed}) => [
            styles.menuBtn,
            {backgroundColor: color, opacity: pressed ? 0.9 : 1}
        ]}>
            <Text style={styles.menuText}>{label}</Text>
        </Pressable>
    );
}

/**
 * Main menu of the app.
 * @param navigation - Navigation object used to open feature screens
 */
export default function HomeScreen({navigation}: Props) {
    return (
        <LinearGradient colors={["#340a47", "#5f2775", "#b971d6"]} style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>MoodArt</Text>

                {/* Hero/branding image at the top */}
                <Image
                    source={require("../assets/images/Monster.png")}
                    style={styles.heroImage}
                />

            </View>
            <View style={styles.menu}>
                <MenuButton
                    label="Idee des Tages"
                    color="#ffc9c9"
                    onPress={() => navigation.navigate("PromptOfDay")}
                />
                <MenuButton
                    label="Farbpalette"
                    color="#d3f2ea"
                    onPress={() => navigation.navigate("Palette")}
                />
                <MenuButton
                    label="Idee generieren"
                    color="#e0e3fa"
                    onPress={() => navigation.navigate("IdeaGen")}
                />
                <MenuButton
                    label="Galerie"
                    color="#eccaff"
                    onPress={() => navigation.navigate("Gallery")}
                />

            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {flex: 1, padding: 20, justifyContent: "space-between"},
    header: {alignItems: "center", marginTop: 12},
    title: {color: "white", fontSize: 32, fontWeight: "800", letterSpacing: 0.5},
    menu: {gap: 14, marginBottom: 40},

    // Style for the image at the top
    heroImage: {
        marginTop: 60,
        width: "100%",
        height: 200,
        resizeMode: "cover",
    },

    menuBtn: {
        paddingVertical: 16,
        borderRadius: 14,
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 8,
        shadowOffset: {width: 0, height: 4},
        elevation: 4,
    },
    menuText: {fontSize: 18, fontWeight: "700", color: "#0b0f1a"},
    logo: {width: 90, height: 90, borderRadius: 20, alignSelf: "center"},
});
