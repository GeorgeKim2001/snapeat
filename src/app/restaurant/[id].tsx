import { GOOGLE_PLACES_API_KEY } from '@env';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import colors from '../../theme/colors';

// 식당 이름/특성에 따라 동적으로 풍부한 메뉴를 생성하는 헬퍼 함수 (병목 해결 핵심)
function generateSmartMenus(restaurantName: string) {
  const lowerName = restaurantName.toLowerCase();
  
  if (lowerName.includes('burger') || lowerName.includes('shack') || lowerName.includes('fast')) {
    return [
      { id: 'm1', name: 'Signature Truffle Burger Combo', price: 14.5, category: 'Main', desc: 'Brioche bun, juicy beef patty, truffle mayo, fries & drink', tag: 'Best Seller' },
      { id: 'm2', name: 'Classic Double Cheeseburger', price: 11.0, category: 'Main', desc: 'Double smashed beef patties with double cheddar', tag: 'Popular' },
      { id: 'm3', name: 'Crispy Chicken Burger', price: 12.0, category: 'Main', desc: 'Spicy crispy chicken thigh with coleslaw', tag: 'Spicy' },
      { id: 'm4', name: 'Loaded Bacon Cheese Fries', price: 6.5, category: 'Side', desc: 'Crispy fries topped with melted cheese and crispy bacon', tag: 'Side' },
      { id: 'm5', name: 'Craft Vanilla Milkshake', price: 5.0, category: 'Drink', desc: 'Thick hand-spun milkshake with fresh cream', tag: 'Drink' },
    ];
  } else if (lowerName.includes('cafe') || lowerName.includes('coffee') || lowerName.includes('bakery')) {
    return [
      { id: 'm1', name: 'Avocado Artisan Toast & Poached Egg', price: 9.5, category: 'Main', desc: 'Sourdough bread, fresh avocado, organic egg, seeds', tag: 'Brunch' },
      { id: 'm2', name: 'Signature French Croissant Sandwich', price: 8.0, category: 'Main', desc: 'Butter croissant with ham, cheese, and fresh greens', tag: 'Popular' },
      { id: 'm3', name: 'House Blend Latte / Cappuccino', price: 4.2, category: 'Drink', desc: 'Rich espresso with silky textured milk', tag: 'Coffee' },
      { id: 'm4', name: 'Matcha Green Tea Latte', price: 4.8, category: 'Drink', desc: 'Premium Uji matcha with oat milk option', tag: 'Drink' },
      { id: 'm5', name: 'Daily Fresh Berry Tart', price: 6.0, category: 'Dessert', desc: 'Baked pastry crust with custard and fresh berries', tag: 'Sweet' },
    ];
  } else if (lowerName.includes('pizza') || lowerName.includes('italian') || lowerName.includes('pasta')) {
    return [
      { id: 'm1', name: 'Wood-Fired Margherita Pizza', price: 13.5, category: 'Main', desc: 'San Marzano tomatoes, fresh mozzarella, basil, EVOO', tag: 'Must Try' },
      { id: 'm2', name: 'Truffle Cream Rigatoni Pasta', price: 16.0, category: 'Main', desc: 'Rigatoni in rich mushroom truffle cream sauce', tag: 'Chef Special' },
      { id: 'm3', name: 'Classic Pepperoni Pizza', price: 15.0, category: 'Main', desc: 'Loaded with artisanal spicy pepperoni and mozzarella', tag: 'Popular' },
      { id: 'm4', name: 'Garlic Herb Focaccia Bread', price: 5.5, category: 'Side', desc: 'Freshly baked Italian flatbread with garlic butter', tag: 'Starter' },
      { id: 'm5', name: 'Authentic Italian Tiramisu', price: 7.0, category: 'Dessert', desc: 'Mascarpone cream, espresso-soaked ladyfingers, cacao', tag: 'Dessert' },
    ];
  } else {
    // 기본 제너럴 메뉴셋
    return [
      { id: 'm1', name: 'Chef Special Signature Plate', price: 15.5, category: 'Main', desc: 'House specialty dish prepared with seasonal ingredients', tag: 'Best Seller' },
      { id: 'm2', name: 'Express Daily Lunch Bowl', price: 11.5, category: 'Main', desc: 'Balanced meal with protein, grains, and fresh vegetables', tag: 'Popular' },
      { id: 'm3', name: 'Crispy Appetizer Platter', price: 7.5, category: 'Side', desc: 'Assorted fried bites served with house dipping sauce', tag: 'Starter' },
      { id: 'm4', name: 'House Garden Green Salad', price: 8.0, category: 'Side', desc: 'Crisp greens, cherry tomatoes, house vinaigrette dressing', tag: 'Fresh' },
      { id: 'm5', name: 'Refreshing Craft Beverage', price: 4.5, category: 'Drink', desc: 'Choice of homemade iced tea or fresh lemonade', tag: 'Drink' },
    ];
  }
}

