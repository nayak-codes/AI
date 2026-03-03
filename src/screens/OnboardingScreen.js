import React, { useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { COLORS } from '../constants/colors';

const { width, height } = Dimensions.get('window');

const SLIDES = [
    {
        id: '1',
        emoji: '🤖',
        title: 'Meet Rolexa AI',
        subtitle: 'Your personal AI expert — always in your pocket',
    },
    {
        id: '2',
        emoji: '🎭',
        title: 'Pick Your Expert',
        subtitle:
            'Choose from 7 role-based AI experts — Teacher, Doctor, Lawyer & more',
    },
    {
        id: '3',
        emoji: '🚀',
        title: 'Chat & Learn',
        subtitle: 'Get smart answers instantly, tailored just for students like you',
    },
];

export default function OnboardingScreen({ navigation }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef(null);

    const handleNext = () => {
        if (currentIndex < SLIDES.length - 1) {
            flatListRef.current.scrollToIndex({ index: currentIndex + 1 });
            setCurrentIndex(currentIndex + 1);
        } else {
            navigation.replace('Login');
        }
    };

    const handleSkip = () => navigation.replace('Login');

    return (
        <View style={styles.container}>
            <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
                <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>

            <FlatList
                ref={flatListRef}
                data={SLIDES}
                horizontal
                pagingEnabled
                scrollEnabled={false}
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.slide}>
                        <View style={styles.emojiContainer}>
                            <Text style={styles.emoji}>{item.emoji}</Text>
                        </View>
                        <Text style={styles.title}>{item.title}</Text>
                        <Text style={styles.subtitle}>{item.subtitle}</Text>
                    </View>
                )}
            />

            <View style={styles.footer}>
                <View style={styles.dots}>
                    {SLIDES.map((_, i) => (
                        <View
                            key={i}
                            style={[styles.dot, i === currentIndex && styles.dotActive]}
                        />
                    ))}
                </View>

                <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
                    <Text style={styles.nextText}>
                        {currentIndex === SLIDES.length - 1 ? "Let's Go 🚀" : 'Next →'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    skipBtn: {
        position: 'absolute',
        top: 55,
        right: 24,
        zIndex: 10,
    },
    skipText: {
        color: COLORS.textSecondary,
        fontSize: 15,
        fontWeight: '600',
    },
    slide: {
        width,
        paddingHorizontal: 32,
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    emojiContainer: {
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: COLORS.bgCard,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 40,
        borderWidth: 2,
        borderColor: COLORS.border,
    },
    emoji: {
        fontSize: 64,
    },
    title: {
        fontSize: 30,
        fontWeight: '800',
        color: COLORS.textPrimary,
        textAlign: 'center',
        marginBottom: 16,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 17,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 26,
    },
    footer: {
        paddingHorizontal: 32,
        paddingBottom: 50,
        alignItems: 'center',
        gap: 28,
    },
    dots: {
        flexDirection: 'row',
        gap: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.border,
    },
    dotActive: {
        width: 24,
        backgroundColor: COLORS.primary,
    },
    nextBtn: {
        width: '100%',
        backgroundColor: COLORS.primary,
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    nextText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },
});
