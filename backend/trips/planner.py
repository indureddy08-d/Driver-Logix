"""
Trip Planning Orchestrator

Coordinates the three domain modules:
  routing    â†’ resolves distances
  compliance â†’ enforces HOS rules
  logs       â†’ generates ELD log sheets

Views call this module. Nothing in here touches the ORM  - 
persistence is the view's responsibility.
"""
from __future__ import annotations
import html
import logging
from dataclasses import dataclass

from routing.service import get_route as resolve_route

logger = logging.getLogger(__name__)
from compliance.hos_rules import (
    MAX_DRIVING_PER_SHIFT, MAX_ON_DUTY_PER_SHIFT, REQUIRED_OFF_DUTY,
    CYCLE_LIMIT, MANDATORY_BREAK_AFTER, MANDATORY_BREAK_DURATION,
    FUEL_INTERVAL_MILES, PICKUP_DURATION, DROPOFF_DURATION,
    AVG_SPEED_MPH, FUEL_STOP_DURATION, PRE_TRIP_DURATION,
)
from logs.generator import generate as generate_eld_logs
from trips.invariants import assert_plan_invariants, assert_cross_layer_consistency


def _sanitize(value: str) -> str:
    """Escape HTML special characters in a user-supplied location string for output only."""
    return html.escape(str(value).strip())


