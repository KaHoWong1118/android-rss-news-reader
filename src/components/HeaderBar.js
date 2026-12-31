import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatLastUpdated } from '../utils/format';

export default function HeaderBar({
  theme,
  lastUpdated,
  articleCount,
  sourceCount,
  refreshing,
  onOpenSources,
  onOpenSettings,
}) {
  const statusText = refreshing
    ? 'Refreshing feeds…'
    : `${formatLastUpdated(lastUpdated)} · ${articleCount} ${
        articleCount === 1 ? 'headline' : 'headlines'
      }`;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <View style={styles.brandColumn}>
        <View style={styles.titleRow}>
          <View style={[styles.accentDot, { backgroundColor: theme.accent }]} />
          <Text
            style={[styles.brand, { color: theme.textPrimary }]}
            accessibilityRole="header"
          >
            Brief
          </Text>
        </View>
        <Text
          style={[styles.subtitle, { color: theme.textMuted }]}
          numberOfLines={1}
        >
          {statusText}
        </Text>
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={onOpenSources}
          style={({ pressed }) => [
            styles.actionButton,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              opacity: pressed ? 0.72 : 1,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Manage RSS sources, ${sourceCount} active`}
        >
          <Text style={[styles.actionLabel, { color: theme.textPrimary }]}>
            Sources ({sourceCount})
          </Text>
        </Pressable>

        <Pressable
          onPress={onOpenSettings}
          style={({ pressed }) => [
            styles.iconButton,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              opacity: pressed ? 0.72 : 1,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Display settings"
        >
          <Text style={[styles.iconLabel, { color: theme.textPrimary }]}>
            Aa
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  brandColumn: {
    flex: 1,
    paddingRight: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accentDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  brand: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
    lineHeight: 30,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  iconButton: {
    minHeight: 40,
    minWidth: 42,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
});
