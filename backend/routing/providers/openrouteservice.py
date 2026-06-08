"""
OpenRouteService provider.

Free tier: 2,000 requests/day, no credit card required.
Sign up at https://openrouteservice.org/dev/#/signup to get an API key.

Docs: https://openrouteservice.org/dev/#/api-docs/geocode/search/get
      https://openrouteservice.org/dev/#/api-docs/v2/directions/{profile}/get
"""
from __future__ import annotations

import logging
from typing import Any

import requests

from .base import (
    BaseRouteProvider, Coordinate, RouteLeg, RouteResult, RouteProviderError,
)

logger = logging.getLogger(__name__)

_GEOCODE_URL   = "https://api.openrouteservice.org/geocode/search"
_DIRECTIONS_URL = "https://api.openrouteservice.org/v2/directions/driving-car"
_METERS_PER_MILE = 1609.344
_SECONDS_PER_HOUR = 3600.0
_REQUEST_TIMEOUT = 10  # seconds — never block the request thread indefinitely


class OpenRouteServiceProvider(BaseRouteProvider):
    """
    Wraps the OpenRouteService Directions + Geocoding APIs.

    The client is intentionally thin — it only handles HTTP, auth headers,
    and response parsing. All business decisions live in RoutingService.
    """

    def __init__(self, api_key: str) -> None:
        if not api_key:
            raise ValueError("OpenRouteService API key is required.")
        self._api_key = api_key
        self._session = requests.Session()
        self._session.headers.update({
            "Authorization": api_key,
            "Accept": "application/json",
            "Content-Type": "application/json",
            "api_key": api_key,
        })

    # ── Public interface ──────────────────────────────────────────────────────

    def get_route(
        self,
        origin: str,
        waypoints: list[str],
        destination: str,
    ) -> RouteResult:
        all_locations = [origin] + waypoints + [destination]
        coordinates   = [self._geocode(loc) for loc in all_locations]
        # Replace raw 'lat,lng' strings with human-readable names for labels
        display_labels = [self._display_label(loc) for loc in all_locations]
        return self._directions(display_labels, coordinates)

    # ── Private helpers ───────────────────────────────────────────────────────

    def _display_label(self, location: str) -> str:
        """
        Return a human-readable label for a location string.
        If it's a raw 'lat,lng' coordinate, reverse-geocode it to a place name.
        Otherwise return the original string as-is.
        """
        import re
        coord_match = re.match(
            r'^\s*(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$',
            location.strip()
        )
        if not coord_match:
            return location  # already a place name

        lat = float(coord_match.group(1))
        lng = float(coord_match.group(2))

        try:
            resp = self._session.get(
                "https://nominatim.openstreetmap.org/reverse",
                params={"lat": lat, "lon": lng, "format": "json", "accept-language": "en", "zoom": 10},
                headers={"User-Agent": "DriveLogixAI/1.0"},
                timeout=5,
            )
            resp.raise_for_status()
            data = resp.json()
            addr = data.get("address", {})
            # Always resolve to city level — never suburb/area
            city = (
                addr.get("city") or addr.get("town") or
                addr.get("municipality") or addr.get("district") or
                addr.get("county") or ""
            )
            state = addr.get("state", "")
            if city and state:
                return f"{city}, {state}"
            if city:
                return city
            # Fallback: first 2 parts of display_name
            display = data.get("display_name", "")
            if display:
                parts = [p.strip() for p in display.split(",") if p.strip()]
                if len(parts) >= 2:
                    return f"{parts[0]}, {parts[1]}"
                return parts[0] if parts else ""
        except Exception:
            pass

        # Last resort: show as "Near lat, lng"
        return f"Near {lat:.4f}, {lng:.4f}"

    def _geocode(self, location: str) -> list[float]:
        """
        Resolve a plain-text location to [lng, lat] for the ORS API.

        If the location is already in 'lat,lng' format (from GPS/map picker),
        return the coordinates directly without any API call.
        Otherwise use the multi-attempt geocoding strategy.
        """
        # ── Direct coordinates: 'lat,lng' e.g. '15.364700,75.123456' ──
        import re
        coord_match = re.match(
            r'^\s*(-?\d{1,3}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$',
            location.strip()
        )
        if coord_match:
            lat = float(coord_match.group(1))
            lng = float(coord_match.group(2))
            logger.debug("Using direct coordinates for '%s': [%s, %s]", location, lng, lat)
            return [lng, lat]  # ORS expects [lng, lat]

        def _strip_area_prefix(loc: str) -> str:
            """
            Remove a leading area/locality prefix before the main city name.
            e.g. 'MK Hubballi, Karnataka' -> 'Hubballi, Karnataka'
                 'Sector 18 Gurugram, Haryana' -> 'Gurugram, Haryana'
            Heuristic: if the first comma-segment has 2+ words, drop the first word.
            """
            parts = loc.split(",")
            first = parts[0].strip().split()
            if len(first) >= 2:
                # Drop the first word (area prefix), keep rest
                simplified_first = " ".join(first[1:])
                return ", ".join([simplified_first] + parts[1:])
            return loc

        stripped = _strip_area_prefix(location)

        attempts = [
            # Attempt 1: India-scoped, original text
            {"text": location,              "size": 1, "boundary.country": "IND"},
            # Attempt 2: append ', India', India-scoped
            {"text": f"{location}, India",  "size": 1, "boundary.country": "IND"},
            # Attempt 3: strip area prefix, India-scoped
            {"text": stripped,              "size": 1, "boundary.country": "IND"},
            # Attempt 4: stripped + ', India', India-scoped
            {"text": f"{stripped}, India",  "size": 1, "boundary.country": "IND"},
            # Attempt 5: global search (handles non-Indian locations)
            {"text": location,              "size": 1},
        ]

        # Deduplicate attempts (e.g. if stripping changed nothing)
        seen, unique_attempts = set(), []
        for a in attempts:
            key = a["text"]
            if key not in seen:
                seen.add(key)
                unique_attempts.append(a)

        for params in unique_attempts:
            try:
                resp = self._session.get(
                    _GEOCODE_URL,
                    params=params,
                    timeout=_REQUEST_TIMEOUT,
                )
                resp.raise_for_status()
            except requests.Timeout:
                raise RouteProviderError(f"Geocoding timed out for '{location}'.")
            except requests.RequestException as exc:
                raise RouteProviderError(f"Geocoding failed for '{location}': {exc}") from exc

            features = resp.json().get("features", [])
            if not features:
                continue

            props  = features[0].get("properties", {})
            layer  = props.get("layer", "")
            label  = props.get("label", location)
            coords = features[0]["geometry"]["coordinates"]

            # Reject country/continent-level results — these are useless centroids
            # returned when ORS can't find the actual place (e.g. typo in city name).
            _BAD_LAYERS = {"country", "continent", "empire", "dependency", "macroregion"}
            if layer in _BAD_LAYERS:
                logger.warning(
                    "Geocode '%s' matched layer='%s' (label='%s') — too coarse, skipping.",
                    location, layer, label,
                )
                continue

            logger.debug("Geocoded '%s' -> '%s' %s", location, label, coords)
            return coords  # [lng, lat]

        raise RouteProviderError(
            f"Could not find location: '{location}'. "
            f"Please check the spelling and try a more specific name "
            f"(e.g. 'Bengaluru, Karnataka' instead of 'Benglore')."
        )

    def _directions(
        self,
        labels: list[str],
        coordinates: list[list[float]],
    ) -> RouteResult:
        """Call the ORS Directions API and parse the response into RouteResult."""
        # ORS always returns distance in metres in the response body.
        # The 'units' key in the POST body is NOT supported by the v2 endpoint.
        # We convert metres → miles ourselves in _parse_directions.
        payload: dict[str, Any] = {
            "coordinates": coordinates,
            "instructions": True,   # required — ORS omits segments[] when False
            "geometry": True,
            "geometry_simplify": False,
        }

        try:
            resp = self._session.post(
                _DIRECTIONS_URL,
                json=payload,
                timeout=_REQUEST_TIMEOUT,
            )
            resp.raise_for_status()
        except requests.Timeout:
            raise RouteProviderError("Directions request timed out.")
        except requests.HTTPError as exc:
            try:
                detail = exc.response.json().get("error", {}).get("message", str(exc))
            except Exception:
                detail = str(exc)
            raise RouteProviderError(f"Directions API error: {detail}") from exc
        except requests.RequestException as exc:
            raise RouteProviderError(f"Directions request failed: {exc}") from exc

        return self._parse_directions(resp.json(), labels, coordinates)

    def _parse_directions(
        self,
        data: dict,
        labels: list[str],
        raw_coords: list[list[float]],
    ) -> RouteResult:
        routes = data.get("routes", [])
        if not routes:
            raise RouteProviderError("ORS returned no routes for this request.")

        route = routes[0]
        summary = route["summary"]

        # ORS returns distance in metres — convert to miles
        total_miles = summary["distance"] / _METERS_PER_MILE
        total_hours = summary["duration"] / _SECONDS_PER_HOUR

        # Decode the full route geometry (ORS returns encoded polyline by default)
        all_coords: list[Coordinate] = []
        geometry = route.get("geometry")
        if isinstance(geometry, str):
            all_coords = _decode_polyline(geometry)
        elif isinstance(geometry, dict):
            all_coords = [
                Coordinate(lat=c[1], lng=c[0])
                for c in geometry.get("coordinates", [])
            ]

        # Build per-leg breakdown using way_points indices into all_coords
        legs: list[RouteLeg] = []
        ors_segments = route.get("segments", [])
        way_points = route.get("way_points", [])  # e.g. [0, 142, 387] — indices into all_coords

        for i, seg in enumerate(ors_segments):
            from_label = labels[i] if i < len(labels) else f"Waypoint {i}"
            to_label   = labels[i + 1] if (i + 1) < len(labels) else labels[-1]

            # ORS segment distance is also in metres
            leg_miles = seg["distance"] / _METERS_PER_MILE
            leg_hours = seg["duration"] / _SECONDS_PER_HOUR

            # Slice the coordinates that belong to this leg
            leg_coords: list[Coordinate] = []
            if all_coords and len(way_points) >= i + 2:
                start_idx = way_points[i]
                end_idx   = way_points[i + 1] + 1
                leg_coords = all_coords[start_idx:end_idx]

            legs.append(RouteLeg(
                from_label=from_label,
                to_label=to_label,
                distance_miles=round(leg_miles, 1),
                duration_hours=round(leg_hours, 3),
                coordinates=leg_coords,
            ))

        return RouteResult(
            total_distance_miles=round(total_miles, 1),
            total_duration_hours=round(total_hours, 3),
            legs=legs,
            provider="openrouteservice",
        )


# ── Encoded polyline decoder ──────────────────────────────────────────────────

def _decode_polyline(encoded: str) -> list[Coordinate]:
    """
    Decode a Google-style encoded polyline string into a list of Coordinates.
    ORS uses precision=5 (the standard) by default.
    """
    coords: list[Coordinate] = []
    index = 0
    length = len(encoded)
    lat = 0
    lng = 0

    while index < length:
        # Decode latitude
        result, shift = 0, 0
        while True:
            b = ord(encoded[index]) - 63
            index += 1
            result |= (b & 0x1F) << shift
            shift += 5
            if b < 0x20:
                break
        dlat = ~(result >> 1) if (result & 1) else (result >> 1)
        lat += dlat

        # Decode longitude
        result, shift = 0, 0
        while True:
            b = ord(encoded[index]) - 63
            index += 1
            result |= (b & 0x1F) << shift
            shift += 5
            if b < 0x20:
                break
        dlng = ~(result >> 1) if (result & 1) else (result >> 1)
        lng += dlng

        coords.append(Coordinate(lat=lat / 1e5, lng=lng / 1e5))

    return coords
