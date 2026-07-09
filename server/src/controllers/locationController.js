const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// Custom fetch request logic to mimic a valid User-Agent
const fetchNominatim = async (url) => {
  const response = await fetch(url, {
    headers: {
      'Accept-Language': 'en-US,en',
      'User-Agent': 'OnlineNurseryApp/1.0 (contact@onlinenursery.in)'
    }
  });

  if (!response.ok) {
    if (response.status === 425) {
      throw new ApiError(425, "Too many requests to location service. Please wait and try again.");
    }
    throw new ApiError(response.status, "Failed to fetch from location service");
  }

  return await response.json();
};

const reverseGeocode = asyncHandler(async (req, res) => {
  const { lat, lon } = req.query;
  if (!lat || !lon) {
    throw new ApiError(400, "Latitude and Longitude are required");
  }

  try {
    const data = await fetchNominatim(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&email=contact@onlinenursery.in`);
    return res.status(200).json(new ApiResponse(200, data, "Location fetched successfully"));
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, "Location service error");
  }
});

const searchLocation = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) {
    throw new ApiError(400, "Search query is required");
  }

  try {
    const data = await fetchNominatim(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&email=contact@onlinenursery.in`);
    return res.status(200).json(new ApiResponse(200, data, "Location search successful"));
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, "Location service error");
  }
});

// Haversine formula — returns distance in km between two [lat, lng] points
const haversineKm = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Tiered delivery fee based on distance (km)
const feeFromDistance = (km) => {
  if (km <=3 ) return 0;
  if (km <= 10) return 30;
  if (km <= 30) return 50;
  if (km <= 100) return 80;
  if (km <= 300) return 120;
  return 150;
};

// POST /api/location/delivery-fee
// Body: { userPincode, sellerLat, sellerLng }
const calculateDeliveryFee = asyncHandler(async (req, res) => {
  const { userPincode, sellerLat, sellerLng } = req.body;

  if (!userPincode || sellerLat == null || sellerLng == null) {
    throw new ApiError(400, "userPincode, sellerLat and sellerLng are required");
  }

  // Geodecode user pincode via Nominatim
  let userLat, userLng;
  try {
    const results = await fetchNominatim(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(userPincode + ', India')}&email=contact@onlinenursery.in&limit=1`
    );
    if (!results || results.length === 0) {
      // Fallback to flat ₹80 if pincode lookup fails
      return res.status(200).json(new ApiResponse(200, { fee: 80, distance: null, fallback: true }, "Pincode not found, using fallback fee"));
    }
    userLat = parseFloat(results[0].lat);
    userLng = parseFloat(results[0].lon);
  } catch (err) {
    return res.status(200).json(new ApiResponse(200, { fee: 80, distance: null, fallback: true }, "Location service unavailable, using fallback fee"));
  }

  const distanceKm = haversineKm(userLat, userLng, parseFloat(sellerLat), parseFloat(sellerLng));
  const fee = feeFromDistance(distanceKm);

  return res.status(200).json(
    new ApiResponse(200, { fee, distanceKm: Math.round(distanceKm), fallback: false }, "Delivery fee calculated")
  );
});

module.exports = {
  reverseGeocode,
  searchLocation,
  calculateDeliveryFee
};
