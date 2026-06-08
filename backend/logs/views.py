import logging
from datetime import timedelta

from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import DriverDutyLog
from .serializers import DriverDutyLogSerializer
from .utils import calculate_cycle_hours, CYCLE_DAYS

logger = logging.getLogger(__name__)


class DriverDutyLogView(APIView):
    """
    POST /api/duty-logs/
        Create a new duty log entry for a driver.
        duration_hours is calculated automatically from start_time and end_time.

    GET /api/duty-logs/?driver_email=<email>
        Return all duty logs for a driver, ordered by most recent first.
        Optionally filter by ?days=N to get only the last N days (default: all).
    """

    def post(self, request):
        serializer = DriverDutyLogSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"error": "bad_request", "detail": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )
        log = serializer.save()
        logger.info(
            "DriverDutyLog created: driver=%s status=%s duration=%.4fh",
            log.driver_email, log.status, log.duration_hours,
        )
        return Response(
            DriverDutyLogSerializer(log).data,
            status=status.HTTP_201_CREATED,
        )

    def get(self, request):
        driver_email = request.query_params.get("driver_email", "").strip()
        if not driver_email:
            return Response(
                {"error": "bad_request", "detail": "driver_email query parameter is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        queryset = DriverDutyLog.objects.filter(driver_email=driver_email)

        days = request.query_params.get("days")
        if days:
            try:
                days = int(days)
                if days < 1:
                    raise ValueError
            except ValueError:
                return Response(
                    {"error": "bad_request", "detail": "days must be a positive integer."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            since = timezone.now() - timedelta(days=days)
            queryset = queryset.filter(start_time__gte=since)

        serializer = DriverDutyLogSerializer(queryset, many=True)
        return Response(
            {
                "driver_email": driver_email,
                "count": queryset.count(),
                "results": serializer.data,
            },
            status=status.HTTP_200_OK,
        )


class CloseActiveDutyLogView(APIView):
    """
    PATCH /api/duty-logs/<id>/close/

    Closes an active duty log by setting end_time = now.
    duration_hours is recalculated automatically via model.save().
    Used by the One-Tap Duty Tracker when the driver switches status.
    """

    def patch(self, request, log_id):
        try:
            log = DriverDutyLog.objects.get(pk=log_id)
        except DriverDutyLog.DoesNotExist:
            return Response(
                {"error": "not_found", "detail": "Duty log not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if log.end_time <= log.start_time:
            # Already closed or invalid — just return it as-is
            return Response(DriverDutyLogSerializer(log).data, status=status.HTTP_200_OK)

        now = timezone.now()
        # Guard: end_time must be after start_time
        if now <= log.start_time:
            now = log.start_time + timedelta(seconds=1)

        log.end_time = now
        log.save()  # duration_hours recalculated in model.save()

        logger.info(
            "DriverDutyLog closed: id=%d driver=%s status=%s duration=%.4fh",
            log.id, log.driver_email, log.status, log.duration_hours,
        )
        return Response(DriverDutyLogSerializer(log).data, status=status.HTTP_200_OK)


class CycleSummaryView(APIView):
    """
    GET /api/duty-logs/cycle-summary/?driver_email=<email>

    Calculates the driver's HOS 70h/8-day cycle usage from DriverDutyLog.
    Only DRIVING and ON_DUTY_NOT_DRIVING count toward cycle hours.
    """

    def get(self, request):
        driver_email = request.query_params.get("driver_email", "").strip()
        if not driver_email:
            return Response(
                {"error": "bad_request", "detail": "driver_email query parameter is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cycle = calculate_cycle_hours(driver_email)

        logger.info(
            "CycleSummary: driver=%s used=%.2fh remaining=%.2fh can_plan=%s",
            driver_email,
            cycle["total_cycle_hours_used"],
            cycle["cycle_hours_remaining"],
            cycle["can_plan_trip"],
        )

        return Response(
            {
                "driver_email":           driver_email,
                "window_days":            CYCLE_DAYS,
                "window_start":           cycle["window_start"].isoformat(),
                "window_end":             cycle["window_end"].isoformat(),
                "total_cycle_hours_used": cycle["total_cycle_hours_used"],
                "cycle_limit":            cycle["cycle_limit"],
                "cycle_hours_remaining":  cycle["cycle_hours_remaining"],
                "can_plan_trip":          cycle["can_plan_trip"],
                "log_count":              cycle["log_count"],
                "any_logs_count":         cycle["any_logs_count"],
                "has_recent_logs":        cycle["has_recent_logs"],
            },
            status=status.HTTP_200_OK,
        )
