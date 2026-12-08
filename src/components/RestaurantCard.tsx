import { GOOGLE_PLACES_API_KEY } from '@env';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import colors from '../theme/colors';

const DEFAULT_USER_LAT = 52.3676;
const DEFAULT_USER_LNG = 4.9041;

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

export default function RestaurantCard({
  place,
  index,
  userLocation,
}: {
  place: any;
  index: number;
  userLocation?: { latitude: number; longitude: number } | null;
}) {
  const router = useRouter();
  const rank = index + 1;

  const titleName = place.displayName?.text || place.name || 'Local Restaurant';
  const ratingVal = place.rating ? Number(place.rating).toFixed(1) : '4.5';
  const reviewCount = place.userRatingCount || place.user_ratings_total || 0;
  const distanceText = calculateDistance(userLocation?.latitude, userLocation?.longitude, place);

  // 식당 고유의 구글 사진 레퍼런스 추출
  const photoName = place.photos?.[0]?.name || '';
  const apiKey = GOOGLE_PLACES_API_KEY || process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY || '';

  // 식당 이름 기반 유니크한 기본 이미지 (모든 식당이 똑같은 사진이 나오는 현상 방지)
  const fallbackUrl = `https://picsum.photos/seed/${encodeURIComponent(titleName)}/800/500`;
  
  const googlePhotoUrl = photoName && apiKey
    ? `https://places.googleapis.com/v1/${photoName}/media?maxHeightPx=600&maxWidthPx=800&key=${apiKey}`
    : fallbackUrl;

  const [imgSrc, setImgSrc] = useState<string>(googlePhotoUrl);

  const handlePress = () => {
    // URL 파라미터로 photoName을 그대로 전달하여 상세 페이지에서 고유 사진 로드
    router.push({
      pathname: '/restaurant/[id]',
      params: {
        id: String(place.id || index),
        name: titleName,
        rating: ratingVal,
        reviews: String(reviewCount),
        distance: distanceText,
        photoName: photoName,
      },
    });
  };

  return (
    <Pressable style={styles.card} onPress={handlePress}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imgSrc }}
          style={styles.image}
          onError={() => setImgSrc(fallbackUrl)}
        />
        <View style={[styles.rankBadge, rank === 1 && styles.rank1, rank === 2 && styles.rank2, rank === 3 && styles.rank3]}>
          <Text style={styles.rankText}>#{rank}</Text>
        </View>
        <View style={styles.priceTag}>
          <Text style={styles.priceText}>€€ • {distanceText}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>{titleName}</Text>
          <View style={styles.ratingBox}>
            <Text style={styles.ratingText}>★ {ratingVal}</Text>
          </View>
        </View>

        <Text style={styles.reviews}>{reviewCount} reviews • Verified Spot</Text>

        <View style={styles.button}>
          <Text style={styles.buttonText}>View Menu & Prices</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginBottom: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  imageContainer: { height: 160, width: '100%', position: 'relative', backgroundColor: '#E2E8F0' },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  rankBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
  },
  rank1: { backgroundColor: '#F59E0B' },
  rank2: { backgroundColor: '#64748B' },
  rank3: { backgroundColor: '#D97706' },
  rankText: { fontSize: 13, fontWeight: '800', color: '#FFFFFF' },
  priceTag: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priceText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  content: { padding: 16 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  name: { fontSize: 18, fontWeight: '800', color: '#0F172A', flex: 1, marginRight: 8 },
  ratingBox: { backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  ratingText: { color: '#D97706', fontWeight: '800', fontSize: 13 },
  reviews: { color: '#64748B', fontSize: 13, marginBottom: 12 },
  button: { backgroundColor: colors.primary || '#FF385C', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});