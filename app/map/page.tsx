"use client";

import { useState, useEffect, useRef } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import {
  MapPin,
  Hospital,
  ShoppingBag,
  Navigation,
  Search,
  Filter,
  Phone,
  ExternalLink,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface Place {
  id: string;
  name: string;
  address: string;
  phone?: string;
  rating?: number;
  type: "hospital" | "pharmacy";
  lat: number;
  lng: number;
  website?: string;
}

export default function MapPage() {
  return (
    <ProtectedRoute>
      <MapContent />
    </ProtectedRoute>
  );
}

function MapContent() {
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [filter, setFilter] = useState<"all" | "hospital" | "pharmacy">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);

  // Type guard for Google Maps
  const isGoogleMapsLoaded = (): boolean => {
    return (
      typeof window !== "undefined" &&
      typeof (window as any).google !== "undefined" &&
      typeof (window as any).google.maps !== "undefined"
    );
  };

  // Initialize map and get user location
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check if Google Maps is loaded
    if (!isGoogleMapsLoaded()) {
      loadGoogleMapsScript();
      return;
    }

    initializeMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load Google Maps script
  const loadGoogleMapsScript = () => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      // Wait a bit for Google Maps to fully initialize
      setTimeout(() => {
        initializeMap();
      }, 100);
    };
    script.onerror = () => {
      setError(
        "Failed to load Google Maps. Please check your API key in .env.local (NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)."
      );
      setIsLoading(false);
    };
    document.head.appendChild(script);
  };

  // Initialize map
  const initializeMap = () => {
    if (!mapRef.current || !isGoogleMapsLoaded()) return;

    // Default location (can be changed to user's location)
    const defaultLocation = { lat: 13.050805, lng: 77.717672 }; // Bengaluru

    const mapInstance = new google.maps.Map(mapRef.current, {
      center: defaultLocation,
      zoom: 13,
      mapTypeControl: true,
      streetViewControl: true,
      fullscreenControl: true,
    });

    setMap(mapInstance);

    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(location);
          mapInstance.setCenter(location);

          // Add user location marker
          if (userMarkerRef.current) {
            userMarkerRef.current.setMap(null);
          }

          userMarkerRef.current = new google.maps.Marker({
            position: location,
            map: mapInstance,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: "#4285F4",
              fillOpacity: 1,
              strokeColor: "#FFFFFF",
              strokeWeight: 2,
            },
            title: "Your Location",
          });

          // Search for nearby places
          searchNearbyPlaces(location, mapInstance);
        },
        () => {
          // If geolocation fails, use default location
          setUserLocation(defaultLocation);
          searchNearbyPlaces(defaultLocation, mapInstance);
        }
      );
    } else {
      setUserLocation(defaultLocation);
      searchNearbyPlaces(defaultLocation, mapInstance);
    }
  };

  // Search for nearby hospitals and pharmacies
  const searchNearbyPlaces = (
    location: { lat: number; lng: number },
    mapInstance: google.maps.Map
  ) => {
    if (!isGoogleMapsLoaded() || !google.maps.places) {
      // Fallback: Use sample data if Places API is not available
      setSamplePlaces(location, mapInstance);
      setIsLoading(false);
      return;
    }

    const placesService = new google.maps.places.PlacesService(mapInstance);
    const allPlaces: Place[] = [];

    // Search for hospitals
    const hospitalRequest: google.maps.places.PlaceSearchRequest = {
      location: new google.maps.LatLng(location.lat, location.lng),
      radius: 5000, // 5km radius
      type: "hospital",
    };

    placesService.nearbySearch(
      hospitalRequest,
      (
        results: google.maps.places.PlaceResult[] | null,
        status: google.maps.places.PlacesServiceStatus
      ) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          const hospitalPlaces = results.map(
            (place: google.maps.places.PlaceResult) => ({
              id: place.place_id || Math.random().toString(),
              name: place.name || "Hospital",
              address:
                place.vicinity ||
                place.formatted_address ||
                "Address not available",
              rating: place.rating,
              type: "hospital" as const,
              lat: place.geometry?.location?.lat() || 0,
              lng: place.geometry?.location?.lng() || 0,
              phone: place.formatted_phone_number,
              website: place.website,
            })
          );

          allPlaces.push(...hospitalPlaces);

          // Search for pharmacies
          const pharmacyRequest: google.maps.places.PlaceSearchRequest = {
            location: new google.maps.LatLng(location.lat, location.lng),
            radius: 5000,
            type: "pharmacy",
          };

          placesService.nearbySearch(
            pharmacyRequest,
            (
              pharmacyResults: google.maps.places.PlaceResult[] | null,
              pharmacyStatus: google.maps.places.PlacesServiceStatus
            ) => {
              if (
                pharmacyStatus === google.maps.places.PlacesServiceStatus.OK &&
                pharmacyResults
              ) {
                const pharmacyPlaces = pharmacyResults.map(
                  (place: google.maps.places.PlaceResult) => ({
                    id: place.place_id || Math.random().toString(),
                    name: place.name || "Pharmacy",
                    address:
                      place.vicinity ||
                      place.formatted_address ||
                      "Address not available",
                    rating: place.rating,
                    type: "pharmacy" as const,
                    lat: place.geometry?.location?.lat() || 0,
                    lng: place.geometry?.location?.lng() || 0,
                    phone: place.formatted_phone_number,
                    website: place.website,
                  })
                );

                allPlaces.push(...pharmacyPlaces);
                setPlaces(allPlaces);
                addMarkersToMap(allPlaces, mapInstance);
                setIsLoading(false);
              } else {
                setPlaces(allPlaces);
                addMarkersToMap(allPlaces, mapInstance);
                setIsLoading(false);
              }
            }
          );
        } else {
          // If Places API fails, use sample data
          setSamplePlaces(location, mapInstance);
          setIsLoading(false);
        }
      }
    );
  };

  // Add markers to map
  const addMarkersToMap = (places: Place[], mapInstance: google.maps.Map) => {
    if (!isGoogleMapsLoaded()) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    places.forEach((place) => {
      const marker = new google.maps.Marker({
        position: { lat: place.lat, lng: place.lng },
        map: mapInstance,
        icon: {
          url:
            place.type === "hospital"
              ? "data:image/svg+xml;charset=UTF-8," +
                encodeURIComponent(`
              <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="14" fill="#EF4444" stroke="#FFFFFF" stroke-width="2"/>
                <path d="M16 8v16M8 16h16" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
              </svg>
            `)
              : "data:image/svg+xml;charset=UTF-8," +
                encodeURIComponent(`
              <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="14" fill="#10B981" stroke="#FFFFFF" stroke-width="2"/>
                <path d="M12 16l4 4 8-8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            `),
          scaledSize: new google.maps.Size(32, 32),
          anchor: new google.maps.Point(16, 16),
        },
        title: place.name,
      });

      marker.addListener("click", () => {
        setSelectedPlace(place);
        mapInstance.setCenter({ lat: place.lat, lng: place.lng });
        mapInstance.setZoom(16);
      });

      markersRef.current.push(marker);
    });
  };

  // Set sample places (fallback when API is not available)
  const setSamplePlaces = (
    location: { lat: number; lng: number },
    mapInstance: google.maps.Map
  ) => {
    const samplePlaces: Place[] = [
      {
        id: "1",
        name: "City General Hospital",
        address: "123 Medical Center Dr",
        phone: "+1-555-0100",
        rating: 4.5,
        type: "hospital",
        lat: location.lat + 0.01,
        lng: location.lng + 0.01,
      },
      {
        id: "2",
        name: "Community Health Clinic",
        address: "456 Health Ave",
        phone: "+1-555-0101",
        rating: 4.3,
        type: "hospital",
        lat: location.lat - 0.008,
        lng: location.lng + 0.012,
      },
      {
        id: "3",
        name: "MedCare Pharmacy",
        address: "789 Pharmacy St",
        phone: "+1-555-0200",
        rating: 4.7,
        type: "pharmacy",
        lat: location.lat + 0.005,
        lng: location.lng - 0.008,
      },
      {
        id: "4",
        name: "Health Plus Pharmacy",
        address: "321 Wellness Blvd",
        phone: "+1-555-0201",
        rating: 4.6,
        type: "pharmacy",
        lat: location.lat - 0.01,
        lng: location.lng - 0.01,
      },
      {
        id: "5",
        name: "Regional Medical Center",
        address: "654 Hospital Way",
        phone: "+1-555-0102",
        rating: 4.8,
        type: "hospital",
        lat: location.lat + 0.015,
        lng: location.lng - 0.005,
      },
    ];

    setPlaces(samplePlaces);
    addMarkersToMap(samplePlaces, mapInstance);
  };

  // Filter places
  const filteredPlaces = places.filter((place) => {
    if (filter === "all") return true;
    return place.type === filter;
  });

  // Center map on place
  const centerOnPlace = (place: Place) => {
    if (map) {
      map.setCenter({ lat: place.lat, lng: place.lng });
      map.setZoom(16);
      setSelectedPlace(place);
    }
  };

  // Get directions
  const getDirections = (place: Place) => {
    if (userLocation) {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${place.lat},${place.lng}`;
      window.open(url, "_blank");
    } else {
      const url = `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;
      window.open(url, "_blank");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Navbar />

      <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)]">
        {/* Map Container */}
        <div className="flex-1 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-white bg-opacity-90 z-10 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="h-12 w-12 text-indigo-600 animate-spin mx-auto mb-4" />
                <p className="text-gray-600">
                  Loading map and nearby places...
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute top-4 left-4 right-4 z-20 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2 shadow-lg">
              <AlertCircle className="h-5 w-5" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div ref={mapRef} className="w-full h-full" />

          {/* Filter Buttons Overlay */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-lg shadow-lg transition-colors flex items-center gap-2 ${
                filter === "all"
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">All</span>
            </button>
            <button
              onClick={() => setFilter("hospital")}
              className={`px-4 py-2 rounded-lg shadow-lg transition-colors flex items-center gap-2 ${
                filter === "hospital"
                  ? "bg-red-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Hospital className="h-4 w-4" />
              <span className="text-sm font-medium">Hospitals</span>
            </button>
            <button
              onClick={() => setFilter("pharmacy")}
              className={`px-4 py-2 rounded-lg shadow-lg transition-colors flex items-center gap-2 ${
                filter === "pharmacy"
                  ? "bg-green-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="text-sm font-medium">Pharmacies</span>
            </button>
          </div>
        </div>

        {/* Sidebar with Places List */}
        <div className="w-full lg:w-96 bg-white shadow-xl overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Nearby Places
            </h2>
            <p className="text-sm text-gray-600">
              {filteredPlaces.length}{" "}
              {filter === "all"
                ? "places"
                : filter === "hospital"
                ? "hospitals"
                : "pharmacies"}{" "}
              found
            </p>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredPlaces.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>No places found. Try adjusting your filters.</p>
              </div>
            ) : (
              filteredPlaces.map((place) => (
                <div
                  key={place.id}
                  className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                    selectedPlace?.id === place.id
                      ? "bg-indigo-50 border-l-4 border-indigo-600"
                      : ""
                  }`}
                  onClick={() => centerOnPlace(place)}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        place.type === "hospital"
                          ? "bg-red-100 text-red-600"
                          : "bg-green-100 text-green-600"
                      }`}
                    >
                      {place.type === "hospital" ? (
                        <Hospital className="h-5 w-5" />
                      ) : (
                        <ShoppingBag className="h-5 w-5" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 mb-1 truncate">
                        {place.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {place.address}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                        {place.rating && (
                          <div className="flex items-center gap-1">
                            <span className="font-semibold text-yellow-600">
                              ★ {place.rating}
                            </span>
                          </div>
                        )}
                        <span className="capitalize">{place.type}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {place.phone && (
                          <a
                            href={`tel:${place.phone}`}
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors text-sm"
                          >
                            <Phone className="h-3 w-3" />
                            <span>Call</span>
                          </a>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            getDirections(place);
                          }}
                          className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm"
                        >
                          <Navigation className="h-3 w-3" />
                          <span>Directions</span>
                        </button>
                        {place.website && (
                          <a
                            href={place.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>Website</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Google Maps types are provided by @types/google.maps
