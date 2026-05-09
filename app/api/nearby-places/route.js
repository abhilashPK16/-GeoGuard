import { NextResponse } from "next/server";

const GOOGLE_MAPS_API_KEY =
  process.env.GOOGLE_MAPS_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

const CATEGORY_CONFIG = {
  all: {
    id: "all",
    googleTypes: ["restaurant", "cafe", "lodging"],
    label: "All",
    emptyLabel: "places",
  },
  restaurant: {
    id: "restaurant",
    googleTypes: ["restaurant", "cafe"],
    label: "Food",
    emptyLabel: "restaurants",
  },
  food: {
    id: "restaurant",
    googleTypes: ["restaurant", "cafe"],
    label: "Food",
    emptyLabel: "restaurants",
  },
  lodging: {
    id: "lodging",
    googleTypes: ["lodging"],
    label: "Hotel",
    emptyLabel: "hotels",
  },
  hotel: {
    id: "lodging",
    googleTypes: ["lodging"],
    label: "Hotel",
    emptyLabel: "hotels",
  },
};

const PRICE_LABELS = ["Not listed", "Budget", "Value", "Premium", "Luxury"];

const DEMO_SEARCH_PLACES = [
  { keywords: ["red fort", "lal qila"], name: "Red Fort, Delhi", latitude: 28.6562, longitude: 77.241 },
  { keywords: ["india gate"], name: "India Gate, Delhi", latitude: 28.6129, longitude: 77.2295 },
  { keywords: ["connaught", "cp"], name: "Connaught Place, Delhi", latitude: 28.6315, longitude: 77.2167 },
  { keywords: ["qutub", "qutab"], name: "Qutub Minar, Delhi", latitude: 28.5245, longitude: 77.1855 },
  { keywords: ["lotus temple"], name: "Lotus Temple, Delhi", latitude: 28.5535, longitude: 77.2588 },
  { keywords: ["taj mahal", "agra"], name: "Taj Mahal, Agra", latitude: 27.1751, longitude: 78.0421 },
  { keywords: ["jaipur", "hawa mahal"], name: "Hawa Mahal, Jaipur", latitude: 26.9239, longitude: 75.8267 },
  { keywords: ["gateway", "mumbai"], name: "Gateway of India, Mumbai", latitude: 18.922, longitude: 72.8347 },
  { keywords: ["mysore palace"], name: "Mysore Palace", latitude: 12.3052, longitude: 76.6552 },
  { keywords: ["goa", "calangute"], name: "Calangute, Goa", latitude: 15.5439, longitude: 73.7553 },
];

const FOOD_PRESETS = [
  ["demo-food-1", "Spice Garden Kitchen", 4.6, 960, "Family restaurant on market road", true, 2, ["restaurant", "food"], 0.0025, 0.002],
  ["demo-food-2", "Local Thali House", 4.4, 1420, "Budget meals near visitor center", true, 1, ["restaurant", "food"], -0.0015, 0.0038],
  ["demo-food-3", "Cafe Sunrise", 4.2, 440, "Cafe and light snacks", false, 1, ["cafe", "restaurant", "food"], 0.0047, -0.0018],
  ["demo-food-4", "Courtyard Diner", 4.0, 315, "Indoor seating near main gate", true, 2, ["restaurant", "food"], -0.004, -0.0026],
  ["demo-food-5", "Heritage Biryani House", 4.5, 780, "Popular local meals near the monument road", true, 2, ["restaurant", "food"], 0.0063, 0.0014],
  ["demo-food-6", "Traveler Cafe", 4.1, 390, "Coffee, sandwiches, and quick breakfast", true, 1, ["cafe", "food"], -0.0062, 0.0049],
  ["demo-food-7", "Green Bowl Eatery", 4.3, 520, "Vegetarian meals and fresh juices", true, 2, ["restaurant", "food"], 0.0012, -0.0066],
  ["demo-food-8", "Market Street Snacks", 3.9, 610, "Street-style snacks near shopping lane", true, 1, ["meal_takeaway", "food"], -0.0078, -0.0012],
  ["demo-food-9", "Royal Tandoor", 4.6, 1180, "North Indian dinner spot", true, 3, ["restaurant", "food"], 0.0082, -0.0045],
  ["demo-food-10", "Garden View Cafe", 4.0, 245, "Quiet cafe with outdoor seating", null, 2, ["cafe", "food"], -0.0034, 0.0086],
  ["demo-food-11", "Family Pure Veg", 4.2, 690, "Simple vegetarian restaurant", true, 1, ["restaurant", "food"], 0.0096, 0.0061],
  ["demo-food-12", "Night Owl Diner", 3.8, 280, "Late evening meals and tea", true, 2, ["restaurant", "food"], -0.0091, -0.0059],
];

