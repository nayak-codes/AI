import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/colors';

/**
 * Simple markdown renderer for AI chat responses
 * Handles: **bold**, `inline code`, ```code blocks```, - bullet lists, numbered lists
 */
export default function MarkdownText({ text, color }) {
    if (!text) return null;

    const baseColor = color || COLORS.textPrimary;

    // Split into blocks by double newlines
    const blocks = text.split(/\n\n+/);

    return (
        <View style={styles.container}>
            {blocks.map((block, blockIdx) => {
                const trimmed = block.trim();
                if (!trimmed) return null;

                // Code block: ```...```
                if (trimmed.startsWith('```')) {
                    const codeContent = trimmed.replace(/^```\w*\n?/, '').replace(/```$/, '').trim();
                    return (
                        <View key={blockIdx} style={styles.codeBlock}>
                            <Text style={styles.codeText}>{codeContent}</Text>
                        </View>
                    );
                }

                // Bullet list block
                const lines = trimmed.split('\n');
                const isList = lines.every(l => l.match(/^(\s*[-*•]|\d+\.)\s/));

                if (isList) {
                    return (
                        <View key={blockIdx} style={styles.listBlock}>
                            {lines.map((line, lineIdx) => {
                                const bulletMatch = line.match(/^(\s*)([-*•]|\d+\.)\s+(.*)/);
                                if (!bulletMatch) return null;
                                const isNumbered = bulletMatch[2].match(/\d+\./);
                                const content = bulletMatch[3];
                                const indent = bulletMatch[1].length > 0;
                                return (
                                    <View key={lineIdx} style={[styles.listItem, indent && styles.listItemIndent]}>
                                        <Text style={[styles.bullet, { color: baseColor }]}>
                                            {isNumbered ? bulletMatch[2] : '•'}
                                        </Text>
                                        <View style={styles.listItemText}>
                                            <InlineText text={content} color={baseColor} />
                                        </View>
                                    </View>
                                );
                            })}
                        </View>
                    );
                }

                // Heading: ### or ## or #
                if (trimmed.match(/^#{1,3} /)) {
                    const level = trimmed.match(/^(#{1,3}) /)[1].length;
                    const content = trimmed.replace(/^#{1,3} /, '');
                    return (
                        <Text key={blockIdx} style={[styles.heading, styles[`h${level}`], { color: baseColor }]}>
                            {content}
                        </Text>
                    );
                }

                // Mixed paragraph with possible inline formatting (may have \n line breaks)
                return (
                    <View key={blockIdx} style={styles.paragraph}>
                        {lines.map((line, lineIdx) => {
                            const isBulletLine = line.match(/^(\s*)([-*•]|\d+\.)\s/);
                            if (isBulletLine) {
                                const bulletMatch = line.match(/^(\s*)([-*•]|\d+\.)\s+(.*)/);
                                return (
                                    <View key={lineIdx} style={styles.listItem}>
                                        <Text style={[styles.bullet, { color: baseColor }]}>•</Text>
                                        <View style={styles.listItemText}>
                                            <InlineText text={bulletMatch[3]} color={baseColor} />
                                        </View>
                                    </View>
                                );
                            }
                            const isHeading = line.match(/^#{1,3} /);
                            if (isHeading) {
                                const level = line.match(/^(#{1,3}) /)[1].length;
                                const content = line.replace(/^#{1,3} /, '');
                                return (
                                    <Text key={lineIdx} style={[styles.heading, styles[`h${level}`], { color: baseColor }]}>
                                        {content}
                                    </Text>
                                );
                            }
                            return (
                                <View key={lineIdx} style={lineIdx > 0 && styles.lineGap}>
                                    <InlineText text={line} color={baseColor} />
                                </View>
                            );
                        })}
                    </View>
                );
            })}
        </View>
    );
}

/**
 * Renders inline formatting: **bold**, `code`, *italic*
 */
function InlineText({ text, color }) {
    if (!text) return null;

    // Parse inline tokens
    const parts = [];
    let remaining = text;
    let key = 0;

    // Pattern: **bold**, `code`, *italic*
    const pattern = /(\*\*(.+?)\*\*|`(.+?)`|\*(.+?)\*)/g;
    let lastIndex = 0;
    let match;

    const regex = new RegExp(pattern);
    while ((match = regex.exec(text)) !== null) {
        // Text before match
        if (match.index > lastIndex) {
            parts.push(
                <Text key={key++} style={{ color, fontSize: 15, lineHeight: 22 }}>
                    {text.slice(lastIndex, match.index)}
                </Text>
            );
        }

        if (match[0].startsWith('**')) {
            // Bold
            parts.push(
                <Text key={key++} style={{ color, fontSize: 15, lineHeight: 22, fontWeight: '700' }}>
                    {match[2]}
                </Text>
            );
        } else if (match[0].startsWith('`')) {
            // Inline code
            parts.push(
                <Text key={key++} style={styles.inlineCode}>
                    {match[3]}
                </Text>
            );
        } else if (match[0].startsWith('*')) {
            // Italic
            parts.push(
                <Text key={key++} style={{ color, fontSize: 15, lineHeight: 22, fontStyle: 'italic' }}>
                    {match[4]}
                </Text>
            );
        }

        lastIndex = regex.lastIndex;
    }

    // Remaining text
    if (lastIndex < text.length) {
        parts.push(
            <Text key={key++} style={{ color, fontSize: 15, lineHeight: 22 }}>
                {text.slice(lastIndex)}
            </Text>
        );
    }

    if (parts.length === 0) {
        return <Text style={{ color, fontSize: 15, lineHeight: 22 }}>{text}</Text>;
    }

    return <Text style={{ flexWrap: 'wrap' }}>{parts}</Text>;
}

const styles = StyleSheet.create({
    container: { gap: 8 },
    paragraph: { gap: 2 },
    lineGap: { marginTop: 2 },
    heading: { fontWeight: '800', marginBottom: 2 },
    h1: { fontSize: 20 },
    h2: { fontSize: 17 },
    h3: { fontSize: 15 },
    codeBlock: {
        backgroundColor: '#0D1117',
        borderRadius: 10,
        padding: 14,
        marginVertical: 4,
        borderWidth: 1,
        borderColor: '#30363D',
    },
    codeText: {
        fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
        fontSize: 13,
        color: '#E6EDF3',
        lineHeight: 20,
    },
    inlineCode: {
        fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
        fontSize: 13,
        color: '#FF8C69',
        backgroundColor: '#1E1E3A',
        paddingHorizontal: 5,
        paddingVertical: 1,
        borderRadius: 4,
    },
    listBlock: { gap: 4, marginVertical: 2 },
    listItem: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'flex-start',
    },
    listItemIndent: {
        marginLeft: 16,
    },
    listItemText: { flex: 1 },
    bullet: {
        fontSize: 15,
        lineHeight: 22,
        fontWeight: '700',
        minWidth: 16,
    },
});

// Need Platform import
import { Platform } from 'react-native';