def plan(
    current_location: str,
    pickup_location: str,
    dropoff_location: str,
    cycle_used: float,
    current_location_label: str | None = None,
) -> dict:
    """
    Build a fully HOS-compliant trip plan.

    current_location_label: optional human-readable name for current_location
    when GPS coordinates are passed (e.g. 'Hubballi, Karnataka' instead of
    '15.361120,75.121994'). Used for display labels only  -  routing still uses
    the raw current_location value.
    """
    current_location  = str(current_location).strip()
    pickup_location   = str(pickup_location).strip()
    dropoff_location  = str(dropoff_location).strip()

    # Use the label for display if provided and non-empty, otherwise
    # check if current_location looks like raw coords and use a fallback
    import re as _re
    _is_coords = bool(_re.match(r'^-?\d{1,3}\.\d+,-?\d{1,3}\.\d+$', current_location.strip()))
    if current_location_label and str(current_location_label).strip():
        display_current = str(current_location_label).strip()
    elif _is_coords:
        # Raw coords with no label  -  use a generic fallback
        display_current = "Current Location"
    else:
        display_current = current_location

    if cycle_used >= CYCLE_LIMIT:
        used_display = int(cycle_used) if cycle_used == int(cycle_used) else cycle_used
        raise ValueError(
            f"This driver has used {used_display}h of the 70-hour/8-day cycle. "
            "A 34-hour restart is required before departure."
        )

    deadhead_route = resolve_route(current_location, [], pickup_location)
    loaded_route   = resolve_route(pickup_location,  [], dropoff_location)

    logger.info(
        "Route resolved: provider=%s from_cache=%s "
        "deadhead=%.1fmi(%d coords) loaded=%.1fmi(%d coords)",
        deadhead_route.provider,
        deadhead_route.from_cache or loaded_route.from_cache,
        deadhead_route.total_distance_miles,
        sum(len(l.coordinates) for l in deadhead_route.legs),
        loaded_route.total_distance_miles,
        sum(len(l.coordinates) for l in loaded_route.legs),
    )

    # Capture route legs for map rendering — included in the API response
    # Use all leg coordinates from each route (ORS returns one leg per segment)
    def _extract_coords(route_result):
        all_coords = []
        for leg in route_result.legs:
            all_coords.extend([{"lat": c.lat, "lng": c.lng} for c in leg.coordinates])
        return all_coords

    route_legs = [
        {
            "from_label":     display_current,
            "to_label":       pickup_location,
            "distance_miles": round(deadhead_route.total_distance_miles, 1),
            "duration_hours": round(deadhead_route.total_duration_hours, 3),
            "coordinates":    _extract_coords(deadhead_route),
        },
        {
            "from_label":     pickup_location,
            "to_label":       dropoff_location,
            "distance_miles": round(loaded_route.total_distance_miles, 1),
            "duration_hours": round(loaded_route.total_duration_hours, 3),
            "coordinates":    _extract_coords(loaded_route),
        },
    ]

    deadhead_miles = deadhead_route.total_distance_miles
    loaded_miles   = loaded_route.total_distance_miles
    total_miles    = deadhead_miles + loaded_miles

    # â”€â”€ Two duration sources  -  both exposed, neither hidden â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    # provider_duration_hours: real-world driving time from the routing API
    #   (ORS accounts for road types, speed limits, HGV restrictions).
    #   Used for display only  -  shown on the map tab and in the summary.
    #
    # planner_duration_hours: simulation time derived from miles / AVG_SPEED_MPH.
    #   Used for ALL HOS calculations  -  stop scheduling, cycle math, ELD logs.
    #   The HOS engine is a step-by-step simulation at a fixed speed; it cannot
    #   consume variable real-world durations without breaking the rule engine.
    #
    # Both are shown in the API response so the app is never contradictory.
    provider_duration_hours = round(
        deadhead_route.total_duration_hours + loaded_route.total_duration_hours, 2
    )

    stops, elapsed_hours = _build_stop_schedule(
        deadhead_miles, loaded_miles, total_miles,
        pickup_location, dropoff_location, cycle_used,
        current_location=current_location,
        display_current=display_current,
    )

    eld_logs = generate_eld_logs(stops, elapsed_hours)

    cycle_remaining = round(max(0.0, CYCLE_LIMIT - cycle_used - elapsed_hours), 2)
    warnings, assumptions = _build_warnings_and_assumptions(
        cycle_used=cycle_used,
        cycle_remaining=cycle_remaining,
        total_miles=total_miles,
        elapsed_hours=elapsed_hours,
        stops=stops,
        deadhead_provider=deadhead_route.provider,
        loaded_provider=loaded_route.provider,
        from_cache=deadhead_route.from_cache or loaded_route.from_cache,
    )

    summary = {
        "total_distance_miles": round(total_miles, 1),
        "deadhead_miles": round(deadhead_miles, 1),
        "loaded_miles": round(loaded_miles, 1),
        # Simulation duration  -  used for all HOS/cycle/ELD calculations (miles Ã· AVG_SPEED_MPH)
        "estimated_total_hours": round(elapsed_hours, 2),
        # Provider duration  -  real-world driving time from the routing API (display only)
        "provider_driving_hours": provider_duration_hours,
        "cycle_hours_used_after_trip": round(cycle_used + elapsed_hours, 2),
        "cycle_hours_remaining": cycle_remaining,
        "number_of_stops": len(stops),
        "number_of_days": len(eld_logs),
    }

    # â”€â”€ Invariant checks â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    # Validate structural correctness before returning or persisting anything.
    # Raises AssertionError if the engine produced inconsistent output  - 
    # this should never happen in production but catches regressions immediately.
    assert_plan_invariants(stops, eld_logs, summary)

    route_instructions = _build_instructions(
        display_current, pickup_location, dropoff_location,
        deadhead_miles, loaded_miles, stops,
    )

    # â”€â”€ Cross-layer consistency â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    # Verify that summary, stops, ELD logs, and route instructions all agree.
    assert_cross_layer_consistency(stops, eld_logs, summary, route_instructions)

    return {
        "summary": summary,
        "stops": stops,
        "route_instructions": route_instructions,
        "eld_logs": eld_logs,
        "warnings": warnings,
        "assumptions": assumptions,
        "route": {
            "legs": route_legs,
            "total_distance_miles": round(total_miles, 1),
            "total_duration_hours": round(provider_duration_hours, 3),
            "from_cache": deadhead_route.from_cache or loaded_route.from_cache,
            "provider": deadhead_route.provider,
        },
    }


# â”€â”€ Shift state dataclass â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

