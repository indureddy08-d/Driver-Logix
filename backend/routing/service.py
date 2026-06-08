"""
RoutingService — the only entry point for route resolution.

Responsibilities:
  1. Select the configured provider (ORS or fallback)
  2. Call the provider
  3. If the live provider fails, transparently fall back and log a warning
  4. Return a normalised RouteResult

Nothing outside this module needs to know which provider is active.
"""
from __future__ import annotations

import logging
from django.conf import settings
from .providers.base import BaseRouteProvider, RouteResult, RouteProviderError
from .providers.fallback import FallbackProvider

logger = logging.getLogger(__name__)


_provider: BaseRouteProvider | None = None


def _build_provider() -> BaseRouteProvider:
    """
    Build the routing provider from current Django settings.
    Called once at first use — no lru_cache so a server restart always
    picks up the latest ORS_API_KEY from .env.
    """
    api_key = getattr(settings, "ORS_API_KEY", "").strip()

    if api_key:
        from .providers.openrouteservice import OpenRouteServiceProvider
        logger.info("Routing: using OpenRouteService provider (key length=%d)", len(api_key))
        return OpenRouteServiceProvider(api_key=api_key)

    logger.warning(
        "Routing: ORS_API_KEY not set — using fallback lookup table. "
        "Set ORS_API_KEY in .env for live routing data."
    )
    return FallbackProvider()


def get_route(origin: str, waypoints: list[str] | None = None, destination: str = "") -> RouteResult:
    """
    Resolve a route. Builds the provider on first call, then reuses it.
    Falls back to the lookup table if the primary provider fails.
    """
    global _provider
    if _provider is None:
        _provider = _build_provider()

    wps = waypoints or []
    fallback = FallbackProvider()

    try:
        return _provider.get_route(origin, wps, destination)
    except RouteProviderError as exc:
        err_msg = str(exc)
        # Location-not-found errors must surface to the user — silently
        # falling back would produce a route to the wrong place entirely.
        if "Could not find location" in err_msg:
            raise
        logger.warning(
            "Primary routing provider failed (%s) for %s \u2192 %s. Error: %s",
            type(_provider).__name__, origin, destination, exc,
        )
        return fallback.get_route(origin, wps, destination)
