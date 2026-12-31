import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function StatusBanner({ theme, errors, onRetry, onDismiss }) {
  if (!errors || errors.length === 0) return null;

  const summary =
    errors.length === 1
      ? `Couldn’t refresh ${errors[0].sourceName}: ${errors[0].message}`
      : `Couldn’t refresh ${errors.length} feeds (${errors
          .slice(0, 2)
          .map((e) => e.sourceName)
          .join(', ')}${errors.length > 2 ? '…' : ''}).`;

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: theme.warningBg,
          borderBottomColor: theme.warningBorder,
        },
      ]}
      accessibilityRole="alert"
    >
      <Text style={[styles.message, { color: theme.warningText }]} numberOfLines={2}>
        {summary}
      </Text>
      <View style={styles.actions}>
        <Pressable
          onPress={onRetry}
          hitSlop={8}
          style={styles.button}
          accessibilityRole="button"
          accessibilityLabel="Retry refreshing feeds"
        >
          <Text style={[styles.buttonText, { color: theme.warningText }]}>Retry</Text>
        </Pressable>
        <Pressable
          onPress={onDismiss}
          hitSlop={8}
          style={styles.button}
          accessibilityRole="button"
          accessibilityLabel="Dismiss warning"
        >
          <Text style={[styles.dismissText, { color: theme.warningText }]}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  message: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 17,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  button: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  buttonText: {
    fontSize: 12.5,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  dismissText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
