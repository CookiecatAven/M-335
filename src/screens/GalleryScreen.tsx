/**
 * GalleryScreen
 * Aggregates saved items (daily prompts, ideas, and palettes) in a single list.
 */
import React, {useCallback, useState} from "react";
import {View, Text, StyleSheet, Pressable, FlatList, Alert} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useFocusEffect} from "@react-navigation/native";

/**
 * Normalized gallery item for rendering.
 */
 type GalleryItem = {
    id: string;
    type: "palette" | "daily" | "idea";
    title: string;
    subtitle?: string;
    previewColors?: string[];
    ideaText?: string;
    date: number;
    raw: any;
};

/**
 * Screen to view and delete saved items.
 * @param navigation - Navigation object for back navigation
 */
export default function GalleryScreen({navigation}: { navigation: any }) {
    const [items, setItems] = useState<GalleryItem[]>([]);

    useFocusEffect(
        useCallback(() => {
            (async () => {
                const all: GalleryItem[] = [];

                const toMs = (iso?: string, fallback = Date.now()) => {
                    const n = Date.parse(iso ?? "");
                    return Number.isNaN(n) ? fallback : n;
                };

                // 1) "gallery": daily + idea
                const rawG = await AsyncStorage.getItem("galerie");
                const g = rawG ? JSON.parse(rawG) : [];
                for (const x of g) {
                    if (x?.type === "daily") {
                        const dateMs = typeof x?.savedAt === "number" ? x.savedAt : toMs(x?.dateKey);
                        all.push({
                            id: `daily:${x.dateKey}`,
                            type: "daily",
                            title: "Idee des Tages",
                            subtitle: x.dateKey,
                            previewColors: Array.isArray(x.palette) ? x.palette : undefined,
                            ideaText: x.prompt,
                            date: dateMs,
                            raw: x,
                        });
                    } else if (x?.type === "idea") {
                        const dateMs = x?.savedAt ?? Date.now();
                        all.push({
                            id: `idea:${dateMs}:${(x.idea || "").slice(0, 8)}`,
                            type: "idea",
                            title: titleFromIdea(x.idea),
                            subtitle: Array.isArray(x.categories) ? x.categories.join(", ") : undefined,
                            ideaText: x.idea,
                            date: dateMs,
                            raw: x,
                        });
                    }
                }

                // 2) "paletten": from Palette screen
                const rawP = await AsyncStorage.getItem("paletten");
                const p = rawP ? JSON.parse(rawP) : [];
                for (const x of p) {
                    const t = toMs(x?.datum);
                    all.push({
                        id: `palette:${x?.datum ?? t}`,
                        type: "palette",
                        title: "Palette",
                        subtitle: new Date(t).toLocaleDateString(),
                        previewColors: Array.isArray(x?.farben) ? x.farben : undefined,
                        date: t,
                        raw: x,
                    });
                }

                all.sort((a, b) => b.date - a.date);
                setItems(all);
            })();
        }, [])
    );

    const goBack = () => {
        if (navigation?.canGoBack?.()) navigation.goBack();
        else navigation?.navigate?.("Welcome");
    };

    const confirmDelete = (item: GalleryItem) => {
        Alert.alert("Löschen?", "Eintrag wirklich löschen?", [
            {text: "Abbrechen", style: "cancel"},
            {text: "Löschen", style: "destructive", onPress: () => handleDelete(item)},
        ]);
    };

    const handleDelete = async (item: GalleryItem) => {
        try {
            if (item.type === "palette") {
                // delete from "paletten"
                const raw = await AsyncStorage.getItem("paletten");
                const arr = raw ? JSON.parse(raw) : [];
                const next = arr.filter((e: any) => {
                    // match by date or colors array
                    const sameDatum = e?.datum === item.raw?.datum;
                    const sameColors =
                        Array.isArray(e?.farben) &&
                        Array.isArray(item.raw?.farben) &&
                        JSON.stringify(e.farben) === JSON.stringify(item.raw.farben);
                    return !(sameDatum || sameColors);
                });
                await AsyncStorage.setItem("paletten", JSON.stringify(next));
            } else {
                // delete from "galerie" (daily/idea)
                const raw = await AsyncStorage.getItem("galerie");
                const arr = raw ? JSON.parse(raw) : [];
                const next = arr.filter((e: any) => {
                    if (item.type === "daily") {
                        const sameDateKey = e?.type === "daily" && e?.dateKey === item.raw?.dateKey;
                        const sameSaved = e?.type === "daily" && e?.savedAt === item.raw?.savedAt && e?.savedAt != null;
                        return !(sameDateKey || sameSaved);
                    }
                    if (item.type === "idea") {
                        const sameSaved = e?.type === "idea" && e?.savedAt === item.raw?.savedAt && e?.savedAt != null;
                        const sameIdea =
                            e?.type === "idea" &&
                            e?.idea === item.raw?.idea &&
                            JSON.stringify(e?.categories ?? []) === JSON.stringify(item.raw?.categories ?? []);
                        return !(sameSaved || sameIdea);
                    }
                    return true;
                });
                await AsyncStorage.setItem("galerie", JSON.stringify(next));
            }

            setItems((prev) => prev.filter((it) => it.id !== item.id));
        } catch (e) {
            Alert.alert("Fehler", "Konnte den Eintrag nicht löschen.");
        }
    };

    const renderItem = ({item}: { item: GalleryItem }) => (
        <View style={styles.card}>
            <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>
                    {item.type === "palette" ? "Palette" : item.type === "daily" ? "Idee des Tages" : "Idee"}
                </Text>

                <View style={styles.headerRight}>
                    <Text style={styles.cardDate}>{formatDate(item.date)}</Text>
                    <Pressable onPress={() => confirmDelete(item)} hitSlop={10} style={styles.trashBtn}>
                        <Text style={styles.trashIcon}>🗑️</Text>
                    </Pressable>
                </View>
            </View>

            {item.previewColors && (
                <>
                    <View style={styles.strip}>
                        {item.previewColors.map((c, i) => (
                            <View key={`${c}-${i}`} style={[styles.swatch, {backgroundColor: c}]}/>
                        ))}
                    </View>
                    <View style={styles.hexRow}>
                        {item.previewColors.map((c, i) => (
                            <Text key={`${c}-hex-${i}`} style={styles.hexText}>
                                {c.toUpperCase()}
                            </Text>
                        ))}
                    </View>
                </>
            )}

            {!!item.ideaText && (
                <Text style={styles.cardSubtitle}>
                    {item.ideaText}
                </Text>
            )}
            {!!item.subtitle && !item.previewColors && (
                <Text numberOfLines={1} style={styles.cardSubtitle}>{item.subtitle}</Text>
            )}
        </View>
    );
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Pressable onPress={goBack} hitSlop={12} style={styles.backBtn}>
                    <Text style={styles.backArrow}>←</Text>
                </Pressable>
                <Text style={styles.headerTitle}>Galerie</Text>
                <View style={{width: 28}}/>
            </View>

            {items.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyText}>Noch nichts gespeichert.</Text>
                    <Text style={styles.emptyText2}>Speichere Paletten oder Ideen – sie erscheinen hier.</Text>
                </View>
            ) : (
                <FlatList
                    data={items}
                    keyExtractor={(it) => it.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    ItemSeparatorComponent={() => <View style={{height: 14}}/>}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

/* ---------- helpers ---------- */
export function titleFromIdea(s: string = "") {
    const clean = s.replace(/\s+/g, " ").trim();
    const words = clean.split(" ");
    return words.slice(0, Math.min(3, words.length)).join(" ") || "Idee";
}

function formatDate(ms: number) {
    try {
        const d = new Date(ms);
        return d.toLocaleDateString();
    } catch {
        return "";
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#e1c8f5",
        paddingHorizontal: 16,
        paddingTop: 28,
        paddingBottom: 16,
        gap: 14,
    },

    header: {
        marginTop: 12,
        marginBottom: 6,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    backBtn: {padding: 8},
    backArrow: {fontSize: 22, color: "#2c033e"},
    headerTitle: {fontSize: 20, fontWeight: "700", color: "#2c033e"},

    listContent: {
        paddingTop: 6,
        paddingBottom: 30,
    },

    card: {
        backgroundColor: "#ede3f6",
        borderRadius: 14,
        borderWidth: 2,
        borderColor: "#2c033e",
        paddingVertical: 12,
        paddingHorizontal: 14,
        gap: 8,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "baseline",
    },
    headerRight: {flexDirection: "row", alignItems: "center", gap: 8},
    cardTitle: {color: "#2c033e", fontWeight: "800", fontSize: 16},
    cardDate: {color: "#2c033e", opacity: 0.7},

    trashBtn: {paddingVertical: 2, paddingHorizontal: 4},
    trashIcon: {fontSize: 16, color: "#2c033e"},

    strip: {
        flexDirection: "row",
        gap: 6,
        marginTop: 4,
    },
    swatch: {
        flex: 1,
        height: 22,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: "rgba(0,0,0,0.1)",
    },

    hexRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 6,
        paddingHorizontal: 2,
    },
    hexText: {color: "#2c033e", fontWeight: "700", fontSize: 12},

    cardSubtitle: {color: "#2c033e", opacity: 0.9},

    empty: {flex: 1, alignItems: "center", justifyContent: "center"},
    emptyText: {color: "#2c033e", fontWeight: "700", fontSize: 16},
    emptyText2: {color: "#2c033e", opacity: 0.8, marginTop: 6},
});
