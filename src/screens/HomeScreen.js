import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    StatusBar,
    Dimensions,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { ROLES } from '../constants/roles';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48 - 12) / 2;

function RoleCard({ role, onPress }) {
    return (
        <TouchableOpacity
            style={[styles.card, { borderColor: role.color + '40' }]}
            onPress={onPress}
            activeOpacity={0.85}
        >
            <View style={[styles.cardIcon, { backgroundColor: role.color + '20' }]}>
                <Text style={styles.cardEmoji}>{role.emoji}</Text>
            </View>
            <Text style={styles.cardTitle}>{role.title}</Text>
            <Text style={styles.cardDesc} numberOfLines={2}>
                {role.description}
            </Text>
            <View style={[styles.cardTag, { backgroundColor: role.color + '25' }]}>
                <Text style={[styles.cardTagText, { color: role.color }]}>Chat →</Text>
            </View>
        </TouchableOpacity>
    );
}

export default function HomeScreen({ navigation }) {
    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hello 👋</Text>
                    <Text style={styles.heading}>Pick your AI Expert</Text>
                </View>
                <Text style={styles.headerEmoji}>🤖</Text>
            </View>

            {/* Subtitle */}
            <Text style={styles.subheading}>
                Choose a role and start chatting instantly
            </Text>

            {/* Role Grid */}
            <FlatList
                data={ROLES}
                keyExtractor={(item) => item.id}
                numColumns={2}
                columnWrapperStyle={styles.row}
                contentContainerStyle={styles.grid}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <RoleCard
                        role={item}
                        onPress={() => navigation.navigate('Chat', { role: item })}
                    />
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
        paddingTop: 55,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: 24,
        marginBottom: 6,
    },
    greeting: {
        fontSize: 15,
        color: COLORS.textSecondary,
        fontWeight: '500',
        marginBottom: 4,
    },
    heading: {
        fontSize: 26,
        fontWeight: '800',
        color: COLORS.textPrimary,
        letterSpacing: -0.5,
    },
    headerEmoji: {
        fontSize: 36,
    },
    subheading: {
        fontSize: 14,
        color: COLORS.textMuted,
        paddingHorizontal: 24,
        marginBottom: 20,
    },
    grid: {
        paddingHorizontal: 24,
        paddingBottom: 24,
        gap: 12,
    },
    row: {
        gap: 12,
        justifyContent: 'space-between',
    },
    card: {
        width: CARD_WIDTH,
        backgroundColor: COLORS.bgCard,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        gap: 10,
    },
    cardIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardEmoji: {
        fontSize: 26,
    },
    cardTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    cardDesc: {
        fontSize: 12,
        color: COLORS.textSecondary,
        lineHeight: 17,
    },
    cardTag: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    cardTagText: {
        fontSize: 12,
        fontWeight: '700',
    },
});