@dataclass
class _ShiftState:
    """
    Tracks all mutable HOS counters for the current shift.
    Using a dataclass instead of a plain dict gives us type safety
    and eliminates silent typo bugs on key names.
    """
    elapsed: float = 0.0           # total clock hours from trip start
    drive_today: float = 0.0       # driving hours in current 11h window
    on_duty_today: float = 0.0     # on-duty hours in current 14h window
    cycle: float = 0.0             # running 70h/8d total (initialised to cycle_used)
    miles_since_fuel: float = 0.0  # miles driven since last fuel stop
    miles_covered: float = 0.0     # total miles covered so far
    drive_since_break: float = 0.0 # driving hours since last qualifying break


# â”€â”€ Stop schedule builder â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

def _route_location_label(
    miles_covered: float, deadhead: float, total: float,
    current_location: str, pickup: str, dropoff: str,
) -> str:
    """Return a human-readable mid-route location label with HTML-escaped strings."""
    s_current = html.escape(current_location)
    s_pickup  = html.escape(pickup)
    s_dropoff = html.escape(dropoff)
    if miles_covered <= deadhead:
        origin = s_current if s_current else "Departure"
        return f"En route to {s_pickup} (~{round(miles_covered):,} mi from {origin})"
    loaded_covered = miles_covered - deadhead
    return f"En route to {s_dropoff} (~{round(loaded_covered):,} mi from {s_pickup})"