const HOTEL_PRESETS = [
  ["demo-hotel-1", "Heritage View Hotel", 4.7, 820, "Near the main tourist road", true, 3, ["lodging"], 0.0042, 0.0022],
  ["demo-hotel-2", "City Comfort Stay", 4.4, 510, "Close to transit and visitor help desk", true, 2, ["lodging"], -0.0028, 0.0035],
  ["demo-hotel-3", "Tourist Rest House", 4.1, 260, "Budget stay near public checkpoint", true, 1, ["lodging"], 0.0018, -0.004],
  ["demo-hotel-4", "Metro Plaza Rooms", 3.9, 190, "Short walk from central market", null, 2, ["lodging"], -0.0055, -0.0018],
  ["demo-hotel-5", "Monument Residency", 4.5, 730, "Well-rated stay near sightseeing route", true, 3, ["lodging"], 0.0068, -0.0024],
  ["demo-hotel-6", "Backpacker Safe Stay", 4.0, 340, "Hostel-style stay near police help point", true, 1, ["lodging"], -0.0067, 0.0052],
  ["demo-hotel-7", "Central Inn", 4.2, 480, "Business hotel near taxi stand", true, 2, ["lodging"], 0.0033, 0.0072],
  ["demo-hotel-8", "Lotus Guest House", 4.3, 410, "Family guest house in quiet lane", true, 2, ["lodging"], -0.0083, -0.0036],
  ["demo-hotel-9", "Royal Palace Suites", 4.6, 920, "Premium hotel with concierge desk", true, 4, ["lodging"], 0.009, 0.004],
  ["demo-hotel-10", "Budget Traveler Lodge", 3.8, 300, "Low-cost rooms near bus stop", true, 1, ["lodging"], -0.0021, -0.0088],
  ["demo-hotel-11", "Parkside Hotel", 4.1, 365, "Stay facing the public garden", null, 2, ["lodging"], 0.0079, -0.0071],
  ["demo-hotel-12", "Safe Route Residency", 4.4, 620, "Recommended stay near main road", true, 2, ["lodging"], -0.0094, 0.0027],
];

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");
  const lat = latParam === null ? NaN : Number(latParam);
  const lng = lngParam === null ? NaN : Number(lngParam);
  const requestedType = (searchParams.get("type") || "all").toLowerCase();
  const placeQuery = (searchParams.get("place") || searchParams.get("q") || "").trim();
  const category = CATEGORY_CONFIG[requestedType] || CATEGORY_CONFIG.all;

  const searchLocation = placeQuery
    ? await resolveSearchLocation(placeQuery, { latitude: lat, longitude: lng })
    : null;
  const origin = searchLocation || { latitude: lat, longitude: lng };

  if (!Number.isFinite(origin.latitude) || !Number.isFinite(origin.longitude)) {
    return NextResponse.json({ error: "Search a place name or share a valid location." }, { status: 400 });
  }

  if (!GOOGLE_MAPS_API_KEY) {
    return NextResponse.json({
      places: getMockPlaces(category, origin),
      source: "demo",
      searchLocation,
      note: placeQuery
        ? "Demo search results are shown. Add GOOGLE_MAPS_API_KEY for live nearby hotels and food."
        : "Add GOOGLE_MAPS_API_KEY for live Google Places recommendations.",
    });
  }

  try {
    const places = await getGooglePlaces(category, origin);

    if (!places.length) {
      return NextResponse.json({
        places: getMockPlaces(category, origin),
        source: "demo",
        searchLocation,
        note: "No live places were found for this search. Showing demo recommendations.",
      });
    }

    return NextResponse.json({ places, source: "google", searchLocation });
  } catch (err) {
    return NextResponse.json({
      places: getMockPlaces(category, origin),
      source: "demo",
      searchLocation,
      error: err.message,
      note: "Live recommendations failed. Showing demo recommendations.",
    });
  }
}

