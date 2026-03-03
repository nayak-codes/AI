import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { ROLES } from '../constants/roles';

export default function ProfileScreen({ navigation }) {
    // TODO: Replace with real user from Firebase auth
    const user = { name: 'Student', email: 'student@rolexa.ai' };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.heading}>Profile</Text>
                </View>

                {/* Avatar */}
                <View style={styles.avatarSection}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                            {user.name.charAt(0).toUpperCase()}
                        </Text>
                    </View>
                    <Text style={styles.userName}>{user.name}</Text>
                    <Text style={styles.userEmail}>{user.email}</Text>
                </View>

                {/* Stats */}
                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statNum}>{ROLES.length}</Text>
                        <Text style={styles.statLabel}>AI Roles</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statNum}>0</Text>
                        <Text style={styles.statLabel}>Chats</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statNum}>V1</Text>
                        <Text style={styles.statLabel}>Version</Text>
                    </View>
                </View>

                {/* Available Roles */}
                <Text style={styles.sectionTitle}>Your AI Experts</Text>
                {ROLES.map((role) => (
                    <TouchableOpacity
                        key={role.id}
                        style={styles.roleRow}
                        onPress={() => navigation.navigate('Chat', { role })}
                    >
                        <View style={[styles.roleIcon, { backgroundColor: role.color + '20' }]}>
                            <Text style={styles.roleEmoji}>{role.emoji}</Text>
                        </View>
                        <View style={styles.roleInfo}>
                            <Text style={styles.roleTitle}>{role.title}</Text>
                            <Text style={styles.roleDesc} numberOfLines={1}>{role.description}</Text>
                        </View>
                        <Text style={[styles.roleArrow, { color: role.color }]}>→</Text>
                    </TouchableOpacity>
                ))}

                {/* Sign out placeholder */}
                <TouchableOpacity
                    style={styles.signOutBtn}
                    onPress={() => navigation.replace('Login')}
                >
                    <Text style={styles.signOutText}>Sign Out</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    scroll: {
        paddingBottom: 40,
    },
    header: {
        paddingTop: 55,
        paddingHorizontal: 24,
        paddingBottom: 16,
    },
    heading: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.textPrimary,
        letterSpacing: -0.5,
    },
    avatarSection: {
        alignItems: 'center',
        paddingVertical: 24,
        gap: 8,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    avatarText: {
        fontSize: 36,
        fontWeight: '800',
        color: '#fff',
    },
    userName: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    userEmail: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    statsRow: {
        flexDirection: 'row',
        marginHorizontal: 24,
        backgroundColor: COLORS.bgCard,
        borderRadius: 20,
        padding: 20,
        marginBottom: 28,
        gap: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    statBox: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    statNum: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.textPrimary,
    },
    statLabel: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: COLORS.textPrimary,
        paddingHorizontal: 24,
        marginBottom: 12,
    },
    roleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 12,
        gap: 14,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    roleIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    roleEmoji: {
        fontSize: 22,
    },
    roleInfo: {
        flex: 1,
        gap: 2,
    },
    roleTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.textPrimary,
    },
    roleDesc: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    roleArrow: {
        fontSize: 18,
        fontWeight: '700',
    },
    signOutBtn: {
        margin: 24,
        marginTop: 32,
        paddingVertical: 14,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.error,
        alignItems: 'center',
    },
    signOutText: {
        color: COLORS.error,
        fontSize: 16,
        fontWeight: '700',
    },
});
