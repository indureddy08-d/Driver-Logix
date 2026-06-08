from rest_framework import serializers
from .models import ELDLog, DriverDutyLog


class ELDLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ELDLog
        fields = [
            "id", "log_date", "day_number",
            "driving_hours", "on_duty_not_driving_hours",
            "sleeper_berth_hours", "off_duty_hours",
            "total_miles", "timeline", "remarks",
        ]


class DriverDutyLogSerializer(serializers.ModelSerializer):
    # duration_hours is read-only — always calculated from start/end times
    duration_hours = serializers.FloatField(read_only=True)

    class Meta:
        model = DriverDutyLog
        fields = [
            "id",
            "driver_email",
            "status",
            "start_time",
            "end_time",
            "duration_hours",
            "location",
            "remarks",
            "created_at",
        ]
        read_only_fields = ["id", "duration_hours", "created_at"]

    def validate(self, data):
        if data["end_time"] <= data["start_time"]:
            raise serializers.ValidationError(
                {"end_time": "end_time must be after start_time."}
            )
        return data
