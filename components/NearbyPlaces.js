"use client";

import { useEffect, useMemo, useState } from "react";

const CATEGORIES = [
  { id: "all", label: "All", helper: "Food and hotels together" },
  { id: "restaurant", label: "Food", helper: "Restaurants, cafes, and quick meals" },
  { id: "lodging", label: "Hotels", helper: "Hotels and trusted stays" },
];

const FILTERS = [
  { id: "recommended", label: "Best match" },
  { id: "open", label: "Open now" },
  { id: "rating", label: "Top rated" },
  { id: "budget", label: "Budget" },
];

function getMapsUrl(place) {
  const query = [place.name, place.address].filter(Boolean).join(" ");
  const params = new URLSearchParams({
    api: "1",
    query: query || `${place.latitude},${place.longitude}`,
  });

  if (place.placeId) {
    params.set("query_place_id", place.placeId);
  }

  return `https://www.google.com/maps/search/?${params.toString()}`;
}

function sortPlaces(places, filter) {
  const next = [...places];

  if (filter === "open") {
    return next
      .filter((place) => place.open === true)
      .sort((a, b) => b.recommendationScore - a.recommendationScore);
  }

  if (filter === "rating") {
    return next.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }

  if (filter === "budget") {
    return next
      .filter((place) => place.priceLevel === null || place.priceLevel <= 2)
      .sort((a, b) => b.recommendationScore - a.recommendationScore);
  }

  return next.sort((a, b) => b.recommendationScore - a.recommendationScore);
}

function RatingLine({ place }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
      <span className="font-semibold text-[var(--heading)]">
        {place.rating ? `${place.rating.toFixed(1)} rating` : "No rating yet"}
      </span>
      {place.totalRatings ? <span>{place.totalRatings} reviews</span> : null}
      {place.distanceText ? <span>{place.distanceText}</span> : null}
      <span>{place.priceText || "Price not listed"}</span>
    </div>
  );
}

function PlaceCard({ place }) {
  return (
    <a
      href={getMapsUrl(place)}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-[13.5rem] flex-col justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 shadow-inner transition-all hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-soft)]"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold leading-snug text-[var(--heading)]">{place.name}</p>
            {place.address ? (
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">{place.address}</p>
            ) : null}
          </div>
          <span className="shrink-0 rounded-full border border-[var(--accent)] bg-[var(--accent)]/10 px-2.5 py-1 text-xs font-bold text-[var(--accent)]">
            {place.recommendationScore}
          </span>
        </div>

        <RatingLine place={place} />

        <p className="text-xs leading-relaxed text-[var(--text-muted)]">{place.reason}</p>

        <div className="flex flex-wrap gap-1.5">
          {(place.tags || []).map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[var(--border)] bg-[var(--surface-strong)] px-2 py-1 text-[0.68rem] font-semibold text-[var(--text-muted)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
        <span
          className={`text-xs font-bold ${
            place.open === false ? "text-[var(--danger)]" : "text-[var(--accent)]"
          }`}
        >
          {place.open === false ? "Closed" : place.open === true ? "Open now" : place.recommendationLabel}
        </span>
        <span className="text-xs font-semibold text-[var(--brand)]">Open in Maps</span>
      </div>
    </a>
  );
}

