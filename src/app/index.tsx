import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import RestaurantCard from '../components/RestaurantCard';
import { useRestaurants } from '../hooks/useRestaurants';

const CATEGORIES = [
  'Restaurant',
  'Italian',
  'Japanese',
  'Korean',
  'Thai',
  'Mexican',
  'Burgers',
  'Ramen',
  'Cafe',
];

const BUDGET_FILTERS = [
  { label: 'All', value: 'all' },
  { label: '€', value: '€' },
  { label: '€€', value: '€€' },
  { label: '€€€', value: '€€€' },
];

function getPriceLevel(priceLevel?: string): string {
  if (!priceLevel) {
    return '€€';
  }

  switch (priceLevel) {
    case 'PRICE_LEVEL_FREE':
      return '€';

    case 'PRICE_LEVEL_INEXPENSIVE':
      return '€';

    case 'PRICE_LEVEL_MODERATE':
      return '€€';

    case 'PRICE_LEVEL_EXPENSIVE':
      return '€€€';

    case 'PRICE_LEVEL_VERY_EXPENSIVE':
      return '€€€€';

    default:
      return '€€';
  }
}

export default function HomeScreen() {
  const {
    restaurants,
    loading,
    error,
    location,
    fetchRestaurants,
  } = useRestaurants();

  const [selectedCategory, setSelectedCategory] =
    useState('Restaurant');

  const [selectedBudget, setSelectedBudget] =
    useState('all');

  // -----------------------------------------
  // 처음 화면이 열리면 식당 검색
  // -----------------------------------------
  useEffect(() => {
    fetchRestaurants('Restaurant');
  }, []);

  // -----------------------------------------
  // 카테고리 변경
  // -----------------------------------------
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    fetchRestaurants(category);
  };

  // -----------------------------------------
  // 실제 Google 데이터 정렬
  // 평점 높은 순
  // -----------------------------------------
  const sortedRestaurants = useMemo(() => {
    const sorted = [...restaurants];

    sorted.sort((a, b) => {
      const ratingA = a.rating ?? 0;
      const ratingB = b.rating ?? 0;

      if (ratingB !== ratingA) {
        return ratingB - ratingA;
      }

      const reviewsA = a.userRatingCount ?? 0;
      const reviewsB = b.userRatingCount ?? 0;

      return reviewsB - reviewsA;
    });

    return sorted;
  }, [restaurants]);

  // -----------------------------------------
  // Budget filter
  // -----------------------------------------
  const filteredRestaurants = useMemo(() => {
    if (selectedBudget === 'all') {
      return sortedRestaurants;
    }

    return sortedRestaurants.filter((restaurant) => {
      const price = getPriceLevel(restaurant.priceLevel);

      return price === selectedBudget;
    });
  }, [sortedRestaurants, selectedBudget]);

  // -----------------------------------------
  // Loading
  // -----------------------------------------
  if (loading && restaurants.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#FF385C"
        />

        <Text style={styles.loadingTitle}>
          Finding the best spots...
        </Text>

        <Text style={styles.loadingSubtitle}>
          Searching restaurants near you
        </Text>
      </View>
    );
  }

  // -----------------------------------------
  // Error
  // -----------------------------------------
  if (error && restaurants.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorEmoji}>⚠️</Text>

        <Text style={styles.errorTitle}>
          Couldn't load restaurants
        </Text>

        <Text style={styles.errorMessage}>
          {error}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() =>
            fetchRestaurants(selectedCategory)
          }
        >
          <Text style={styles.retryButtonText}>
            Try Again
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* ===================================== */}
      {/* HEADER */}
      {/* ===================================== */}

      <View style={styles.header}>
        <Text style={styles.logo}>
          Snapeat
        </Text>

        <Text style={styles.title}>
          Find your next great meal.
        </Text>

        <Text style={styles.subtitle}>
          Top-rated restaurants around you
        </Text>

        {location && (
          <View style={styles.locationRow}>
            <Text style={styles.locationDot}>
              ●
            </Text>

            <Text style={styles.locationText}>
              Restaurants near your location
            </Text>
          </View>
        )}
      </View>

      {/* ===================================== */}
      {/* CATEGORY */}
      {/* ===================================== */}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          What are you craving?
        </Text>

        <FlatList
          data={CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.horizontalList}
          renderItem={({ item }) => {
            const active =
              selectedCategory === item;

            return (
              <Pressable
                style={[
                  styles.categoryChip,
                  active &&
                    styles.categoryChipActive,
                ]}
                onPress={() =>
                  handleCategoryChange(item)
                }
              >
                <Text
                  style={[
                    styles.categoryText,
                    active &&
                      styles.categoryTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* ===================================== */}
      {/* BUDGET */}
      {/* ===================================== */}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Budget
        </Text>

        <FlatList
          data={BUDGET_FILTERS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.value}
          contentContainerStyle={styles.horizontalList}
          renderItem={({ item }) => {
            const active =
              selectedBudget === item.value;

            return (
              <Pressable
                style={[
                  styles.budgetChip,
                  active &&
                    styles.budgetChipActive,
                ]}
                onPress={() =>
                  setSelectedBudget(item.value)
                }
              >
                <Text
                  style={[
                    styles.budgetText,
                    active &&
                      styles.budgetTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      {/* ===================================== */}
      {/* RESULTS HEADER */}
      {/* ===================================== */}

      <View style={styles.resultsHeader}>
        <View>
          <Text style={styles.resultsTitle}>
            Top restaurants
          </Text>

          <Text style={styles.resultsSubtitle}>
            Ranked by rating & review volume
          </Text>
        </View>

        {loading && (
          <ActivityIndicator
            size="small"
            color="#FF385C"
          />
        )}
      </View>

      {/* ===================================== */}
      {/* RESTAURANT LIST */}
      {/* ===================================== */}

      <FlatList
        data={filteredRestaurants}
        keyExtractor={(item, index) =>
          String(item.id ?? index)
        }
        renderItem={({ item, index }) => (
          <RestaurantCard
            place={item}
            index={index}
            userLocation={location}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews={true}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>
              🍽️
            </Text>

            <Text style={styles.emptyTitle}>
              No restaurants found
            </Text>

            <Text style={styles.emptyText}>
              Try another category or budget.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  // =========================================
  // HEADER
  // =========================================

  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 18,
    backgroundColor: '#FFFFFF',
  },

  logo: {
    fontSize: 27,
    fontWeight: '900',
    color: '#FF385C',
    marginBottom: 12,
  },

  title: {
    fontSize: 25,
    fontWeight: '900',
    color: '#0F172A',
    lineHeight: 31,
  },

  subtitle: {
    marginTop: 5,
    fontSize: 14,
    color: '#64748B',
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },

  locationDot: {
    fontSize: 9,
    color: '#22C55E',
    marginRight: 6,
  },

  locationText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },

  // =========================================
  // SECTIONS
  // =========================================

  section: {
    paddingTop: 14,
    backgroundColor: '#FFFFFF',
  },

  sectionTitle: {
    paddingHorizontal: 20,
    marginBottom: 10,
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },

  horizontalList: {
    paddingHorizontal: 20,
    paddingBottom: 14,
  },

  // =========================================
  // CATEGORY
  // =========================================

  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  categoryChipActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },

  categoryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },

  categoryTextActive: {
    color: '#FFFFFF',
  },

  // =========================================
  // BUDGET
  // =========================================

  budgetChip: {
    minWidth: 60,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 18,
    marginRight: 8,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },

  budgetChipActive: {
    backgroundColor: '#FF385C',
    borderColor: '#FF385C',
  },

  budgetText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
  },

  budgetTextActive: {
    color: '#FFFFFF',
  },

  // =========================================
  // RESULTS
  // =========================================

  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },

  resultsTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
  },

  resultsSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: '#64748B',
  },

  // =========================================
  // LIST
  // =========================================

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },

  // =========================================
  // LOADING
  // =========================================

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 30,
  },

  loadingTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },

  loadingSubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: '#64748B',
  },

  // =========================================
  // ERROR
  // =========================================

  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 30,
  },

  errorEmoji: {
    fontSize: 40,
    marginBottom: 12,
  },

  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },

  errorMessage: {
    marginTop: 8,
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
  },

  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#FF385C',
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },

  // =========================================
  // EMPTY
  // =========================================

  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 30,
  },

  emptyEmoji: {
    fontSize: 42,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },

  emptyText: {
    marginTop: 6,
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },
});