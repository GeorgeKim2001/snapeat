import { GOOGLE_PLACES_API_KEY } from '@env';
import { useState } from 'react';
import {
  Dimensions,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import colors from '../theme/colors';

const { width } = Dimensions.get('window');
const DEFAULT_USER_LAT = 52.3676;
const DEFAULT_USER_LNG = 4.9041;

// 거리 계산 헬퍼 함수 복원
function calculateDistance(userLat?: number | null, userLng?: number | null, place?: any): string {
  const placeLat = place?.location?.latitude ?? place?.geometry?.location?.lat ?? place?.latitude;
  const placeLng = place?.location?.longitude ?? place?.geometry?.location?.lng ?? place?.longitude;

  const finalUserLat = userLat || DEFAULT_USER_LAT;
  const finalUserLng = userLng || DEFAULT_USER_LNG;

  if (!placeLat || !placeLng) return '450m';

  const R = 6371;
  const dLat = ((placeLat - finalUserLat) * Math.PI) / 180;
  const dLng = ((placeLng - finalUserLng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((finalUserLat * Math.PI) / 180) *
      Math.cos((placeLat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = R * c;

  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return `${meters < 50 ? 80 : meters}m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

// 식당 이름/특성에 따라 동적으로 풍부한 메뉴를 생성하는 헬퍼 함수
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

export default function HomeScreen() {
  // 풍부한 식당 리스트 복원
  const [restaurants, setRestaurants] = useState<any[]>([
    {
      id: '1',
      displayName: { text: 'De Kas Restaurant' },
      rating: 4.8,
      userRatingCount: 320,
      photos: [],
      location: { latitude: 52.3600, longitude: 4.9200 },
    },
    {
      id: '2',
      displayName: { text: 'Burger Joint Amsterdam' },
      rating: 4.6,
      userRatingCount: 215,
      photos: [],
      location: { latitude: 52.3700, longitude: 4.8900 },
    },
    {
      id: '3',
      displayName: { text: 'Corner Bakery & Cafe' },
      rating: 4.5,
      userRatingCount: 180,
      photos: [],
      location: { latitude: 52.3550, longitude: 4.8800 },
    },
    {
      id: '4',
      displayName: { text: 'Trattoria Italian Wood-Fire' },
      rating: 4.7,
      userRatingCount: 290,
      photos: [],
      location: { latitude: 52.3800, longitude: 4.9100 },
    },
  ]);

  const [selectedRestaurant, setSelectedRestaurant] = useState<any | null>(null);
  const [selectedMaxPrice, setSelectedMaxPrice] = useState<number>(99);
  const [modalVisible, setModalVisible] = useState<boolean>(false);

  const handleOpenDetail = (restaurant: any) => {
    setSelectedRestaurant(restaurant);
    setSelectedMaxPrice(99);
    setModalVisible(true);
  };

  const titleName = selectedRestaurant?.displayName?.text || selectedRestaurant?.name || 'Local Restaurant';
  const ratingVal = selectedRestaurant?.rating ? Number(selectedRestaurant.rating).toFixed(1) : '4.5';
  const reviewsCount = selectedRestaurant?.userRatingCount || 120;
  const distanceText = calculateDistance(DEFAULT_USER_LAT, DEFAULT_USER_LNG, selectedRestaurant);
  
  const photoName = selectedRestaurant?.photos?.[0]?.name || '';
  const apiKey = GOOGLE_PLACES_API_KEY || process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY || '';
  
  const fallbackUrl = `https://picsum.photos/seed/${encodeURIComponent(titleName)}/800/500`;
  const heroImageUri = photoName && apiKey
    ? `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=600&maxWidthPx=800&key=${apiKey}`
    : fallbackUrl;

  const restaurantMenus = selectedRestaurant ? generateSmartMenus(titleName) : [];
  const filteredMenuList = restaurantMenus.filter((item) => item.price <= selectedMaxPrice);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.headerTitle}>🔥 Nearby Top Spots</Text>
        <Text style={styles.headerSubtitle}>Tap any restaurant to instantly view menu & prices</Text>

        {restaurants.map((place, index) => {
          const name = place.displayName?.text || 'Restaurant';
          const pName = place.photos?.[0]?.name || '';
          const cardImg = pName && apiKey
            ? `https://places.googleapis.com/v1/${pName}/media?maxHeightPx=600&maxWidthPx=800&key=${apiKey}`
            : `https://picsum.photos/seed/${encodeURIComponent(name)}/800/500`;
          const dist = calculateDistance(DEFAULT_USER_LAT, DEFAULT_USER_LNG, place);

          return (
            <Pressable key={place.id || index} style={styles.card} onPress={() => handleOpenDetail(place)}>
              <View style={styles.imageContainer}>
                <Image source={{ uri: cardImg }} style={styles.image} />
                <View style={styles.rankBadge}>
                  <Text style={styles.rankText}>#{index + 1}</Text>
                </View>
                {/* 가격대 및 거리 태그 복원 */}
                <View style={styles.priceTag}>
                  <Text style={styles.priceTagText}>€€ • {dist}</Text>
                </View>
              </View>
              <View style={styles.cardBody}>
                <View style={styles.rowBetween}>
                  <Text style={styles.cardTitle} numberOfLines={1}>{name}</Text>
                  <Text style={styles.cardRating}>★ {place.rating}</Text>
                </View>
                <Text style={styles.cardReviews}>{place.userRatingCount} reviews • Verified Spot</Text>
                <View style={styles.menuButton}>
                  <Text style={styles.menuButtonText}>View Menu & Prices →</Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* 🚀 상세 메뉴 모달 창 */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContentContainer}>
            <View style={styles.modalHeaderBar}>
              <View style={styles.handleBar} />
              <Pressable style={styles.closeBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.closeBtnText}>✕ Close</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>
              <View style={styles.modalHero}>
                <Image source={{ uri: heroImageUri }} style={styles.modalHeroImage} />
              </View>

              <View style={styles.modalBody}>
                <Text style={styles.modalTitle}>{titleName}</Text>
                <Text style={styles.modalMeta}>
                  ★ {ratingVal} ({reviewsCount} reviews) • {distanceText} • Open Now
                </Text>

                {/* 예산 필터 */}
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

                {filteredMenuList.map((item) => (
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
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContent: { padding: 16, paddingBottom: 100 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  headerSubtitle: { fontSize: 13, color: '#64748B', marginBottom: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
  },
  imageContainer: { height: 160, width: '100%', position: 'relative', backgroundColor: '#CBD5E1' },
  image: { width: '100%', height: '100%' },
  rankBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  rankText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  priceTag: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priceTagText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  cardBody: { padding: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', flex: 1, marginRight: 8 },
  cardRating: { color: '#D97706', fontWeight: '800', fontSize: 14 },
  cardReviews: { color: '#64748B', fontSize: 13, marginBottom: 12 },
  menuButton: { backgroundColor: colors.primary || '#FF385C', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  menuButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContentContainer: {
    backgroundColor: '#F8FAFC',
    height: '85%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  modalHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  handleBar: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', alignSelf: 'center', position: 'absolute', top: 6, left: '50%', transform: [{translateX: -20}] },
  closeBtn: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  closeBtnText: { fontWeight: '700', color: '#0F172A', fontSize: 12 },
  modalScroll: { paddingBottom: 40 },
  modalHero: { height: 200, width: '100%', backgroundColor: '#CBD5E1' },
  modalHeroImage: { width: '100%', height: '100%' },
  modalBody: { padding: 20 },
  modalTitle: { fontSize: 24, fontWeight: '800', color: '#0F172A', marginBottom: 6 },
  modalMeta: { color: '#64748B', fontSize: 14, marginBottom: 20 },
  filterCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: '#E2E8F0' },
  filterTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  filterRow: { flexDirection: 'row', gap: 8 },
  chip: { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F1F5F9', alignItems: 'center' },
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
  tagBadge: { alignSelf: 'flex-start', backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginBottom: 4 },
  tagText: { fontSize: 11, fontWeight: '800', color: '#D97706' },
  menuName: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  menuDesc: { fontSize: 13, color: '#64748B' },
  priceBadge: { backgroundColor: '#F8FAFC', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderBottomWidth: 0, borderWidth: 1, borderColor: '#E2E8F0' },
  priceText: { fontSize: 16, fontWeight: '800', color: colors.primary || '#FF385C' },
});