const BUDGET_FILTERS = [
  { label: 'All', max: 99 },
  { label: 'Under €6', max: 6 },
  { label: 'Under €10', max: 10 },
  { label: 'Under €15', max: 15 },
];

export default function RestaurantDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    name: string;
    rating: string;
    reviews: string;
    distance?: string;
    photoName?: string;
  }>();

  const [selectedMaxPrice, setSelectedMaxPrice] = useState<number>(99);

  const titleName = params.name ? String(params.name) : 'Local Restaurant';
  const ratingVal = params.rating ? String(params.rating) : '4.5';
  const reviewsCount = params.reviews ? String(params.reviews) : '120';
  const distanceVal = params.distance ? String(params.distance) : 'Near you';

  const photoName = params.photoName ? String(params.photoName) : '';
  const apiKey = GOOGLE_PLACES_API_KEY || process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY || '';

  const fallbackUrl = `https://picsum.photos/seed/${encodeURIComponent(titleName)}/800/500`;
  const heroImageUri = photoName && apiKey
    ? `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=600&maxWidthPx=800&key=${apiKey}`
    : fallbackUrl;

  const [imgSrc, setImgSrc] = useState<string>(heroImageUri);

  // 식당별 맞춤 스마트 메뉴 생성
  const restaurantMenus = generateSmartMenus(titleName);
  const filteredMenuList = restaurantMenus.filter((item) => item.price <= selectedMaxPrice);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: imgSrc }}
            style={styles.heroImage}
            onError={() => setImgSrc(fallbackUrl)}
          />
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </Pressable>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{titleName}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.rating}>★ {ratingVal}</Text>
            <Text style={styles.metaText}>
              ({reviewsCount} reviews) • {distanceVal} • Verified Spot
            </Text>
          </View>

          <View style={styles.filterCard}>
            <Text style={styles.filterTitle}>💡 Budget Filter</Text>
            <View style={styles.filterRow}>
              {BUDGET_FILTERS.map((f) => {
                const isActive = selectedMaxPrice === f.max;
                return (
                  <Pressable
                    key={f.label}
                    style={[styles.chip, isActive && styles.chipActive]}
                    onPress={() => setSelectedMaxPrice(f.max)}
                  >
                    <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Text style={styles.sectionTitle}>Menu & Prices ({filteredMenuList.length})</Text>

          {filteredMenuList.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No menu items available under this price limit. Try 'All'.</Text>
            </View>
          ) : (
            filteredMenuList.map((item) => (
              <View key={item.id} style={styles.menuCard}>
                <View style={styles.menuLeft}>
                  <View style={styles.tagBadge}>
                    <Text style={styles.tagText}>{item.tag}</Text>
                  </View>
                  <Text style={styles.menuName}>{item.name}</Text>
                  <Text style={styles.menuDesc}>{item.desc}</Text>
                </View>
                <View style={styles.priceBadge}>
                  <Text style={styles.priceText}>€{item.price.toFixed(2)}</Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.screenBg || '#F8FAFC' },
  heroContainer: { height: 220, width: '100%', position: 'relative', backgroundColor: '#E2E8F0' },
  heroImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  backBtn: {
    position: 'absolute',
    top: 50,
    left: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: '800', color: colors.textDark || '#0F172A', marginBottom: 6 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  rating: { color: '#D97706', fontWeight: '800', fontSize: 15, marginRight: 6 },
  metaText: { color: '#64748B', fontSize: 14 },
  filterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  filterRow: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  chipActive: { backgroundColor: '#0F172A' },
  chipText: { fontSize: 12, fontWeight: '700', color: '#64748B' },
  chipTextActive: { color: '#FFFFFF' },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 14 },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  menuLeft: { flex: 1, marginRight: 12 },
  tagBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 4,
  },
  tagText: { fontSize: 11, fontWeight: '800', color: '#D97706' },
  menuName: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  menuDesc: { fontSize: 13, color: '#64748B' },
  priceBadge: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  priceText: { fontSize: 16, fontWeight: '800', color: colors.primary || '#FF385C' },
  emptyContainer: { paddingVertical: 20, alignItems: 'center' },
  emptyText: { color: '#94A3B8', fontSize: 14 },
});