def _build_stop_schedule(
    deadhead: float, loaded: float, total: float,
    pickup: str, dropoff: str, cycle_used: float,
    current_location: str = "",
    display_current: str = "",
) -> tuple[list[dict], float]:
    """
    State-machine that walks the route mile by mile and inserts
    HOS-mandated stops exactly when a limit is reached.
    display_current is used for labels; current_location is used for routing.
    """
    # Use display_current for all human-readable labels
    label_current = display_current or current_location
    stops: list[dict] = []
    s = _ShiftState(cycle=cycle_used)
    fuel_stop_count = 0  # tracks ordinal for human-readable notes

    def add_stop(stop_type: str, location: str, duration: float, notes: str = "") -> None:
        stops.append({
            "stop_type": stop_type,
            "location_name": location,
            "arrival_hour": round(s.elapsed, 2),
            "duration_hours": duration,
            "cumulative_drive_hours": round(s.drive_today, 2),
            "cumulative_miles": round(s.miles_covered, 2),
            "notes": notes,
        })
        s.elapsed += duration

        if stop_type in ("pickup", "dropoff", "pre_trip"):
            # On-duty not driving  -  counts against 14h window and 70h cycle
            s.on_duty_today += duration
            s.cycle += duration

        elif stop_type == "fuel":
            # Fuel stop: on-duty not driving for 14h/cycle accounting.
            # Per our operational assumption, a fuel stop interrupts driving
            # and resets the 8-hour break accumulator  -  the driver is out of
            # the cab and not driving during this time.
            # (49 CFR 395.3 requires the break to be off-duty or sleeper berth
            # to satisfy the formal break rule, but for this simulation we treat
            # a fuel stop as a qualifying non-driving interruption consistent
            # with the project's stated assumptions.)
            s.on_duty_today += duration
            s.cycle += duration
            s.drive_since_break = 0.0  # fuel stop resets the break accumulator

        elif stop_type == "rest":
            # Mandatory 30-minute break (49 CFR 395.3(a)(3)(ii)).
            # Modeled as OFF_DUTY  -  it does NOT count against the 14-hour
            # on-duty window. The ELD generator maps "rest" â†’ OFF status.
            # drive_since_break is reset so the 8h accumulator restarts.
            s.drive_since_break = 0.0
            # Note: no on_duty_today increment  -  off-duty time is excluded
            # from the 14h window calculation.

        elif stop_type == "sleeper":
            # 10-hour sleeper berth resets the entire shift window.
            # Clears the 11h driving limit, 14h on-duty window, and
            # the 8h break accumulator for the next shift.
            s.drive_today = 0.0
            s.on_duty_today = 0.0
            s.drive_since_break = 0.0

    def _loc_label(miles_covered: float) -> str:
        return _route_location_label(
            miles_covered, deadhead, total,
            label_current, pickup, dropoff,
        )

    def drive(miles: float) -> None:
        nonlocal fuel_stop_count
        remaining = miles
        while remaining > 0.001:
            to_11h  = MAX_DRIVING_PER_SHIFT - s.drive_today
            to_14h  = MAX_ON_DUTY_PER_SHIFT - s.on_duty_today
            to_break = MANDATORY_BREAK_AFTER - s.drive_since_break
            to_cycle = CYCLE_LIMIT - s.cycle
            to_fuel  = FUEL_INTERVAL_MILES - s.miles_since_fuel

            max_drive_h = min(to_11h, to_14h, to_break, to_cycle)

            if max_drive_h <= 0.001:
                if to_cycle <= 0.001:
                    raise ValueError(
                        "The 70-hour/8-day cycle limit is reached before this trip can be completed. "
                        "A 34-hour restart is required before departure."
                    )
                if to_break <= 0.001:
                    add_stop(
                        "rest",
                        _loc_label(s.miles_covered),
                        MANDATORY_BREAK_DURATION,
                        "Mandatory 30-minute off-duty break  -  8-hour driving rule "
                        "(49 CFR 395.3(a)(3)(ii))",
                    )
                    continue

                add_stop(
                    "sleeper",
                    _loc_label(s.miles_covered),
                    REQUIRED_OFF_DUTY,
                    "Sleeper Berth (10h)  -  resets the 11h driving and 14h on-duty "
                    "windows for the next shift (49 CFR 395.3(a)(1))",
                )
                continue

            max_miles = max_drive_h * AVG_SPEED_MPH

            if to_fuel < min(remaining, max_miles):
                fuel_h = to_fuel / AVG_SPEED_MPH
                _advance(s, fuel_h, to_fuel)
                remaining -= to_fuel
                fuel_stop_count += 1
                ordinal = {1: "1st", 2: "2nd", 3: "3rd"}.get(fuel_stop_count, f"{fuel_stop_count}th")
                add_stop(
                    "fuel",
                    _loc_label(s.miles_covered),
                    FUEL_STOP_DURATION,
                    f"Fuel stop #{fuel_stop_count} ({ordinal})  -  "
                    f"required every {int(FUEL_INTERVAL_MILES):,} miles "
                    f"(at mile {round(s.miles_covered):,} of {round(total):,})",
                )
                s.miles_since_fuel = 0.0
                continue

            actual_miles = min(remaining, max_miles)
            actual_h = actual_miles / AVG_SPEED_MPH
            _advance(s, actual_h, actual_miles)
            remaining -= actual_miles

    # Pre-trip inspection  -  on-duty not driving, 15 minutes.
    # Standard practice before every dispatch. Counts against the 14h window.
    add_stop(
        "pre_trip", label_current or "Departure Point", PRE_TRIP_DURATION,
        "On-duty: pre-trip vehicle inspection (15 min)",
    )

    drive(deadhead)
    add_stop("pickup", pickup, PICKUP_DURATION, "On-duty: loading and paperwork (1 hour)")

    drive(loaded)
    add_stop("dropoff", dropoff, DROPOFF_DURATION, "On-duty: unloading and paperwork (1 hour)")

    return stops, s.elapsed


def _advance(s: _ShiftState, hours: float, miles: float) -> None:
    s.elapsed         += hours
    s.drive_today     += hours
    s.on_duty_today   += hours
    s.cycle           += hours
    s.miles_covered   += miles
    s.miles_since_fuel += miles
    s.drive_since_break += hours


def _mile_label(covered: float, total: float) -> str:
    pct = round(covered / total * 100) if total else 0
    return f"Mile Marker {round(covered):,} ({pct}% of route)"


# â”€â”€ Warnings & assumptions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

