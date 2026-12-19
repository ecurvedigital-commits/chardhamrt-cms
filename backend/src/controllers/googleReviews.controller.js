import Testimonial from '../models/Testimonial.js';
import HomeConfig from '../models/HomeConfig.js';
import { AppError, asyncHandler, ok } from '../utils/apiResponse.js';

const DEFAULT_DATA_ID = '0x390947001236908b:0x5e40fa37ffed5f6e';

async function fetchFromSerpApi(apiKey, dataId) {
  const url = `https://serpapi.com/search.json?engine=google_maps_reviews&data_id=${encodeURIComponent(dataId)}&hl=en&sort_by=qualityScore&api_key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url);
  const json = await res.json();
  if (!res.ok || json.error) {
    throw new AppError(json.error || `SerpAPI failed (${res.status})`, 502);
  }
  const reviews = (json.reviews || []).map((r, idx) => ({
    name: r.user?.name || 'Google Reviewer',
    city: r.user?.reviews ? `${r.user.reviews} reviews` : 'Google Reviewer',
    avatar: r.user?.thumbnail || '',
    rating: Number(r.rating) || 5,
    source: 'Google Reviews',
    timeAgo: r.date || '',
    packageTaken: 'Char Dham Yatra',
    reviewTitle: '',
    reviewBody: r.snippet || r.extracted_snippet?.original || '',
    verified: true,
    destinationTag: 'Chardham Yatra',
    order: idx,
    isActive: true,
  }));

  return {
    overall: json.place_info?.rating || 4.6,
    totalReviews: json.place_info?.reviews || reviews.length,
    reviews: reviews.filter((r) => r.reviewBody.trim().length > 0),
  };
}

async function fetchFromGooglePlaces(apiKey, placeId) {
  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(placeId)}&fields=name,rating,user_ratings_total,reviews&key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url);
  const json = await res.json();
  if (!res.ok || json.status !== 'OK') {
    throw new AppError(json.error_message || `Google Places API failed (${json.status})`, 502);
  }
  const result = json.result || {};
  const reviews = (result.reviews || []).map((r, idx) => ({
    name: r.author_name || 'Google Reviewer',
    city: 'Google Reviewer',
    avatar: r.profile_photo_url || '',
    rating: Number(r.rating) || 5,
    source: 'Google Reviews',
    timeAgo: r.relative_time_description || '',
    packageTaken: 'Char Dham Yatra',
    reviewTitle: '',
    reviewBody: r.text || '',
    verified: true,
    destinationTag: 'Chardham Yatra',
    order: idx,
    isActive: true,
  }));

  return {
    overall: result.rating || 4.6,
    totalReviews: result.user_ratings_total || reviews.length,
    reviews: reviews.filter((r) => r.reviewBody.trim().length > 0),
  };
}

export const syncGoogleReviews = asyncHandler(async (req, res) => {
  const serpKey = process.env.SERPAPI_KEY || '';
  const dataId = process.env.GOOGLE_MAPS_DATA_ID || DEFAULT_DATA_ID;
  const placesKey = process.env.GOOGLE_PLACES_API_KEY || '';
  const placeId = process.env.GOOGLE_PLACE_ID || '';

  let payload = null;
  let provider = '';

  if (serpKey) {
    provider = 'serpapi';
    payload = await fetchFromSerpApi(serpKey, dataId);
  } else if (placesKey && placeId) {
    provider = 'google_places';
    payload = await fetchFromGooglePlaces(placesKey, placeId);
  } else {
    throw new AppError(
      'Missing API key. Set SERPAPI_KEY (recommended, returns 10+ reviews) or GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID in chardhamrt-cms/.env.',
      400
    );
  }

  let savedCount = 0;
  for (const review of payload.reviews) {
    await Testimonial.findOneAndUpdate(
      { name: review.name, source: 'Google Reviews' },
      review,
      { upsert: true, new: true }
    );
    savedCount += 1;
  }

  const home = await HomeConfig.findOne({ singletonKey: 'default' });
  if (home) {
    home.testimonialsSection = {
      ...(home.testimonialsSection?.toObject ? home.testimonialsSection.toObject() : home.testimonialsSection),
      ratingSummary: {
        overall: payload.overall,
        totalReviews: payload.totalReviews,
        source: 'Google Reviews',
        stars: home.testimonialsSection?.ratingSummary?.stars || {
          five: 80,
          four: 10,
          three: 4,
          two: 2,
          one: 4,
        },
      },
    };
    await home.save();
  }

  return ok(
    res,
    {
      provider,
      overall: payload.overall,
      totalReviews: payload.totalReviews,
      synced: savedCount,
    },
    `Synced ${savedCount} live Google reviews via ${provider}`
  );
});