async function getGooglePlaces(category, origin) {
  const byId = new Map();

  for (const type of category.googleTypes) {
    const url = new URL("https://maps.googleapis.com/maps/api/place/nearbysearch/json");
    url.searchParams.set("location", `${origin.latitude},${origin.longitude}`);
    url.searchParams.set("radius", "5000");
    url.searchParams.set("type", type);
    url.searchParams.set("key", GOOGLE_MAPS_API_KEY);

    const res = await fetch(url);
    const data = await res.json();

    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      throw new Error(`Google Places returned ${data.status}`);
    }

    for (const place of data.results || []) {
      const normalized = normalizeGooglePlace(place, category, origin);
      byId.set(normalized.id || `${normalized.name}-${normalized.address}`, normalized);
    }
  }

  return [...byId.values()].sort((a, b) => b.recommendationScore - a.recommendationScore);
}

async function resolveSearchLocation(query, fallbackLocation) {
  if (GOOGLE_MAPS_API_KEY) {
    try {
      const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
      url.searchParams.set("address", query);
      url.searchParams.set("key", GOOGLE_MAPS_API_KEY);

      const response = await fetch(url);
      const data = await response.json();
      const result = data.results?.[0];

      if (data.status === "OK" && result?.geometry?.location) {
        return {
          name: result.formatted_address || query,
          latitude: result.geometry.location.lat,
          longitude: result.geometry.location.lng,
          source: "google",
        };
      }
    } catch {
      // Fall through to demo coordinates so search still works in presentation mode.
    }
  }

  return resolveDemoSearchLocation(query, fallbackLocation);
}

function resolveDemoSearchLocation(query, fallbackLocation) {
  const normalized = query.toLowerCase();
  const match = DEMO_SEARCH_PLACES.find((place) =>
    place.keywords.some((keyword) => normalized.includes(keyword))
  );

  if (match) {
    return {
      name: match.name,
      latitude: match.latitude,
      longitude: match.longitude,
      source: "demo",
    };
  }

  const base =
    Number.isFinite(fallbackLocation.latitude) && Number.isFinite(fallbackLocation.longitude)
      ? fallbackLocation
      : { latitude: 28.6139, longitude: 77.209 };
  const seed = [...normalized].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const latOffset = ((seed % 17) - 8) / 1000;
  const lngOffset = (((seed * 7) % 17) - 8) / 1000;

  return {
    name: query,
    latitude: roundCoordinate(base.latitude + latOffset),
    longitude: roundCoordinate(base.longitude + lngOffset),
    source: "demo",
  };
}

function normalizeGooglePlace(place, category, origin) {
  const location = place.geometry?.location || {};
  return enrichPlace(
    {
      id: place.place_id,
      placeId: place.place_id,
      name: place.name,
      rating: place.rating || null,
      totalRatings: place.user_ratings_total || 0,
      address: place.vicinity || place.formatted_address || "",
      open: place.opening_hours?.open_now ?? null,
      priceLevel: place.price_level ?? null,
      types: place.types || [],
      latitude: location.lat,
      longitude: location.lng,
    },
    category,
    origin
  );
}

function getMockPlaces(category, origin) {
  const presets =
    category.id === "lodging"
      ? HOTEL_PRESETS
      : category.id === "restaurant"
        ? FOOD_PRESETS
        : [...FOOD_PRESETS, ...HOTEL_PRESETS];

  return presets
    .map((preset) => presetToPlace(preset, origin, category))
    .sort((a, b) => b.recommendationScore - a.recommendationScore);
}

function presetToPlace(preset, origin, category) {
  const [id, name, rating, totalRatings, address, open, priceLevel, types, latOffset, lngOffset] = preset;
  return enrichPlace(
    {
      id,
      name,
      rating,
      totalRatings,
      address,
      open,
      priceLevel,
      types,
      latitude: roundCoordinate(origin.latitude + latOffset),
      longitude: roundCoordinate(origin.longitude + lngOffset),
    },
    category,
    origin
  );
}

