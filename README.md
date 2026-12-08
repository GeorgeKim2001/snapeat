# SnapEat 🍽️

A location-based restaurant finder that helps you quickly find the best places to eat nearby, by cuisine and budget.

## What it does
- Finds restaurants near your current location using the **Google Places API (New)**
- Ranks results by **rating, then review volume**, so the most trusted places come first
- Filters by **cuisine** (Italian, Japanese, Korean, Ramen, Cafe…) and **budget** (€ / €€ / €€€)
- Restaurant detail screen with distance, rating and a sample menu
- Handles loading, error and empty states

## Tech stack
- React Native + Expo (Expo Router)
- TypeScript
- Google Places API (New)

## How I built it
I built SnapEat with AI coding assistants (Claude) as my pair programmers. I used them to plan the app structure, scaffold screens and components, debug API calls and iterate quickly on the UI, while I made the product decisions: which data to use, how to rank results, and what the user actually needs.

To keep costs at zero, I designed it **without a backend**: the app calls the Google Places API directly from the client, and the API key is kept in a local `.env` file that is not committed.

## Project structure
- `src/api/placesService.ts` – Google Places API calls
- `src/hooks/useRestaurants.ts` – location + data fetching
- `src/utils/ranking.ts` – ranking logic
- `src/app/` – screens (home, explore, restaurant detail)
- `src/components/` – UI components such as `RestaurantCard`

## Run it locally
1. `npm install`
2. Create a `.env` file with `GOOGLE_PLACES_API_KEY=your_key`
3. `npx expo start`

## Note
The menu on the detail screen is generated sample data for the prototype; restaurant data, ratings and reviews come from Google Places.
