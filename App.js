import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import ArticleRow from './src/components/ArticleRow';
import EmptyState from './src/components/EmptyState';
import ErrorBoundary from './src/components/ErrorBoundary';
import HeaderBar from './src/components/HeaderBar';
import SettingsModal from './src/components/SettingsModal';
import SourceFilterBar from './src/components/SourceFilterBar';
import SourcesModal from './src/components/SourcesModal';
import StatusBanner from './src/components/StatusBanner';
import { DEFAULT_SETTINGS, DEFAULT_SOURCES } from './src/constants/defaults';
import { fetchAllFeeds } from './src/rss/feedService';
import {
  loadAppState,
  resetAllStoredData,
  saveSettings,
  saveSources,
} from './src/storage/storage';
import { getTheme, getTypeScale } from './src/theme/theme';
import { createSourceId, isSafeHttpUrl } from './src/utils/format';

function NewsReaderApp() {
  const [hydrated, setHydrated] = useState(false);
  const [sources, setSources] = useState(DEFAULT_SOURCES);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [articles, setArticles] = useState([]);
  const [errors, setErrors] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSourceId, setSelectedSourceId] = useState('all');
  const [sourcesModalOpen, setSourcesModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [nowTick, setNowTick] = useState(Date.now());

  const refreshIdRef = useRef(0);
  const mountedRef = useRef(true);
  const sourcesRef = useRef(DEFAULT_SOURCES);
  const settingsRef = useRef(DEFAULT_SETTINGS);

  useEffect(() => {
    sourcesRef.current = sources;
  }, [sources]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    mountedRef.current = true;
    const interval = setInterval(() => {
      if (mountedRef.current) setNowTick(Date.now());
    }, 60000);
    return () => {
      mountedRef.current = false;
      clearInterval(interval);
    };
  }, []);

  const theme = useMemo(() => getTheme(settings.darkMode), [settings.darkMode]);
  const typeScale = useMemo(() => getTypeScale(settings.textSize), [settings.textSize]);

  const refreshFeeds = useCallback(async (sourceList, { isPull = false } = {}) => {
    const requestId = ++refreshIdRef.current;
    if (isPull) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await fetchAllFeeds(sourceList);

      if (!mountedRef.current || requestId !== refreshIdRef.current) {
        return;
      }

      setArticles(result.articles);
      setErrors(result.errors);
      setLastUpdated(result.fetchedAt);
      setNowTick(Date.now());
    } finally {
      if (mountedRef.current && requestId === refreshIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const state = await loadAppState();
      if (!active || !mountedRef.current) return;
      sourcesRef.current = state.sources;
      settingsRef.current = state.settings;
      setSources(state.sources);
      setSettings(state.settings);
      setHydrated(true);
      await refreshFeeds(state.sources);
    })();
    return () => {
      active = false;
    };
  }, [refreshFeeds]);

  // Keep selectedSourceId valid when sources are removed or disabled
  useEffect(() => {
    if (selectedSourceId === 'all') return;
    const stillActive = sources.some(
      (s) => s.id === selectedSourceId && s.enabled !== false
    );
    if (!stillActive) {
      setSelectedSourceId('all');
    }
  }, [sources, selectedSourceId]);

  const activeSourceCount = useMemo(
    () => sources.filter((s) => s.enabled !== false).length,
    [sources]
  );

  const visibleArticles = useMemo(() => {
    if (selectedSourceId === 'all') return articles;
    return articles.filter((a) => a.sourceId === selectedSourceId);
  }, [articles, selectedSourceId]);

  const handleOpenArticle = useCallback(
    async (article) => {
      if (!article || !isSafeHttpUrl(article.link)) {
        Alert.alert(
          'Invalid link',
          'This headline does not contain a valid web address.'
        );
        return;
      }
      try {
        await WebBrowser.openBrowserAsync(article.link, {
          toolbarColor: theme.browserToolbar,
          controlsColor: theme.browserControls,
          secondaryToolbarColor: theme.surface,
          showTitle: true,
          enableBarCollapsing: true,
        });
      } catch {
        Alert.alert(
          'Couldn’t open article',
          'Please check your connection or browser app and try again.'
        );
      }
    },
    [theme.browserControls, theme.browserToolbar, theme.surface]
  );

  const handleUpdateSettings = useCallback(
    (patch) => {
      if (!hydrated) return;
      const next = { ...settingsRef.current, ...patch };
      settingsRef.current = next;
      setSettings(next);
      saveSettings(next);
    },
    [hydrated]
  );

  const handleAddSource = useCallback(
    ({ name, url }) => {
      if (!hydrated) return;
      const next = [
        ...sourcesRef.current,
        { id: createSourceId(url), name, url, enabled: true },
      ];
      sourcesRef.current = next;
      setSources(next);
      saveSources(next);
      refreshFeeds(next);
    },
    [hydrated, refreshFeeds]
  );

  const handleToggleSource = useCallback(
    (sourceId) => {
      if (!hydrated) return;
      const next = sourcesRef.current.map((s) =>
        s.id === sourceId ? { ...s, enabled: s.enabled === false } : s
      );
      sourcesRef.current = next;
      setSources(next);
      saveSources(next);
      refreshFeeds(next);
    },
    [hydrated, refreshFeeds]
  );

  const handleRemoveSource = useCallback(
    (sourceId) => {
      if (!hydrated) return;
      const next = sourcesRef.current.filter((s) => s.id !== sourceId);
      sourcesRef.current = next;
      setSources(next);
      saveSources(next);
      refreshFeeds(next);
    },
    [hydrated, refreshFeeds]
  );

  const handleRestoreDefaults = useCallback(() => {
    if (!hydrated) return;
    const defaults = DEFAULT_SOURCES.map((s) => ({ ...s }));
    sourcesRef.current = defaults;
    setSources(defaults);
    setSelectedSourceId('all');
    saveSources(defaults);
    refreshFeeds(defaults);
  }, [hydrated, refreshFeeds]);

  const handleResetAll = useCallback(async () => {
    if (!hydrated) return;
    const ok = await resetAllStoredData();
    if (!ok) {
      Alert.alert(
        'Reset failed',
        'Could not clear saved device settings. Please try again.'
      );
      return;
    }
    const defaultSources = DEFAULT_SOURCES.map((s) => ({ ...s }));
    const defaultSettings = { ...DEFAULT_SETTINGS };
    sourcesRef.current = defaultSources;
    settingsRef.current = defaultSettings;
    setSources(defaultSources);
    setSettings(defaultSettings);
    setSelectedSourceId('all');
    setSettingsModalOpen(false);
    refreshFeeds(defaultSources);
  }, [hydrated, refreshFeeds]);

  const handlePullRefresh = useCallback(() => {
    refreshFeeds(sources, { isPull: true });
  }, [refreshFeeds, sources]);

  const handleRetry = useCallback(() => {
    refreshFeeds(sources, { isPull: articles.length > 0 });
  }, [articles.length, refreshFeeds, sources]);

  const handleDismissErrors = useCallback(() => {
    setErrors([]);
  }, []);

  const renderItem = useCallback(
    ({ item }) => (
      <ArticleRow
        article={item}
        theme={theme}
        typeScale={typeScale}
        compact={settings.compactLayout}
        now={nowTick}
        onOpenArticle={handleOpenArticle}
      />
    ),
    [theme, typeScale, settings.compactLayout, nowTick, handleOpenArticle]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  const emptyComponent = useMemo(() => {
    if (!hydrated || loading) {
      return <EmptyState theme={theme} loading />;
    }
    if (activeSourceCount === 0) {
      return (
        <EmptyState
          theme={theme}
          title="No active RSS sources"
          message="Add or enable at least one RSS or Atom feed to see headlines here."
          actionLabel="Manage Sources"
          onAction={() => setSourcesModalOpen(true)}
        />
      );
    }
    if (selectedSourceId !== 'all') {
      return (
        <EmptyState
          theme={theme}
          title="No headlines from this source"
          message="Try pulling down to refresh or switch back to All sources."
          actionLabel="Show All Sources"
          onAction={() => setSelectedSourceId('all')}
        />
      );
    }
    return (
      <EmptyState
        theme={theme}
        title="No headlines yet"
        message="Check your internet connection or pull down to refresh your feeds."
        actionLabel="Refresh Now"
        onAction={handleRetry}
      />
    );
  }, [hydrated, loading, theme, activeSourceCount, selectedSourceId, handleRetry]);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}
    >
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />

      <HeaderBar
        theme={theme}
        lastUpdated={lastUpdated}
        articleCount={visibleArticles.length}
        sourceCount={activeSourceCount}
        refreshing={refreshing || loading}
        onOpenSources={() => setSourcesModalOpen(true)}
        onOpenSettings={() => setSettingsModalOpen(true)}
      />

      <SourceFilterBar
        theme={theme}
        sources={sources}
        selectedSourceId={selectedSourceId}
        onSelectSource={setSelectedSourceId}
      />

      <StatusBanner
        theme={theme}
        errors={errors}
        onRetry={handleRetry}
        onDismiss={handleDismissErrors}
      />

      <View style={[styles.listContainer, { backgroundColor: theme.background }]}>
        <FlatList
          data={visibleArticles}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={
            visibleArticles.length === 0 ? styles.emptyListContent : styles.listContent
          }
          ListEmptyComponent={emptyComponent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handlePullRefresh}
              tintColor={theme.accent}
              colors={[theme.accent]}
              progressBackgroundColor={theme.surface}
            />
          }
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          windowSize={9}
        />
      </View>

      <SourcesModal
        visible={sourcesModalOpen}
        theme={theme}
        sources={sources}
        onClose={() => setSourcesModalOpen(false)}
        onAddSource={handleAddSource}
        onToggleSource={handleToggleSource}
        onRemoveSource={handleRemoveSource}
        onRestoreDefaults={handleRestoreDefaults}
      />

      <SettingsModal
        visible={settingsModalOpen}
        theme={theme}
        settings={settings}
        onClose={() => setSettingsModalOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onResetAll={handleResetAll}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <NewsReaderApp />
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyListContent: {
    flexGrow: 1,
  },
});
