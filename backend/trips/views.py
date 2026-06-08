import logging

from django.db import transaction
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Trip, TripStop
from .serializers import TripRequestSerializer, TripSerializer
from .planner import plan
from logs.models import ELDLog
from logs.utils import calculate_cycle_hours

logger = logging.getLogger(__name__)


@api_view(["GET"])
def health_check(request):
    return Response({"status": "ok", "message": "ELD Trip Planner API is running"})


class PlanTripView(APIView):
    """
    POST /api/trips/plan/

    Accepts trip inputs, runs the HOS planning engine, persists the
    full result, and returns it in a single response.

    Cycle hours safety:
      - If driver_email is provided, backend fetches actual cycle hours
        from DriverDutyLog and ignores current_cycle_used_hours entirely.
      - If driver_email is absent, current_cycle_used_hours is used as fallback.
      - If backend-calculated cycle_hours >= 70, returns 422 immediately.
    """

    def post(self, request):
        serializer = TripRequestSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"error": "bad_request", "detail": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )

        data = serializer.validated_data
        driver_email = data.get("driver_email", "").strip()

        # ── Cycle hours: backend-authoritative when driver_email is present ──
        if driver_email:
            cycle = calculate_cycle_hours(driver_email)
            cycle_used = cycle["total_cycle_hours_used"]

            logger.info(
                "PlanTrip cycle check: driver=%s used=%.2fh remaining=%.2fh logs=%d",
                driver_email, cycle_used, cycle["cycle_hours_remaining"], cycle["any_logs_count"],
            )

            if not cycle["has_recent_logs"]:
                return Response(
                    {
                        "error": "unprocessable_entity",
                        "detail": (
                            "No duty logs found for this driver in the last 8 days. "
                            "Please add duty logs before planning a trip."
                        ),
                    },
                    status=status.HTTP_422_UNPROCESSABLE_ENTITY,
                )

            if cycle_used >= 70.0:
                return Response(
                    {
                        "error": "unprocessable_entity",
                        "detail": (
                            "Driver has reached the 70-hour HOS cycle limit. "
                            "A 34-hour off-duty restart is required before planning a new trip."
                        ),
                    },
                    status=status.HTTP_422_UNPROCESSABLE_ENTITY,
                )
        else:
            # No driver_email — fall back to the frontend-supplied value
            cycle_used = data["current_cycle_used_hours"]
            logger.info(
                "PlanTrip: no driver_email provided, using frontend cycle_used=%.2f",
                cycle_used,
            )

        # Store the authoritative cycle value back so _persist uses it
        data["current_cycle_used_hours"] = cycle_used

        # ── Run the HOS planner ──────────────────────────────────────────────
        try:
            result = plan(
                current_location=data["current_location"],
                pickup_location=data["pickup_location"],
                dropoff_location=data["dropoff_location"],
                cycle_used=cycle_used,
                current_location_label=data.get("current_location_label") or None,
            )
        except ValueError as exc:
            logger.warning("HOS planning rejected: %s", exc)
            return Response(
                {"error": "unprocessable_entity", "detail": str(exc)},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )
        except Exception as exc:
            exc_str = str(exc)
            if "Could not find location" in exc_str:
                logger.warning("Location not found: %s", exc_str)
                return Response(
                    {"error": "unprocessable_entity", "detail": exc_str},
                    status=status.HTTP_422_UNPROCESSABLE_ENTITY,
                )
            logger.exception("Unexpected error during trip planning")
            return Response(
                {"error": "internal_server_error", "detail": "An unexpected error occurred."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        trip = self._persist(data, result)

        return Response(
            {
                "trip_id": trip.id,
                "summary": result["summary"],
                "stops": result["stops"],
                "route_instructions": result["route_instructions"],
                "eld_logs": result["eld_logs"],
                "warnings": result["warnings"],
                "assumptions": result["assumptions"],
                "route": result["route"],
                "driver_info": {
                    "driver_name":           data.get("driver_name", ""),
                    "carrier_name":          data.get("carrier_name", ""),
                    "main_office_address":   data.get("main_office_address", ""),
                    "vehicle_numbers":       data.get("vehicle_numbers", ""),
                    "co_driver_name":        data.get("co_driver_name", ""),
                    "shipper_and_commodity": data.get("shipper_and_commodity", ""),
                },
            },
            status=status.HTTP_201_CREATED,
        )

    @staticmethod
    def _persist(data: dict, result: dict) -> Trip:
        with transaction.atomic():
            trip = Trip.objects.create(
                current_location=data["current_location"],
                pickup_location=data["pickup_location"],
                dropoff_location=data["dropoff_location"],
                current_cycle_used_hours=data["current_cycle_used_hours"],
                total_distance_miles=result["summary"]["total_distance_miles"],
                estimated_total_hours=result["summary"]["estimated_total_hours"],
                driver_name=data.get("driver_name", ""),
                carrier_name=data.get("carrier_name", ""),
                main_office_address=data.get("main_office_address", ""),
                vehicle_numbers=data.get("vehicle_numbers", ""),
                co_driver_name=data.get("co_driver_name", ""),
                shipper_and_commodity=data.get("shipper_and_commodity", ""),
            )
            TripStop.objects.bulk_create([
                TripStop(trip=trip, **stop) for stop in result["stops"]
            ])
            ELDLog.objects.bulk_create([
                ELDLog(
                    trip=trip,
                    log_date=log["log_date"],
                    day_number=log["day_number"],
                    driving_hours=log["driving_hours"],
                    on_duty_not_driving_hours=log["on_duty_not_driving_hours"],
                    sleeper_berth_hours=log["sleeper_berth_hours"],
                    off_duty_hours=log["off_duty_hours"],
                    total_miles=log["total_miles"],
                    timeline=log["timeline"],
                    remarks=log["remarks"],
                )
                for log in result["eld_logs"]
            ])
        return trip


class TripDetailView(APIView):
    """GET /api/trips/<id>/"""

    def get(self, request, trip_id):
        try:
            trip = Trip.objects.prefetch_related("stops", "eld_logs").get(pk=trip_id)
        except Trip.DoesNotExist:
            return Response(
                {"error": "not_found", "detail": "Trip not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(TripSerializer(trip).data)


class TripListView(APIView):
    """GET /api/trips/"""

    def get(self, request):
        trips = Trip.objects.prefetch_related("stops", "eld_logs").all()[:20]
        return Response(TripSerializer(trips, many=True).data)
