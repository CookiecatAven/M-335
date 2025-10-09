/**
 * PromptOfDayScreen
 * Shows a deterministic daily prompt with a generated color palette.
 * Refreshes automatically at midnight and allows saving to the gallery.
 */
import React, {useEffect, useMemo, useRef, useState} from "react";
import {View, Text, Pressable, StyleSheet, Alert} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Screen component for the daily prompt.
 * @param navigation - Navigation object for going back
 */
export default function PromptOfDayScreen({navigation}: { navigation: any }) {
    type DayEntry = { dateKey: string; prompt: string; palette: string[]; savedAt?: number; type: "daily" };

    const [entry, setEntry] = useState<DayEntry | null>(null);
    const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const midnightRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [tick, setTick] = useState(0); // for countdown

    useEffect(() => {
        let isMounted = true;

        const boot = async () => {
            const now = new Date();
            const e = await makeEntryForAsync(now);
            if (isMounted) setEntry(e);

            // Switch exactly at midnight
            midnightRef.current = setTimeout(async () => {
                const fresh = await makeEntryForAsync(new Date());
                if (isMounted) setEntry(fresh);
            }, nextMidnight() - now.getTime());

            // Update countdown every 30 seconds
            tickRef.current = setInterval(() => setTick((t) => t + 1), 30_000);
        };

        boot();

        return () => {
            isMounted = false;
            if (midnightRef.current) clearTimeout(midnightRef.current);
            if (tickRef.current) clearInterval(tickRef.current);
        };
    }, []);

    const countdown = useMemo(() => {
        const rest = nextMidnight() - Date.now();
        const h = Math.max(0, Math.floor(rest / 3_600_000));
        const m = Math.max(0, Math.floor((rest % 3_600_000) / 60_000));
        return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")} bis zum nächsten Prompt`;
    }, [entry?.dateKey, tick]);

    const goBack = () => {
        if (navigation?.canGoBack?.()) navigation.goBack();
        else navigation?.navigate?.("Welcome");
    };

    const speichern = async () => {
        if (!entry) return;
        try {
            const raw = await AsyncStorage.getItem("galerie");
            const liste: DayEntry[] = raw ? JSON.parse(raw) : [];
            const item: DayEntry = {...entry, savedAt: Date.now(), type: "daily"};
            // one entry per date
            const next = [item, ...liste.filter((x) => x.dateKey !== entry.dateKey)];
            await AsyncStorage.setItem("galerie", JSON.stringify(next));
            Alert.alert("Gespeichert", "Die Idee des Tages wurde gespeichert!");
        } catch {
            Alert.alert("Fehler", "Konnte nicht speichern.");
        }
    };

    if (!entry) return null;
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Pressable onPress={goBack} hitSlop={12} style={styles.backBtn}>
                    <Text style={styles.backArrow}>←</Text>
                </Pressable>
                <Text style={styles.headerTitle}>Idee des Tages</Text>
                <View style={{width: 28}}/>
            </View>

            <View style={styles.content}>
                <View style={styles.promptBox}>
                    <Text style={styles.promptText}>{entry.prompt}</Text>
                    <Text style={styles.promptSub}>für den {entry.dateKey}</Text>
                </View>
                <View style={styles.paletteWrap}>
                    <View style={styles.paletteBox}>
                        {entry.palette.map((c, i) => (
                            <View key={i} style={[styles.farbe, {backgroundColor: c}]}/>
                        ))}
                    </View>
                    <View style={styles.hexRow}>
                        {entry.palette.map((c, i) => (
                            <Text key={i} style={styles.hexText}>{c.toUpperCase()}</Text>
                        ))}
                    </View>
                    <Text style={styles.hint}>⏱ {countdown}</Text>
                </View>
                <View style={styles.actions}>
                    <Pressable style={styles.secondaryBtn} onPress={speichern}>
                        <Text style={styles.secondaryText}>speichern</Text>
                    </Pressable>
                </View>
            </View>
        </View>
    );
}

/* ---------------- Pollinations + Fallback ---------------- */

/**
 * Returns a one-sentence daily prompt.
 * Tries Pollinations (OpenAI-compatible) first and falls back to a local deterministic generator.
 * @param date - Date used to derive the day cache key
 * @param seed - Seed used to keep results stable for the same day
 */
async function getDailyPrompt(date: Date, seed: number): Promise<string> {
    const dateKey = date.toISOString().slice(0, 10);
    const cacheKey = `@daily_prompt:${dateKey}`;

    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
        try {
            const {prompt} = JSON.parse(cached);
            if (typeof prompt === "string" && prompt.trim()) return prompt;
        } catch {
        }
    }

    // 2) API (OpenAI-compatible via Pollinations)
    try {
        const body = {
            model: "openai",
            seed: seed % 100000, // stable per day
            messages: [
                {role: "system", content: "Du gibst kurze, prägnante Kunst-Ideen (Deutsch)."},
                {
                    role: "user",
                    content: [
                        "Erzeuge eine originelle Bild-/Kunst-Idee in EINEM Satz.",
                        "Enthalte 1 Subjekt + 1 Stilhinweis + 1 Farbstimmung.",
                        "Max. 25 Wörter. Nur Klartext – keine Aufzählungen.",
                    ].join(" "),
                },
            ],
        };

        const res = await fetch("https://text.pollinations.ai/openai", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(body),
        });

        if (res.ok) {
            const json = await res.json();
            const content = json?.choices?.[0]?.message?.content?.trim?.();
            if (content) {
                const prompt = sanitize(content);
                await AsyncStorage.setItem(cacheKey, JSON.stringify({prompt}));
                return prompt;
            }
        }
    } catch (e) {
    }

    // 3) Local fallback (deterministic from seed)
    const prompt = localPromptFromSeed(seed);
    await AsyncStorage.setItem(cacheKey, JSON.stringify({prompt}));
    return prompt;
}