function enrichPlace(place, category, origin) {
  const distanceMeters =
    Number.isFinite(place.latitude) && Number.isFinite(place.longitude)
      ? Math.round(
          haversineDistanceMeters(origin, {
            latitude: place.latitude,
            longitude: place.longitude,
          })
        )
      : null;

  const placeCategory = inferPlaceCategory(place.types, category.id);
  const categoryLabel = placeCategory === "lodging" ? "Hotel" : "Food";
  const ratingScore = place.rating ? place.rating * 10 : 32;
  const popularityScore = Math.min(14, Math.log10((place.totalRatings || 0) + 1) * 5);
  const distanceScore = getDistanceScore(distanceMeters);
  const openScore = place.open === true ? 10 : place.open === false ? -5 : 2;
  const valueScore =
    place.priceLevel === 1 ? 7 : place.priceLevel === 2 ? 6 : place.priceLevel === 3 ? 3 : 2;
  const typeScore = matchesCategory(place.types, category.id) ? 5 : 0;

  const recommendationScore = clamp(
    Math.round(ratingScore + popularityScore + distanceScore + openScore + valueScore + typeScore),
    45,
    99
  );

  const distanceText = formatDistance(distanceMeters);

  return {
    ...place,
    category: placeCategory,
    categoryLabel,
    distanceMeters,
    distanceText,
    priceText: PRICE_LABELS[place.priceLevel] || PRICE_LABELS[0],
    recommendationScore,
    recommendationLabel: getRecommendationLabel(recommendationScore),
    reason: buildReason(place, distanceText),
    tags: buildTags(place, categoryLabel, distanceMeters),
  };
}

function inferPlaceCategory(types = [], fallbackCategory) {
  if (types.includes("lodging") || fallbackCategory === "lodging") return "lodging";
  return "restaurant";
}

function matchesCategory(types = [], categoryId) {
  if (categoryId === "all") return true;
  if (categoryId === "lodging") return types.includes("lodging");
  return types.some((type) => ["restaurant", "cafe", "food", "meal_takeaway"].includes(type));
}

function getDistanceScore(distanceMeters) {
  if (distanceMeters === null) return 8;
  if (distanceMeters <= 500) return 20;
  if (distanceMeters <= 1000) return 16;
  if (distanceMeters <= 1500) return 12;
  if (distanceMeters <= 2500) return 7;
  if (distanceMeters <= 5000) return 4;
  return 2;
}

function buildTags(place, categoryLabel, distanceMeters) {
  const tags = [categoryLabel];
  if (place.open === true) tags.push("Open now");
  if (place.rating >= 4.5) tags.push("Top rated");
  if (distanceMeters !== null && distanceMeters <= 900) tags.push("Walkable");
  if (place.priceLevel && place.priceLevel <= 2) tags.push("Good value");
  return tags.slice(0, 4);
}

function buildReason(place, distanceText) {
  const reasons = [];
  if (place.rating) reasons.push(`${place.rating.toFixed(1)} rating`);
  if (place.totalRatings) reasons.push(`${place.totalRatings} reviews`);
  if (distanceText) reasons.push(`${distanceText} away`);
  if (place.open === true) reasons.push("open now");
  if (place.priceLevel && place.priceLevel <= 2) reasons.push("good value");

  return reasons.length
    ? `Recommended for ${reasons.join(", ")}.`
    : "Recommended as a nearby option for this location.";
}

function getRecommendationLabel(score) {
  if (score >= 88) return "Top recommendation";
  if (score >= 78) return "Strong match";
  if (score >= 68) return "Good option";
  return "Nearby option";
}

function formatDistance(distanceMeters) {
  if (distanceMeters === null) return "";
  if (distanceMeters < 1000) return `${Math.max(20, Math.round(distanceMeters / 10) * 10)} m`;
  return `${(distanceMeters / 1000).toFixed(1)} km`;
}

function haversineDistanceMeters(a, b) {
  const toRad = (value) => (value * Math.PI) / 180;
  const earthRadius = 6371000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  return 2 * earthRadius * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function roundCoordinate(value) {
  return Number(value.toFixed(6));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
