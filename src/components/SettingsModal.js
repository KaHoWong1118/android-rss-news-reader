import React from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TEXT_SIZE_OPTIONS, getTypeScale } from '../theme/theme';

export default function SettingsModal({
  visible,
  theme,
  settings,
  onClose,
  onUpdateSettings,
  onResetAll,
}) {
  const insets = useSafeAreaInsets();
  const previewScale = getTypeScale(settings.textSize);

  const confirmReset = () => {
    Alert.alert(
      'Reset to defaults?',
      'This restores the starter RSS sources and default display settings on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: onResetAll },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.background,
              borderColor: theme.border,
            },
          ]}
        >
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <Text
              style={[styles.title, { color: theme.textPrimary }]}
              accessibilityRole="header"
            >
              Display & Reading
            </Text>
            <Pressable
              onPress={onClose}
              style={styles.doneButton}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close settings"
            >
              <Text style={[styles.doneLabel, { color: theme.accent }]}>Done</Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: Math.max(24, insets.bottom + 16) },
            ]}
          >
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.toggleRow}>
                <View style={styles.toggleText}>
                  <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
                    Dark mode
                  </Text>
                  <Text style={[styles.rowSubtitle, { color: theme.textMuted }]}>
                    Low-glare charcoal theme for night reading
                  </Text>
                </View>
                <Switch
                  value={settings.darkMode}
                  onValueChange={(value) => onUpdateSettings({ darkMode: value })}
                  trackColor={{ false: theme.switchTrackOff, true: theme.accent }}
                  thumbColor="#FFFFFF"
                  accessibilityLabel="Toggle dark mode"
                />
              </View>

              <View
                style={[styles.divider, { backgroundColor: theme.border }]}
              />

              <View style={styles.toggleRow}>
                <View style={styles.toggleText}>
                  <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
                    Compact layout
                  </Text>
                  <Text style={[styles.rowSubtitle, { color: theme.textMuted }]}>
                    Hide excerpts to scan more headlines at once
                  </Text>
                </View>
                <Switch
                  value={settings.compactLayout}
                  onValueChange={(value) =>
                    onUpdateSettings({ compactLayout: value })
                  }
                  trackColor={{ false: theme.switchTrackOff, true: theme.accent }}
                  thumbColor="#FFFFFF"
                  accessibilityLabel="Toggle compact layout"
                />
              </View>
            </View>

            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
                Text size
              </Text>
              <View style={styles.segmentedRow}>
                {TEXT_SIZE_OPTIONS.map((option) => {
                  const selected = settings.textSize === option.key;
                  return (
                    <Pressable
                      key={option.key}
                      onPress={() => onUpdateSettings({ textSize: option.key })}
                      style={({ pressed }) => [
                        styles.segmentButton,
                        {
                          backgroundColor: selected
                            ? theme.accent
                            : theme.surfaceSubtle,
                          borderColor: selected ? theme.accent : theme.border,
                          opacity: pressed ? 0.8 : 1,
                        },
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      accessibilityLabel={`${option.label} text size`}
                    >
                      <Text
                        style={[
                          styles.segmentText,
                          {
                            color: selected
                              ? theme.accentText
                              : theme.textPrimary,
                          },
                        ]}
                      >
                        {option.shortLabel}
                      </Text>
                      <Text
                        style={[
                          styles.segmentSub,
                          {
                            color: selected
                              ? theme.accentText
                              : theme.textMuted,
                          },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View
                style={[
                  styles.previewBox,
                  {
                    backgroundColor: theme.surfaceSubtle,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: theme.accent,
                    fontSize: previewScale.metaSize,
                    fontWeight: '700',
                    marginBottom: 4,
                  }}
                >
                  PREVIEW · 5m ago
                </Text>
                <Text
                  style={{
                    color: theme.textPrimary,
                    fontSize: previewScale.headlineSize,
                    lineHeight: previewScale.headlineLineHeight,
                    fontWeight: '700',
                  }}
                >
                  Clean headlines, always opened directly on the publisher’s site.
                </Text>
                {!settings.compactLayout ? (
                  <Text
                    style={{
                      color: theme.textSecondary,
                      fontSize: previewScale.excerptSize,
                      lineHeight: previewScale.excerptLineHeight,
                      marginTop: 4,
                    }}
                  >
                    Short preview excerpt shown only in comfortable layout mode.
                  </Text>
                ) : null}
              </View>
            </View>

            <View
              style={[
                styles.infoBox,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.infoTitle, { color: theme.textPrimary }]}>
                Privacy & Publisher Respect
              </Text>
              <Text style={[styles.infoBody, { color: theme.textSecondary }]}>
                Brief is free and runs entirely on your device. There is no server,
                no account, and no tracking. Feeds are read strictly as RSS/Atom
                headlines and brief excerpts — full articles always open directly
                on the publisher’s website.
              </Text>
            </View>

            <Pressable
              onPress={confirmReset}
              style={({ pressed }) => [
                styles.resetButton,
                {
                  backgroundColor: theme.dangerSoft,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Reset all sources and settings to defaults"
            >
              <Text style={[styles.resetText, { color: theme.danger }]}>
                Reset All to Defaults
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
  },
  doneButton: {
    minHeight: 40,
    paddingHorizontal: 10,
    justifyContent: 'center',
  },
  doneLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
    gap: 14,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleText: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  rowSubtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 16,
    fontWeight: '800',
  },
  segmentSub: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  previewBox: {
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 12,
  },
  infoBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  infoBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  resetButton: {
    minHeight: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
});
