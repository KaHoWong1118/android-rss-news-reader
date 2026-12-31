import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LIMITS, SUGGESTED_SOURCES } from '../constants/defaults';
import {
  getCanonicalUrlKey,
  getDomainLabel,
  normalizeFeedUrl,
} from '../utils/format';

export default function SourcesModal({
  visible,
  theme,
  sources,
  onClose,
  onAddSource,
  onToggleSource,
  onRemoveSource,
  onRestoreDefaults,
}) {
  const insets = useSafeAreaInsets();
  const [urlInput, setUrlInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState('');

  const handleClose = () => {
    setError('');
    onClose();
  };

  const handleAdd = () => {
    setError('');
    if (sources.length >= LIMITS.MAX_SOURCES) {
      setError(`You can track up to ${LIMITS.MAX_SOURCES} RSS sources.`);
      return;
    }

    const result = normalizeFeedUrl(urlInput);
    if (!result.valid) {
      setError(result.error);
      return;
    }

    const newKey = getCanonicalUrlKey(result.url);
    const exists = sources.some((s) => getCanonicalUrlKey(s.url) === newKey);
    if (exists) {
      setError('This RSS feed is already in your list.');
      return;
    }

    const displayName = nameInput.trim() || getDomainLabel(result.url);
    onAddSource({ name: displayName.slice(0, 60), url: result.url });
    setUrlInput('');
    setNameInput('');
  };

  const handleQuickAdd = (suggestion) => {
    const newKey = getCanonicalUrlKey(suggestion.url);
    if (sources.some((s) => getCanonicalUrlKey(s.url) === newKey)) return;
    if (sources.length >= LIMITS.MAX_SOURCES) {
      setError(`You can track up to ${LIMITS.MAX_SOURCES} RSS sources.`);
      return;
    }
    setError('');
    onAddSource({ name: suggestion.name, url: suggestion.url });
  };

  const existingKeys = new Set(sources.map((s) => getCanonicalUrlKey(s.url)));
  const availableSuggestions = SUGGESTED_SOURCES.filter(
    (s) => !existingKeys.has(getCanonicalUrlKey(s.url))
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdrop, { backgroundColor: theme.overlay }]}
      >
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
              RSS Sources
            </Text>
            <Pressable
              onPress={handleClose}
              style={styles.doneButton}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close sources manager"
            >
              <Text style={[styles.doneLabel, { color: theme.accent }]}>Done</Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: Math.max(24, insets.bottom + 16) },
            ]}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
                Add a Feed
              </Text>
              <TextInput
                value={urlInput}
                onChangeText={(text) => {
                  setUrlInput(text);
                  if (error) setError('');
                }}
                placeholder="https://example.com/rss.xml"
                placeholderTextColor={theme.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                returnKeyType="next"
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surfaceSubtle,
                    borderColor: error ? theme.danger : theme.border,
                  },
                ]}
                accessibilityLabel="RSS feed URL"
              />
              <TextInput
                value={nameInput}
                onChangeText={setNameInput}
                placeholder="Display name (optional)"
                placeholderTextColor={theme.textMuted}
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={handleAdd}
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surfaceSubtle,
                    borderColor: theme.border,
                  },
                ]}
                accessibilityLabel="Display name for RSS feed"
              />

              {error ? (
                <Text style={[styles.errorText, { color: theme.danger }]}>
                  {error}
                </Text>
              ) : null}

              <Pressable
                onPress={handleAdd}
                style={({ pressed }) => [
                  styles.addButton,
                  {
                    backgroundColor: theme.accent,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Add RSS source"
              >
                <Text style={[styles.addButtonText, { color: theme.accentText }]}>
                  Add Source
                </Text>
              </Pressable>
            </View>

            {availableSuggestions.length > 0 ? (
              <View style={styles.sectionBlock}>
                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
                  QUICK ADD
                </Text>
                <View style={styles.suggestionsWrap}>
                  {availableSuggestions.map((suggestion) => (
                    <Pressable
                      key={suggestion.url}
                      onPress={() => handleQuickAdd(suggestion)}
                      style={({ pressed }) => [
                        styles.suggestionChip,
                        {
                          backgroundColor: theme.surface,
                          borderColor: theme.border,
                          opacity: pressed ? 0.72 : 1,
                        },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Add ${suggestion.name}`}
                    >
                      <Text
                        style={[
                          styles.suggestionText,
                          { color: theme.textPrimary },
                        ]}
                      >
                        + {suggestion.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            <View style={styles.sectionBlock}>
              <View style={styles.listHeader}>
                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
                  YOUR SOURCES ({sources.length})
                </Text>
                <Pressable
                  onPress={onRestoreDefaults}
                  accessibilityRole="button"
                  accessibilityLabel="Restore default RSS feeds"
                >
                  <Text style={[styles.restoreLink, { color: theme.accent }]}>
                    Restore defaults
                  </Text>
                </Pressable>
              </View>

              {sources.length === 0 ? (
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No sources added yet. Add a feed URL above or tap a quick-add suggestion.
                </Text>
              ) : (
                <View
                  style={[
                    styles.sourcesList,
                    { backgroundColor: theme.surface, borderColor: theme.border },
                  ]}
                >
                  {sources.map((source, index) => (
                    <View
                      key={source.id}
                      style={[
                        styles.sourceItem,
                        index < sources.length - 1 && {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: theme.border,
                        },
                      ]}
                    >
                      <View style={styles.sourceMeta}>
                        <Text
                          style={[
                            styles.sourceName,
                            {
                              color:
                                source.enabled === false
                                  ? theme.textMuted
                                  : theme.textPrimary,
                            },
                          ]}
                          numberOfLines={1}
                        >
                          {source.name}
                        </Text>
                        <Text
                          style={[styles.sourceUrl, { color: theme.textMuted }]}
                          numberOfLines={1}
                        >
                          {source.url}
                        </Text>
                      </View>
                      <Switch
                        value={source.enabled !== false}
                        onValueChange={() => onToggleSource(source.id)}
                        trackColor={{
                          false: theme.switchTrackOff,
                          true: theme.accent,
                        }}
                        thumbColor="#FFFFFF"
                        accessibilityLabel={`Enable ${source.name}`}
                      />
                      <Pressable
                        onPress={() => onRemoveSource(source.id)}
                        style={({ pressed }) => [
                          styles.removeButton,
                          {
                            backgroundColor: theme.dangerSoft,
                            opacity: pressed ? 0.72 : 1,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${source.name}`}
                      >
                        <Text
                          style={[styles.removeText, { color: theme.danger }]}
                        >
                          Remove
                        </Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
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
    gap: 18,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  input: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  addButton: {
    minHeight: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  sectionBlock: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  suggestionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  restoreLink: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
  },
  sourcesList: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  sourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 8,
  },
  sourceMeta: {
    flex: 1,
  },
  sourceName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  sourceUrl: {
    fontSize: 12,
    marginTop: 2,
  },
  removeButton: {
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
