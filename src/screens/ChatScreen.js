import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    StatusBar,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { sendMessageStream } from '../services/aiService';
import MarkdownText from '../components/MarkdownText';

export default function ChatScreen({ route, navigation }) {
    const { role } = route.params;
    const [messages, setMessages] = useState([
        {
            id: '1',
            text: `Hi! I'm your **${role.title}** ${role.emoji}\n\n${role.description}.\n\nAsk me anything — I'm here to help!`,
            isAI: true,
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const flatListRef = useRef(null);

    const scrollToBottom = () => {
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 80);
    };

    const handleSend = async () => {
        const text = input.trim();
        if (!text || loading) return;

        const userMsg = { id: Date.now().toString(), text, isAI: false };
        const currentMessages = [...messages];
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setLoading(true);
        scrollToBottom();

        // Create empty AI message to stream into
        const aiMsgId = (Date.now() + 1).toString();
        setMessages((prev) => [...prev, { id: aiMsgId, text: '', isAI: true, isStreaming: true }]);

        sendMessageStream(
            role,
            currentMessages,
            text,
            // onToken
            (token) => {
                setMessages((prev) =>
                    prev.map((m) => m.id === aiMsgId ? { ...m, text: m.text + token } : m)
                );
                flatListRef.current?.scrollToEnd({ animated: false });
            },
            // onDone
            (fullResponse) => {
                setMessages((prev) =>
                    prev.map((m) =>
                        m.id === aiMsgId ? { ...m, text: fullResponse, isStreaming: false } : m
                    )
                );
                setLoading(false);
                scrollToBottom();
            },
            // onError
            (error) => {
                setMessages((prev) =>
                    prev.map((m) =>
                        m.id === aiMsgId
                            ? { ...m, text: `⚠️ ${error.message}`, isStreaming: false, isError: true }
                            : m
                    )
                );
                setLoading(false);
            }
        );
    };

    const renderMessage = ({ item }) => {
        const isAI = item.isAI;
        return (
            <View style={[styles.msgRow, isAI ? styles.aiRow : styles.userRow]}>
                {isAI && (
                    <View style={[styles.avatar, { backgroundColor: role.color + '25' }]}>
                        <Text style={styles.avatarEmoji}>{role.emoji}</Text>
                    </View>
                )}
                <View
                    style={[
                        styles.bubble,
                        isAI ? [styles.aiBubble, { borderColor: role.color + '25' }] : styles.userBubble,
                        item.isError && styles.errorBubble,
                        !isAI && { backgroundColor: role.color },
                    ]}
                >
                    {isAI ? (
                        // AI messages: render markdown
                        <View>
                            <MarkdownText text={item.text} color={COLORS.textPrimary} />
                            {item.isStreaming && (
                                <Text style={[styles.cursor, { color: role.color }]}>▋</Text>
                            )}
                        </View>
                    ) : (
                        // User messages: plain text
                        <Text style={styles.userText}>{item.text}</Text>
                    )}
                </View>
            </View>
        );
    };

    const renderHeader = () => (
        <View style={styles.chatHeader}>
            <Text style={[styles.chatHeaderText, { color: role.color + '99' }]}>
                Today
            </Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Text style={styles.backIcon}>←</Text>
                </TouchableOpacity>
                <View style={[styles.headerAvatar, { backgroundColor: role.color + '20' }]}>
                    <Text style={styles.headerEmoji}>{role.emoji}</Text>
                </View>
                <View style={styles.headerMeta}>
                    <Text style={styles.headerTitle}>{role.title}</Text>
                    <View style={styles.statusRow}>
                        <View style={[styles.onlineDot, { backgroundColor: loading ? COLORS.warning : COLORS.success }]} />
                        <Text style={[styles.headerSub, { color: loading ? COLORS.warning : COLORS.success }]}>
                            {loading ? 'Typing...' : 'Online'}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Messages */}
            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={renderMessage}
                ListHeaderComponent={renderHeader}
                contentContainerStyle={styles.messageList}
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
                onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
                maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
            />

            {/* Input Bar */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <View style={styles.inputBar}>
                    <TextInput
                        style={styles.input}
                        placeholder={`Message ${role.title}...`}
                        placeholderTextColor={COLORS.textMuted}
                        value={input}
                        onChangeText={setInput}
                        multiline
                        maxLength={1000}
                        onFocus={scrollToBottom}
                    />
                    <TouchableOpacity
                        style={[
                            styles.sendBtn,
                            { backgroundColor: role.color },
                            (!input.trim() || loading) && styles.sendDisabled,
                        ]}
                        onPress={handleSend}
                        disabled={!input.trim() || loading}
                    >
                        {loading
                            ? <ActivityIndicator size="small" color="#fff" />
                            : <Text style={styles.sendIcon}>↑</Text>
                        }
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },

    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: Platform.OS === 'ios' ? 56 : 48,
        paddingBottom: 14,
        paddingHorizontal: 16,
        backgroundColor: COLORS.bgCard,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        gap: 12,
    },
    backBtn: { padding: 4, marginRight: 2 },
    backIcon: { fontSize: 24, color: COLORS.textPrimary, fontWeight: '600' },
    headerAvatar: {
        width: 42, height: 42, borderRadius: 13,
        alignItems: 'center', justifyContent: 'center',
    },
    headerEmoji: { fontSize: 22 },
    headerMeta: { flex: 1, gap: 2 },
    headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    onlineDot: { width: 7, height: 7, borderRadius: 4 },
    headerSub: { fontSize: 12, fontWeight: '600' },

    // Chat area
    chatHeader: { alignItems: 'center', paddingVertical: 16 },
    chatHeaderText: { fontSize: 12, fontWeight: '600' },
    messageList: { padding: 16, paddingBottom: 12 },

    // Messages
    msgRow: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 10,
        marginBottom: 16,
    },
    aiRow: { justifyContent: 'flex-start' },
    userRow: { justifyContent: 'flex-end' },
    avatar: {
        width: 34, height: 34, borderRadius: 11,
        alignItems: 'center', justifyContent: 'center',
        marginBottom: 2,
    },
    avatarEmoji: { fontSize: 18 },
    bubble: {
        maxWidth: '80%',
        padding: 14,
        borderRadius: 20,
    },
    aiBubble: {
        backgroundColor: COLORS.bgCard,
        borderTopLeftRadius: 4,
        borderWidth: 1,
    },
    userBubble: {
        borderTopRightRadius: 4,
    },
    errorBubble: {
        backgroundColor: '#2A1515',
        borderColor: COLORS.error + '40',
    },
    userText: {
        color: '#fff',
        fontSize: 15,
        lineHeight: 22,
    },
    cursor: {
        fontSize: 16,
        fontWeight: '700',
    },

    // Input
    inputBar: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 14,
        paddingVertical: 10,
        paddingBottom: Platform.OS === 'ios' ? 30 : 14,
        backgroundColor: COLORS.bgCard,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        gap: 10,
    },
    input: {
        flex: 1,
        backgroundColor: COLORS.bgInput,
        borderRadius: 22,
        paddingHorizontal: 18,
        paddingVertical: 11,
        color: COLORS.textPrimary,
        fontSize: 15,
        maxHeight: 120,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    sendBtn: {
        width: 46, height: 46, borderRadius: 23,
        alignItems: 'center', justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
    sendDisabled: { opacity: 0.25 },
    sendIcon: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
