/**
 * IdeaGeneratorScreen
 * Lets users select categories and request a short idea via API, then save it.
 */
import React, {useMemo, useState} from "react";
import {View, Text, Pressable, StyleSheet, ActivityIndicator, Alert} from "react-native";
import {SafeAreaView} from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

const CATEGORIES = ["Tiere", "Natur", "Fantasie", "Architektur", "Emotion", "Abstrakt"];

/**
 * Screen for generating a one-line idea.
 * @param navigation - Navigation object for back navigation
 */
export default function IdeaGeneratorScreen({navigation}: { navigation: any }) {
    const [selected, setSelected] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(false);
    const [idea, setIdea] = useState("");

    const chosen = useMemo(() => CATEGORIES.filter((c) => selected[c]), [selected]);
    const toggle = (k: string) => setSelected((p) => ({...p, [k]: !p[k]}));

    const goBack = () => {
        if (navigation?.canGoBack?.()) navigation.goBack();
        else navigation?.navigate?.("Welcome");
    };

    async function generateIdea() {
        try {
            setLoading(true);
            const body = {
                model: "openai",
                seed: Date.now() % 100000,
                messages: [
                    {role: "system", content: "Du gibst kurze, prägnante Kunst-Ideen auf Deutsch."},
                    {
                        role: "user",
                        content: [
                            "Erzeuge eine originelle Bild-/Kunst-Idee in EINEM Satz.",
                            `Kategorien: ${chosen.length ? chosen.join(", ") : "random"}.`,
                            "Enthalte 1 Subjekt + 1 Stilhinweis + 1 Farbstimmung.",
                            "Max. 25 Wörter. Nur Klartext.",
                        ].join(" "),
                    },
                ],
            };
            const res = await fetch("https://text.pollinations.ai/openai", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(body),
            });
            const json = await res.json();
            setIdea(json?.choices?.[0]?.message?.content?.trim?.() || "Keine Idee gefunden.");
        } catch (e: any) {
            Alert.alert("Fehler", e?.message || "Konnte keine Idee generieren.");
        } finally {
            setLoading(false);
        }
    }

    async function save() {
        try {
            if (!idea.trim()) return Alert.alert("Hinweis", "Bitte zuerst eine Idee generieren.");
            const item = {
                type: "idea" as const,
                categories: chosen,
                idea,
                savedAt: Date.now(),
                dateKey: new Date().toISOString().slice(0, 10),
            };
            const raw = await AsyncStorage.getItem("galerie");
            const arr = raw ? JSON.parse(raw) : [];
            await AsyncStorage.setItem("galerie", JSON.stringify([item, ...arr]));
            Alert.alert("Gespeichert", "In deiner Galerie gespeichert!");
        } catch {
            Alert.alert("Fehler", "Konnte nicht speichern.");
        }
    }

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <Pressable onPress={goBack} hitSlop={12} style={styles.backBtn}>
                        <Text style={styles.backArrow}>←</Text>
                    </Pressable>
                    <Text style={styles.headerTitle}>Idee generieren</Text>
                    <View style={{width: 28}}/>
                </View>


                <View style={styles.middle}>
                    <View style={styles.grid}>
                        {CATEGORIES.map((c) => (
                            <Pressable key={c} onPress={() => toggle(c)} style={styles.row}>
                                <View style={[styles.checkbox, selected[c] && styles.checkboxOn]}>
                                    {selected[c] && <Text style={styles.checkmark}>✓</Text>}
                                </View>
                                <Text style={styles.catLabel}>{c}</Text>
                            </Pressable>
                        ))}
                    </View>

                    <Pressable
                        style={[styles.primaryBtn, loading && {opacity: 0.7}]}
                        onPress={generateIdea}
                        disabled={loading}
                    >
                        {loading ? <ActivityIndicator color="#fff"/> :
                            <Text style={styles.primaryText}>Idee generieren</Text>}
                    </Pressable>

                    <View style={styles.resultBox}>
                        <Text style={styles.resultText}>{idea ? idea : "Deine Idee erscheint hier …"}</Text>
                    </View>
                </View>

                <Pressable
                    style={[styles.secondaryBtn, loading && {opacity: 0.7}]}
                    onPress={save}
                    disabled={loading}
                >
                    <Text style={styles.secondaryText}>speichern</Text>
                </Pressable>
            </View>
        </SafeAreaView>
    );
}

/* ---------- Styles---------- */
const styles = StyleSheet.create({
    safe: {flex: 1, backgroundColor: "#e0e3fa"},


    container: {
        flex: 1,
        paddingTop: 24,
        paddingBottom: 20,
        paddingHorizontal: 20,
        justifyContent: "space-between",
    },

    header: {
        marginBottom: 8,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    backBtn: {padding: 8},
    backArrow: {fontSize: 22, color: "#323549"},
    headerTitle: {fontSize: 20, fontWeight: "700", color: "#323549"},

    middle: {
        flexGrow: 1,
        justifyContent: "space-between",
        gap: 16,
    },

    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        columnGap: 24,
        rowGap: 12,
        paddingHorizontal: 2,
    },
    row: {width: "45%", flexDirection: "row", alignItems: "center", gap: 8},
    checkbox: {
        width: 26, height: 26, borderRadius: 7,
        borderWidth: 2, borderColor: "#323549",
        alignItems: "center", justifyContent: "center",
        backgroundColor: "#adb9ef",
    },
    checkboxOn: {backgroundColor: "#323549"},
    checkmark: {color: "white", fontWeight: "800"},
    catLabel: {color: "#323549", fontSize: 16, fontWeight: "500"},

    primaryBtn: {
        alignSelf: "stretch",
        backgroundColor: "#323549",
        paddingVertical: 12,
        borderRadius: 16,
        alignItems: "center",
    },
    primaryText: {color: "#fff", fontWeight: "700", fontSize: 16},

    resultBox: {
        borderRadius: 20,
        borderColor: "#323549",
        borderWidth: 2,
        padding: 16,
        minHeight: 200,
        backgroundColor: "rgba(255,255,255,0.6)",
        justifyContent: "center",
        marginBottom: 90,
    },
    resultText: {color: "#323549", fontSize: 18, lineHeight: 24},

    secondaryBtn: {
        alignSelf: "stretch",
        backgroundColor: "#adb9ef",
        paddingVertical: 12,
        borderRadius: 16,
        borderColor: "#323549",
        borderWidth: 2,
        alignItems: "center",
    },
    secondaryText: {color: "#323549", fontWeight: "800", fontSize: 16},
});