def _build_warnings_and_assumptions(
    cycle_used: float,
    cycle_remaining: float,
    total_miles: float,
    elapsed_hours: float,
    stops: list[dict],
    deadhead_provider: str,
    loaded_provider: str,
    from_cache: bool,
) -> tuple[list[dict], list[dict]]:
    warnings: list[dict] = []
    assumptions: list[dict] = []

    if cycle_remaining < 10:
        warnings.append({
            "code": "CYCLE_LOW",
            "message": (
                f"Only {cycle_remaining}h remain in the 70h/8-day cycle after this trip. "
                "Plan for a 34-hour restart before the next dispatch."
            ),
        })

    if from_cache:
        warnings.append({
            "code": "DISTANCE_ESTIMATED",
            "message": (
                "Route distances are estimated from a lookup table, not a live map API. "
                "Actual mileage may differ. Add ORS_API_KEY to .env for precise routing."
            ),
        })

    sleeper_count = sum(1 for s in stops if s["stop_type"] == "sleeper")
    if sleeper_count >= 3:
        warnings.append({
            "code": "MULTI_DAY_TRIP",
            "message": (
                f"This trip requires {sleeper_count} sleeper berth resets "
                f"and spans {sleeper_count + 1}+ driving days. "
                "Confirm driver availability and pre-book rest facilities."
            ),
        })

    fuel_stops = sum(1 for s in stops if s["stop_type"] == "fuel")
    if fuel_stops >= 3:
        warnings.append({
            "code": "HIGH_FUEL_STOPS",
            "message": (
                f"{fuel_stops} fuel stops required. "
                "Verify fuel card coverage along the route."
            ),
        })

    assumptions.extend([
        {"code": "DRIVER_TYPE",        "message": "Property-carrying driver (49 CFR Part 395)."},
        {"code": "CYCLE",              "message": "70-hour / 8-day cycle. No 34-hour restart applied."},
        {"code": "ADVERSE_CONDITIONS", "message": "No adverse driving conditions. No 2-hour extension applied."},
        {"code": "AVERAGE_SPEED",      "message": f"HOS simulation uses {AVG_SPEED_MPH} mph fixed speed. Real-world driving time from the routing provider is shown separately as 'provider_driving_hours'."},
        {"code": "PICKUP_DROPOFF",     "message": f"Pickup: {PICKUP_DURATION}h on-duty. Dropoff: {DROPOFF_DURATION}h on-duty."},
        {"code": "FUEL_INTERVAL",      "message": f"Fuel stop required at least every {int(FUEL_INTERVAL_MILES):,} miles."},
        {"code": "BREAK_MODEL",        "message": "30-min mandatory break modeled as off-duty (does not consume 14h window)."},
        {"code": "FUEL_BREAK_RESET",   "message": "Fuel stops reset the 8-hour break accumulator per project assumptions."},
        {"code": "SPLIT_SB",           "message": "Simple 10-hour sleeper berth reset used. Each sleeper stop is 10h and fully resets the 11h driving and 14h on-duty windows."},
        {"code": "ROUTING_PROVIDER",   "message": f"Distance source: {deadhead_provider} (deadhead), {loaded_provider} (loaded)."},
    ])

    return warnings, assumptions


# â”€â”€ Route instructions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

def _fmt(hours: float) -> str:
    """
    Convert a decimal elapsed-hour value to a human-readable string.

    For values under 24h: shows hours and minutes, e.g. "3h 32m".
    For values at or over 24h: shows the calendar day and time-of-day,
    e.g. "Day 2, 00:00" or "Day 2, 01:30". This makes route instructions
    unambiguous when events cross midnight  -  "24h" alone looks like a
    duration, not a day boundary.
    """
    total_minutes = round(hours * 60)
    if total_minutes < 24 * 60:
        h, m = divmod(total_minutes, 60)
        if h == 0:
            return f"{m}m"
        if m == 0:
            return f"{h}h"
        return f"{h}h {m}m"
    # Multi-day: show calendar day number and time-of-day
    day_number = total_minutes // (24 * 60) + 1
    minutes_into_day = total_minutes % (24 * 60)
    hh, mm = divmod(minutes_into_day, 60)
    return f"Day {day_number}, {hh:02d}:{mm:02d}"


