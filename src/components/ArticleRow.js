import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatRelativeTime } from '../utils/format';

function ArticleRow({ article, theme, typeScale, compact, now, onOpenArticle }) {
  const timeLabel = formatRelativeTime(article.publishedAt, now);

  return (
    <Pressable
      onPress={() => onOpenArticle(article)}
      android_ripple={{ color: theme.surfaceSubtle }}
      style={({ pressed }) => [
        styles.row,
        compact ? styles.rowCompact : styles.rowComfortable,
        {
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
      accessibilityRole="link"
      accessibilityLabel={`${article.title}, from ${article.sourceName}, ${timeLabel}. Opens on publisher site.`}
    >
      <View style={styles.metaRow}>
        <Text
          style={[
            styles.sourceName,
            {
              color: theme.accent,
              fontSize: typeScale.metaSize,
              lineHeight: typeScale.metaLineHeight,
            },
          ]}
          numberOfLines={1}
        >
          {article.sourceName}
        </Text>
        <Text
          style={[
            styles.dot,
            {
              color: theme.textMuted,
              fontSize: typeScale.metaSize,
            },
          ]}
        >
          ·
        </Text>
        <Text
          style={[
            styles.time,
            {
              color: theme.textMuted,
              fontSize: typeScale.metaSize,
              lineHeight: typeScale.metaLineHeight,
            },
          ]}
          numberOfLines={1}
        >
          {timeLabel}
        </Text>
      </View>

      <Text
        style={[
          styles.headline,
          compact ? styles.headlineCompact : styles.headlineComfortable,
          {
            color: theme.textPrimary,
            fontSize: typeScale.headlineSize,
            lineHeight: typeScale.headlineLineHeight,
          },
        ]}
        numberOfLines={compact ? 2 : 3}
      >
        {article.title}
      </Text>

      {!compact && article.excerpt ? (
        <Text
          style={[
            styles.excerpt,
            {
              color: theme.textSecondary,
              fontSize: typeScale.excerptSize,
              lineHeight: typeScale.excerptLineHeight,
            },
          ]}
          numberOfLines={2}
        >
          {article.excerpt}
        </Text>
      ) : null}
    </Pressable>
  );
}

export default memo(ArticleRow);

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowComfortable: {
    paddingVertical: 15,
  },
  rowCompact: {
    paddingVertical: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  sourceName: {
    fontWeight: '700',
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  dot: {
    fontWeight: '700',
  },
  time: {
    fontWeight: '500',
    flexShrink: 0,
  },
  headline: {
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  headlineComfortable: {
    marginBottom: 5,
  },
  headlineCompact: {
    marginBottom: 0,
  },
  excerpt: {
    fontWeight: '400',
  },
});
