interface Place {
  rating: number;
  userRatingCount: number;
}

const MIN_VOTES_THRESHOLD = 20;
const GLOBAL_AVG_RATING = 4.0;

export function calculateScore(place: Place): number {
  const { rating, userRatingCount: v } = place;
  const m = MIN_VOTES_THRESHOLD;
  const C = GLOBAL_AVG_RATING;
  return (v / (v + m)) * rating + (m / (v + m)) * C;
}

export function rankRestaurants(places: Place[]) {
  return [...places].sort((a, b) => calculateScore(b) - calculateScore(a));
}