/**
 * PaletteScreen
 * Lets users generate random color palettes (incl. shake-to-reroll) and save them.
 */
import React, {useEffect, useRef, useState} from "react";
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {Accelerometer} from "expo-sensors";

/**
 * Screen to explore and save color palettes.
 * @param navigation - Navigation object for back navigation
 */
export default function PaletteScreen({navigation}: { navigation: any }) {
    const [farben, setFarben] = useState<string[]>([
        "#D1FAE5",
        "#d2b4ea",
        "#b971d6",
        "#5f2775",
        "#10B981",
    ]);
    const [laden, setLaden] = useState(false);
    const letzteBewegung = useRef(0);

    // On first open, immediately generate a random palette
    useEffect(() => {
        setFarben(generiereZufaelligePalette());
    }, []);

    // Shake detection
    useEffect(() => {
        Accelerometer.setUpdateInterval(100);
        const sub = Accelerometer.addListener(({x, y, z}) => {
            const beschleunigung = Math.sqrt(x * x + y * y + z * z);
            const jetzt = Date.now();
            if (beschleunigung > 1.6 && jetzt - letzteBewegung.current > 1200) {
                letzteBewegung.current = jetzt;
                if (!laden) neueZufallsPalette();
            }
        });
        return () => sub && sub.remove();
    }, [laden]);

    const neueZufallsPalette = async () => {
        try {
            setLaden(true);
            // no API call needed here — purely local
            setFarben(generiereZufaelligePalette());
        } catch (e) {
            Alert.alert("Fehler", "Konnte keine neue Palette erstellen.");
        } finally {
            setLaden(false);
        }
    };

    const speichern = async () => {
        try {
            const eintrag = {farben, datum: new Date().toISOString()};
            const vorhanden = await AsyncStorage.getItem("paletten");
            const liste = vorhanden ? JSON.parse(vorhanden) : [];
            liste.unshift(eintrag);
            await AsyncStorage.setItem("paletten", JSON.stringify(liste));
            Alert.alert("Gespeichert", "Deine Farbpalette wurde gespeichert!");
        } catch (e) {
            Alert.alert("Fehler", "Konnte nicht speichern.");
        }
    };

    const goBack = () => {
        if (navigation?.canGoBack?.()) navigation.goBack();
        else navigation?.navigate?.("Welcome"); // adjust if your home route has a different name
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Pressable onPress={goBack} hitSlop={12} style={styles.backBtn}>
                    <Text style={styles.backArrow}>←</Text>
                </Pressable>
                <Text style={styles.headerTitle}>Farbpalette</Text>
                <View style={{width: 28}}/>
            </View>

            {/* Inhalt: große Palette + Buttons unten */}
            <View style={styles.content}>
                {/* Große Palette */}
                <View style={styles.paletteWrap}>
                    <View style={styles.paletteBox}>
                        {farben.map((c, i) => (
                            <View key={i} style={[styles.farbe, {backgroundColor: c}]}/>
                        ))}
                    </View>
                    {/* Hex-Werte unter der Palette */}
                    <View style={styles.hexRow}>
                        {farben.map((c, i) => (
                            <Text key={i} style={styles.hexText}>{c.toUpperCase()}</Text>
                        ))}
                    </View>
                    <Text style={styles.hint}>💡 Tipp: Gerät schütteln → neue Palette</Text>
                </View>
                <View style={styles.actions}>
                    <Pressable style={styles.primaryBtn} onPress={neueZufallsPalette} disabled={laden}>
                        {laden ? <ActivityIndicator/> : <Text style={styles.primaryText}>Zufällige Palette</Text>}
                    </Pressable>

                    <Pressable style={styles.secondaryBtn} onPress={speichern} disabled={laden}>
                        <Text style={styles.secondaryText}>speichern</Text>
                    </Pressable>
                </View>
            </View>
        </View>
    );
}

/** Generate a harmonious random 5-color palette (analogous scheme based on HSL). */
function generiereZufaelligePalette(anzahl: number = 5): string[] {
    const result: string[] = [];
    const threshold = 60;

    let guard = 0;
    while (result.length < anzahl && guard < 500) {
        guard++;

        const h = Math.floor(Math.random() * 360);
        const s = 35 + Math.random() * 60; // 35–95 %
        const l = 28 + Math.random() * 56; // 28–84 %

        // 20% Chance auf Komplement-/Triaden-Sprung für extra Zufall
        const spice = Math.random();
        const h2 = spice < 0.2 ? (h + (spice < 0.1 ? 180 : 120)) % 360 : h;

        const hex = hslToHex(h2, s / 100, l / 100);

        if (result.every((c) => rgbDistance(hexToRgb(c), hexToRgb(hex)) > threshold)) {
            result.push(hex);
        }
    }
    // Falls nicht genug gefunden: auffüllen
    while (result.length < anzahl) {
        const h = Math.floor(Math.random() * 360);
        const s = 35 + Math.random() * 60;
        const l = 28 + Math.random() * 56;
        result.push(hslToHex(h, s / 100, l / 100));
    }
    return result;
}

function hexToRgb(hex: string) {
    const clean = hex.replace("#", "");
    const bigint = parseInt(clean, 16);
    return {r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255};
}

function rgbDistance(a: { r: number; g: number; b: number }, b: { r: number; g: number; b: number }) {
    const dr = a.r - b.r, dg = a.g - b.g, db = a.b - b.b;
    return Math.sqrt(dr * dr + dg * dg + db * db); // 0–441
}

function hslToHex(h: number, s: number, l: number): string {
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
        const k = (n + h / 30) % 12;
        const c = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
        return Math.round(255 * c)
            .toString(16)
            .padStart(2, "0");
    };
    return `#${f(0)}${f(8)}${f(4)}`;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#d3f2ea",
        paddingHorizontal: 16,
        paddingTop: 28,
        paddingBottom: 16,
    },

    header: {
        marginTop: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 18,
    },
    backBtn: {padding: 6},
    backArrow: {fontSize: 22, color: "#2d4c44"},
    headerTitle: {fontSize: 20, fontWeight: "600", color: "#2d4c44"},

    content: {
        flex: 1,
        justifyContent: "space-between",
    },

    paletteWrap: {
        flex: 1,
        justifyContent: "center",
        marginTop: 8,
        marginBottom: 12,
    },
    paletteBox: {
        flexDirection: "row",
        borderRadius: 20,
        borderColor: "#2d4c44",
        borderWidth: 2,
        overflow: "hidden",
        height: "60%",
        minHeight: 260,
        alignSelf: "stretch",
    },
    farbe: {flex: 1},

    hexRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 12,
        paddingHorizontal: 6,
    },
    hexText: {fontWeight: "600", color: "#2d4c44"},

    actions: {
        gap: 12,
        alignItems: "center",
    },
    primaryBtn: {
        alignSelf: "stretch",
        backgroundColor: "#2d4c44",
        paddingVertical: 12,
        borderRadius: 14,
        alignItems: "center",
    },
    primaryText: {color: "#fff", fontWeight: "600", fontSize: 16},

    secondaryBtn: {
        alignSelf: "stretch",
        backgroundColor: "#c1f8ea",
        paddingVertical: 10,
        borderRadius: 14,
        borderColor: "#2d4c44",
        borderWidth: 2,
        alignItems: "center",
        marginBottom: 50,
    },
    secondaryText: {color: "#2d4c44", fontWeight: "700", fontSize: 16},

    hint: {textAlign: "center", color: "#4B5563", marginTop: 4, marginBottom: 4},
});
