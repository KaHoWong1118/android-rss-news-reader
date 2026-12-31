import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function SourceFilterBar({
  theme,
  sources,
  selectedSourceId,
  onSelectSource,
}) {
  const enabledSources = sources.filter((s) => s.enabled !== false);
  if (enabledSources.length <= 1) return null;

  const chips = [{ id: 'all', name: 'All' }, ...enabledSources];

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.background,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {chips.map((chip) => {
          const isSelected = selectedSourceId === chip.id;
          return (
            <Pressable
              key={chip.id}
              onPress={() => onSelectSource(chip.id)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: isSelected ? theme.accent : theme.surface,
                  borderColor: isSelected ? theme.accent : theme.border,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Filter by ${chip.name}`}
            >
              <Text
                style={[
                  styles.chipLabel,
                  { color: isSelected ? theme.accentText : theme.textSecondary },
                ]}
                numberOfLines={1}
              >
                {chip.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
});