// Build fallback prompt locally (deterministic)
function localPromptFromSeed(seed: number) {
    const rnd = mulberry32(seed);
    const subjects = ["Astronaut", "Katze", "Roboter", "Bergdorf", "Tänzerin", "Fuchs", "Uhrmacher", "Taucher"];
    const styles = ["als Aquarell", "im Neonstil", "in Pixelart", "als Collage", "im Low-Poly-Look", "als Linoldruck"];
    const moods = ["in kühlen Blautönen", "in warmem Pastell", "mit violetten Akzenten", "in Gold & Schwarz", "in Nebellicht"];
    const s = subjects[Math.floor(rnd() * subjects.length)];
    const st = styles[Math.floor(rnd() * styles.length)];
    const m = moods[Math.floor(rnd() * moods.length)];
    return `${s} ${st}, ${m}.`;
}

/* ---------------- Farbpalette & Seed ---------------- */
export function seedFromDate(d: Date) {
    const yyyy = d.getFullYear();
    const mm = d.getMonth() + 1;
    const dd = d.getDate();
    let s = yyyy * 10000 + mm * 100 + dd;
    s ^= 0x9e3779b9;
    return s >>> 0;
}

function mulberry32(seed: number) {
    let t = seed >>> 0;
    return function () {
        t += 0x6D2B79F5;
        let r = Math.imul(t ^ (t >>> 15), 1 | t);
        r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
        return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
}

export function hslToHex(h: number, s: number, l: number): string {
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
        const k = (n + h / 30) % 12;
        const c = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
        return Math.round(255 * c).toString(16).padStart(2, "0");
    };
    return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

/**
 * Generates a 5-color palette in HEX based on a numeric seed.
 * Uses HSL variations to create pleasant, varied palettes.
 * @param seed - Number to seed the pseudo-random algorithm
 * @param count - Number of colors to produce (default 5)
 */
export function generatePalette(seed: number, count = 5) {
    const rnd = mulberry32(seed);
    const baseHue = Math.floor(rnd() * 360);
    const arr: string[] = [];
    for (let i = 0; i < count; i++) {
        const hue = (baseHue + Math.floor(rnd() * 50) - 25 + i * (360 / count)) % 360;
        const s = 0.50 + rnd() * 0.35; // 50–85 %
        const l = 0.42 + rnd() * 0.28; // 42–70 %
        arr.push(hslToHex((hue + 360) % 360, s, l));
    }
    return arr;
}

function nextMidnight() {
    const n = new Date();
    n.setHours(24, 0, 0, 0);
    return n.getTime();
}

async function makeEntryForAsync(d: Date) {
    const dateKey = d.toISOString().slice(0, 10);
    const seed = seedFromDate(d);
    const prompt = await getDailyPrompt(d, seed);
    const palette = generatePalette(seed);
    return {dateKey, prompt, palette, type: "daily" as const};
}

export function sanitize(s: string) {
    return s.replace(/\s+/g, " ").replace(/^[\"'«»„”“]+|[\"'«»„”“]+$/g, "").trim();
}

/* ---------------- Styles ---------------- */
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#ffc9c9",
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
    backArrow: {fontSize: 22, color: "#4c0e0e"},
    headerTitle: {fontSize: 20, fontWeight: "600", color: "#4c0e0e"},

    content: {flex: 1, justifyContent: "space-between"},

    promptBox: {
        borderRadius: 20,
        borderColor: "#4c0e0e",
        borderWidth: 2,
        padding: 16,
        minHeight: 160,
        backgroundColor: "rgb(255,234,234)",
    },
    promptText: {color: "#4c0e0e", fontSize: 18, fontWeight: "600", lineHeight: 24},
    promptSub: {color: "#4c0e0e", opacity: 0.7, marginTop: 6},

    paletteWrap: {marginTop: 16, marginBottom: 12},
    paletteBox: {
        flexDirection: "row",
        borderRadius: 20,
        borderColor: "#4c0e0e",
        borderWidth: 2,
        overflow: "hidden",
        height: 140,
        alignSelf: "stretch",
    },
    farbe: {flex: 1},

    hexRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 12,
        paddingHorizontal: 6,
    },
    hexText: {fontWeight: "600", color: "#4c0e0e"},

    actions: {gap: 12, alignItems: "center"},

    secondaryBtn: {
        alignSelf: "stretch",
        backgroundColor: "#ffeaea",
        paddingVertical: 10,
        borderRadius: 14,
        borderColor: "#4c0e0e",
        borderWidth: 2,
        alignItems: "center",
        marginBottom: 50,
    },
    secondaryText: {color: "#4c0e0e", fontWeight: "700", fontSize: 16},

    hint: {textAlign: "center", color: "#4B5563", marginTop: 6},
});