export default function NearbyPlaces({ location }) {
  const [category, setCategory] = useState("all");
  const [filter, setFilter] = useState("recommended");
  const [searchText, setSearchText] = useState("");
  const [submittedPlace, setSubmittedPlace] = useState("");
  const [searchLocation, setSearchLocation] = useState(null);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const activeCategory = CATEGORIES.find((item) => item.id === category) || CATEGORIES[0];
  const visiblePlaces = useMemo(() => sortPlaces(places, filter), [places, filter]);
  const hasLiveLocation = Boolean(location?.latitude && location?.longitude);
  const hasLookupTarget = hasLiveLocation || Boolean(submittedPlace);
  const targetName = searchLocation?.name || submittedPlace || "your current location";
  const resultLabel =
    activeCategory.id === "all"
      ? "food and hotel"
      : activeCategory.id === "lodging"
        ? "hotel"
        : "food";
  const emptyLabel =
    activeCategory.id === "all"
      ? "food or hotels"
      : activeCategory.id === "lodging"
        ? "hotels"
        : "restaurants";

  function handleSearchTextChange(value) {
    setSearchText(value);
    const nextPlace = value.trim();

    if (nextPlace.length >= 2) {
      setSubmittedPlace(nextPlace);
      setFilter("recommended");
    } else if (!nextPlace) {
      setSubmittedPlace("");
      setSearchLocation(null);
      setFilter("recommended");
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    const nextPlace = searchText.trim();
    if (!nextPlace) return;
    setSubmittedPlace(nextPlace);
    setFilter("recommended");
  }

  function clearSearch() {
    setSearchText("");
    setSubmittedPlace("");
    setSearchLocation(null);
    setFilter("recommended");
  }

  useEffect(() => {
    if (!hasLookupTarget) {
      Promise.resolve().then(() => {
        setPlaces([]);
        setNote("");
        setError("");
        setSearchLocation(null);
      });
      return;
    }

    const controller = new AbortController();

    async function loadRecommendations() {
      setLoading(true);
      setError("");
      setNote("");

      try {
        const params = new URLSearchParams({ type: category });
        if (hasLiveLocation) {
          params.set("lat", String(location.latitude));
          params.set("lng", String(location.longitude));
        }
        if (submittedPlace) {
          params.set("place", submittedPlace);
        }

        const response = await fetch(
          `/api/nearby-places?${params.toString()}`,
          { signal: controller.signal }
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load recommendations.");
        }

        setPlaces(data.places || []);
        setSearchLocation(data.searchLocation || null);
        setNote(data.note || "");
        setLoading(false);
      } catch (err) {
        if (err.name === "AbortError") return;
        setError(err.message || "Failed to load recommendations.");
        setLoading(false);
      }
    }

    Promise.resolve().then(loadRecommendations);

    return () => controller.abort();
  }, [category, hasLiveLocation, hasLookupTarget, location?.latitude, location?.longitude, submittedPlace]);

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)] transition-all">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Recommendations
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[var(--heading)]">Food & Hotel Recommendations</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Ranked by rating, distance, availability, and value near {targetName}.
          </p>
        </div>

        <div className="flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-1">
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setCategory(item.id);
                setFilter("recommended");
              }}
              aria-pressed={category === item.id}
              title={item.helper}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition-all ${
                category === item.id
                  ? "bg-[var(--brand)] text-[var(--bg)] shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--heading)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSearch} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="nearby-place-search">
          Search place name
        </label>
        <input
          id="nearby-place-search"
          type="search"
          value={searchText}
          onChange={(event) => handleSearchTextChange(event.target.value)}
          placeholder="Search place name, e.g. India Gate"
          className="min-h-11 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] outline-none transition-all placeholder:text-[var(--text-soft)] focus-visible:border-[var(--brand)] focus-visible:shadow-[var(--ring)]"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="min-h-11 rounded-xl bg-[var(--brand)] px-4 text-sm font-bold text-[var(--bg)] transition-all hover:-translate-y-0.5"
          >
            Search
          </button>
          {submittedPlace ? (
            <button
              type="button"
              onClick={clearSearch}
              className="min-h-11 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm font-semibold text-[var(--text-muted)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--heading)]"
            >
              Clear
            </button>
          ) : null}
        </div>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            aria-pressed={filter === item.id}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
              filter === item.id
                ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--bg)]"
                : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--heading)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {!hasLookupTarget ? (
          <p className="text-sm text-[var(--text-muted)]">
            Search a place name or share live location to get nearby recommendations.
          </p>
        ) : loading ? (
          <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--brand)]" />
            Finding nearby {resultLabel} places near {targetName}...
          </div>
        ) : error ? (
          <p className="text-sm text-[var(--danger)]">{error}</p>
        ) : visiblePlaces.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            No {filter === "open" ? "open " : ""}
            {emptyLabel} matched this filter.
          </p>
        ) : (
          <>
            <p className="mb-3 text-xs font-semibold text-[var(--accent)]">
              Showing {visiblePlaces.length} nearby {resultLabel} recommendations near {targetName}.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {visiblePlaces.map((place) => (
                <PlaceCard key={place.id} place={place} />
              ))}
            </div>
          </>
        )}
      </div>

      {note ? (
        <p className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--text-muted)]">
          {note}
        </p>
      ) : null}
    </section>
  );
}
