"""
logs/utils.py — shared HOS cycle calculation helper.

Used by both CycleSummaryView and PlanTripView so the logic
is defined exactly once and never duplicated.
"""
from datetime import timedelta

from django.db.models import Sum
from django.utils import timezone

from .models import DriverDutyLog

CYCLE_LIMIT = 70.0   # hours
CYCLE_DAYS  = 8      # rolling window


def calculate_cycle_hours(driver_email: str) -> dict:
    """
    Calculate the 70h/8-day HOS cycle usage for a driver.

    Only DRIVING and ON_DUTY_NOT_DRIVING count toward cycle hours.
    OFF_DUTY and SLEEPER_BERTH are excluded per 49 CFR 395.3.

    Returns a dict with:
        total_cycle_hours_used  float
        cycle_hours_remaining   float
        cycle_limit             float  (always 70.0)
        can_plan_trip           bool
        log_count               int    — only DRIVING/ON_DUTY logs in window
        any_logs_count          int    — ALL duty logs in window (any status)
        has_recent_logs         bool   — True if any_logs_count > 0
        window_start            datetime
        window_end              datetime
    """
    cycle_statuses = {DriverDutyLog.DRIVING, DriverDutyLog.ON_DUTY_NOT_DRIVING}

    window_end   = timezone.now()
    window_start = window_end - timedelta(days=CYCLE_DAYS)

    # All logs in the window regardless of status — used for the no-logs check
    all_logs_in_window = DriverDutyLog.objects.filter(
        driver_email=driver_email,
        start_time__gte=window_start,
        start_time__lt=window_end,
    )
    any_logs_count = all_logs_in_window.count()

    # Only cycle-counting statuses for the hour sum
    cycle_logs = all_logs_in_window.filter(status__in=cycle_statuses)
    total = cycle_logs.aggregate(total=Sum("duration_hours"))["total"] or 0.0

    total_used      = round(min(total, CYCLE_LIMIT), 2)
    hours_remaining = round(max(CYCLE_LIMIT - total_used, 0.0), 2)

    return {
        "total_cycle_hours_used": total_used,
        "cycle_hours_remaining":  hours_remaining,
        "cycle_limit":            CYCLE_LIMIT,
        "can_plan_trip":          hours_remaining > 0 and any_logs_count > 0,
        "log_count":              cycle_logs.count(),
        "any_logs_count":         any_logs_count,
        "has_recent_logs":        any_logs_count > 0,
        "window_start":           window_start,
        "window_end":             window_end,
    }