def _build_instructions(
    current: str, pickup: str, dropoff: str,
    deadhead: float, loaded: float, stops: list[dict],
) -> list[dict]:
    steps: list[dict] = []
    n = 1

    has_pre_trip = any(s["stop_type"] == "pre_trip" for s in stops)
    if not has_pre_trip:
        steps.append(_depart_step(n, current, deadhead))
        n += 1

    for stop in stops:
        new_steps = _stop_to_steps(stop, n, current, pickup, dropoff, deadhead, loaded)
        n += len(new_steps)
        steps.extend(new_steps)

    return steps


def _depart_step(n: int, current: str, deadhead: float) -> dict:
    return {
        "step": n,
        "instruction": f"Depart {html.escape(current)}",
        "details": (
            f"Deadhead to pickup  -  {round(deadhead, 1):,} mi, "
            f"HOS sim drive: {_fmt(deadhead / AVG_SPEED_MPH)}."
        ),
    }


def _stop_to_steps(
    stop: dict, n: int,
    current: str, pickup: str, dropoff: str,
    deadhead: float, loaded: float,
) -> list[dict]:
    t = stop["stop_type"]
    if t in ("pre_trip", "pickup", "dropoff"):
        return _named_location_steps(stop, n, current, pickup, dropoff, deadhead, loaded)
    return _transit_stop_steps(stop, n)


def _named_location_steps(
    stop: dict, n: int,
    current: str, pickup: str, dropoff: str,
    deadhead: float, loaded: float,
) -> list[dict]:
    t        = stop["stop_type"]
    duration = stop["duration_hours"]
    depart   = stop["arrival_hour"] + duration
    s_current = html.escape(current)
    s_pickup  = html.escape(pickup)
    s_dropoff = html.escape(dropoff)

    if t == "pre_trip":
        return [
            {
                "step": n,
                "instruction": f"Pre-Trip Inspection  -  {s_current}",
                "details": f"On-duty: vehicle inspection ({_fmt(duration)}). Elapsed HOS time: {_fmt(depart)}.",
            },
            _depart_step(n + 1, s_current, deadhead),
        ]
    if t == "pickup":
        return [
            {
                "step": n,
                "instruction": f"Arrive at Pickup  -  {s_pickup}",
                "details": f"Loading and paperwork: {_fmt(PICKUP_DURATION)}. Elapsed HOS time: {_fmt(depart)}.",
            },
            {
                "step": n + 1,
                "instruction": f"Depart {s_pickup}  -  loaded",
                "details": f"Loaded run to dropoff  -  {round(loaded, 1):,} mi, HOS sim drive: {_fmt(loaded / AVG_SPEED_MPH)}.",
            },
        ]
    return [{
        "step": n,
        "instruction": f"Arrive at Dropoff  -  {s_dropoff}",
        "details": f"Unloading and paperwork: {_fmt(DROPOFF_DURATION)}. Total HOS trip time: {_fmt(depart)}.",
    }]


def _transit_stop_steps(stop: dict, n: int) -> list[dict]:
    t        = stop["stop_type"]
    arrival  = stop["arrival_hour"]
    duration = stop["duration_hours"]
    depart   = arrival + duration
    location = html.escape(stop["location_name"])

    if t == "rest":
        return [{
            "step": n,
            "instruction": "Mandatory 30-Minute Off-Duty Break",
            "details": f"{location}. Required after 8h cumulative driving (49 CFR 395.3). Elapsed: {_fmt(arrival)}  -  resume at {_fmt(depart)}.",
        }]
    if t == "sleeper":
        return [{
            "step": n,
            "instruction": "Sleeper Berth (10h)",
            "details": (
                f"{location}. 11h driving or 14h on-duty window exhausted  -  "
                f"10h rest resets both windows (49 CFR 395.3(a)(1)). "
                f"Elapsed: {_fmt(arrival)}  -  resume driving at {_fmt(depart)}."
            ),
        }]
    if t == "fuel":
        return [{
            "step": n,
            "instruction": f"Fuel Stop  -  {location}",
            "details": (
                f"At mile {round(stop['cumulative_miles']):,}  -  "
                f"required every {int(FUEL_INTERVAL_MILES):,} miles. "
                f"Duration: {_fmt(duration)}. Elapsed: {_fmt(arrival)}  -  resume at {_fmt(depart)}."
            ),
        }]
    return []
