import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  clearSearchHistory,
  deleteFile,
  fetchSearchHistory,
  saveSearchHistory,
  searchDocuments,
  updateFile,
} from '@/api/client';
import { FileRow } from '@/components/FileRow';
import { OfficialDocCard } from '@/components/OfficialDocCard';
import { GovColors, GovRadius } from '@/constants/govTheme';
import { OFFICIAL_DOCUMENTS } from '@/data/officialDocuments';
import { useResponsive } from '@/hooks/useResponsive';
import { FileItem } from '@/types/file';
import { markDocumentViewed } from '@/utils/recentStore';

const QUICK_SUGGESTIONS = ['Aadhaar', 'PAN', 'Voter ID', 'Passport', 'Driving Licence'];

export default function DocumentSearchScreen() {
  const router = useRouter();
  const { horizontalPadding } = useResponsive();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FileItem[]>([]);
  const [dbSuggestions, setDbSuggestions] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    try {
      const data = await fetchSearchHistory();
      setHistory(data.history);
      setDbSuggestions(data.suggestions);
    } catch {
      // Offline fallback: keep empty history
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Instant database search with short debounce
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await searchDocuments(query);
        if (!active) return;
        setResults(res.items);
        if (res.suggestions.length > 0) {
          setDbSuggestions(res.suggestions);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to search database');
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const matchingOfficialDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return OFFICIAL_DOCUMENTS.filter(
      (doc) =>
        doc.name.toLowerCase().includes(q) ||
        doc.shortName.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q)
    );
  }, [query]);

  const allSuggestions = useMemo(() => {
    const combined = Array.from(new Set([...dbSuggestions, ...QUICK_SUGGESTIONS]));
    const q = query.trim().toLowerCase();
    if (!q) return combined.slice(0, 8);
    return combined.filter((s) => s.toLowerCase().includes(q)).slice(0, 6);
  }, [dbSuggestions, query]);

  const handleCommitSearch = async (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    try {
      const updated = await saveSearchHistory(trimmed);
      setHistory(updated);
    } catch {
      // Ignore history save failure if offline
    }
  };

  const handleRemoveHistory = async (term?: string) => {
    try {
      const updated = await clearSearchHistory(term);
      setHistory(updated);
    } catch {
      // Ignore if offline
    }
  };

  const handleOpenFile = async (item: FileItem) => {
    markDocumentViewed(item.id);
    if (query.trim()) {
      await handleCommitSearch(query);
    }
    if (item.type === 'file') {
      router.push(`/file/${item.id}`);
    } else {
      router.push('/(tabs)/starred');
    }
  };

  const handleToggleStar = async (item: FileItem) => {
    const updated = await updateFile(item.id, { starred: !item.starred });
    setResults((prev) => prev.map((entry) => (entry.id === item.id ? updated : entry)));
  };

  const handleDelete = async (item: FileItem) => {
    await deleteFile(item.id);
    setResults((prev) => prev.filter((entry) => entry.id !== item.id));
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
      keyboardShouldPersistTaps="handled">
      <View style={styles.maxWidthWrap}>
        {/* Instant Search Input */}
        <View style={styles.searchCard}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={19} color={GovColors.navy900} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => handleCommitSearch(query)}
              placeholder="Search document by name (e.g. Roadmap, Welcome, Aadhaar)..."
              placeholderTextColor={GovColors.textMuted}
              autoFocus
              returnKeyType="search"
              style={styles.searchInput}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={19} color={GovColors.textMuted} />
              </Pressable>
            )}
          </View>
        </View>

        {/* Search History */}
        {history.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Searches</Text>
              <Pressable onPress={() => handleRemoveHistory()}>
                <Text style={styles.clearText}>Clear All</Text>
              </Pressable>
            </View>

            <View style={styles.chipsWrap}>
              {history.map((term) => (
                <View key={term} style={styles.historyChip}>
                  <Pressable
                    onPress={() => handleCommitSearch(term)}
                    style={styles.historyTap}>
                    <Ionicons name="time-outline" size={14} color={GovColors.navy800} />
                    <Text style={styles.historyText}>{term}</Text>
                  </Pressable>
                  <Pressable onPress={() => handleRemoveHistory(term)} hitSlop={6}>
                    <Ionicons name="close" size={14} color={GovColors.textMuted} />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Suggestions */}
        {allSuggestions.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { marginBottom: 8 }]}>Suggestions</Text>
            <View style={styles.chipsWrap}>
              {allSuggestions.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => handleCommitSearch(item)}
                  style={styles.suggestionChip}>
                  <Ionicons name="sparkles-outline" size={14} color={GovColors.navy900} />
                  <Text style={styles.suggestionText}>{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Matching Official Document Guides */}
        {matchingOfficialDocs.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>
              Official Document Guides ({matchingOfficialDocs.length})
            </Text>
            <View style={styles.cardsGap}>
              {matchingOfficialDocs.map((doc) => (
                <OfficialDocCard
                  key={doc.slug}
                  doc={doc}
                  onPress={async (selected) => {
                    if (query.trim()) await handleCommitSearch(query);
                    router.push(`/document/${selected.slug}`);
                  }}
                />
              ))}
            </View>
          </View>
        )}

        {/* Instant Database Results */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {query.trim() ? `Matching Documents (${results.length})` : `All Vault Documents (${results.length})`}
            </Text>
            {loading && <ActivityIndicator size="small" color={GovColors.navy900} />}
          </View>

          {error ? (
            <View style={styles.emptyCard}>
              <Ionicons name="cloud-offline-outline" size={32} color={GovColors.danger} />
              <Text style={styles.emptyTitle}>Database Search Unavailable</Text>
              <Text style={styles.emptySub}>{error}</Text>
            </View>
          ) : results.length === 0 && !loading ? (
            <View style={styles.emptyCard}>
              <Ionicons name="document-text-outline" size={34} color={GovColors.textMuted} />
              <Text style={styles.emptyTitle}>No matching documents found</Text>
              <Text style={styles.emptySub}>
                Try another document name or upload a new file to your Citizen Vault.
              </Text>
            </View>
          ) : (
            results.map((item) => (
              <FileRow
                key={item.id}
                item={item}
                onPress={handleOpenFile}
                onToggleStar={handleToggleStar}
                onDelete={handleDelete}
              />
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: GovColors.surface,
  },
  content: {
    paddingTop: 16,
    paddingBottom: 32,
  },
  maxWidthWrap: {
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
    gap: 18,
  },
  searchCard: {
    backgroundColor: GovColors.navy900,
    borderRadius: GovRadius.lg,
    padding: 14,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.md,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: GovColors.textPrimary,
  },
  section: {
    gap: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  clearText: {
    fontSize: 12,
    fontWeight: '700',
    color: GovColors.danger,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  historyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: GovColors.white,
    borderWidth: 1,
    borderColor: GovColors.border,
    borderRadius: GovRadius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  historyTap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  historyText: {
    fontSize: 13,
    fontWeight: '600',
    color: GovColors.textPrimary,
  },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: GovColors.navy100,
    borderRadius: GovRadius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: '700',
    color: GovColors.navy900,
  },
  cardsGap: {
    gap: 10,
  },
  emptyCard: {
    backgroundColor: GovColors.white,
    borderRadius: GovRadius.lg,
    borderWidth: 1,
    borderColor: GovColors.border,
    padding: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: GovColors.textPrimary,
  },
  emptySub: {
    fontSize: 13,
    color: GovColors.textSecondary,
    textAlign: 'center',
  },
});
