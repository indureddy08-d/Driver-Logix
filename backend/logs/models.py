from django.db import models


class ELDLog(models.Model):
    """
    One ELD log sheet per calendar day of a trip.
    Stores both the hour totals and the full 24-hour duty timeline
    so the frontend can render the grid without recalculating anything.
    """
    trip = models.ForeignKey(
        "trips.Trip",
        on_delete=models.CASCADE,
        related_name="eld_logs",
    )
    log_date = models.DateField()
    day_number = models.PositiveSmallIntegerField()

    # Hour totals — must sum to <= 24
    off_duty_hours = models.FloatField(default=0)
    sleeper_berth_hours = models.FloatField(default=0)
    driving_hours = models.FloatField(default=0)
    on_duty_not_driving_hours = models.FloatField(default=0)

    # Full timeline: [{status, label, start, end}, ...]
    # start/end are hours within the 24-hour day (0-24)
    timeline = models.JSONField(default=list)

    total_miles = models.FloatField(default=0)
    remarks = models.TextField(blank=True)

    class Meta:
        ordering = ["day_number"]
        verbose_name = "ELD Log"
        verbose_name_plural = "ELD Logs"

    def __str__(self):
        return f"Day {self.day_number} — {self.log_date}"


class DriverDutyLog(models.Model):
    """
    Records a single duty status period for a driver.
    Used to calculate cumulative cycle hours automatically,
    removing the need for drivers to manually enter cycle hours.
    """

    OFF_DUTY          = "OFF_DUTY"
    SLEEPER_BERTH     = "SLEEPER_BERTH"
    DRIVING           = "DRIVING"
    ON_DUTY_NOT_DRIVING = "ON_DUTY_NOT_DRIVING"

    STATUS_CHOICES = [
        (OFF_DUTY,            "Off Duty"),
        (SLEEPER_BERTH,       "Sleeper Berth"),
        (DRIVING,             "Driving"),
        (ON_DUTY_NOT_DRIVING, "On Duty (Not Driving)"),
    ]

    driver_email   = models.EmailField(db_index=True)
    status         = models.CharField(max_length=20, choices=STATUS_CHOICES)
    start_time     = models.DateTimeField()
    end_time       = models.DateTimeField()
    # Calculated from (end_time - start_time) and stored for fast querying
    duration_hours = models.FloatField(editable=False, default=0)
    location       = models.CharField(max_length=255, blank=True, default="")
    remarks        = models.TextField(blank=True, default="")
    created_at     = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-start_time"]
        verbose_name = "Driver Duty Log"
        verbose_name_plural = "Driver Duty Logs"
        indexes = [
            # Fast lookup for cycle calculation: all logs for a driver after a date
            models.Index(fields=["driver_email", "start_time"]),
        ]

    def save(self, *args, **kwargs):
        # Always recalculate duration from the actual timestamps
        delta = self.end_time - self.start_time
        self.duration_hours = round(delta.total_seconds() / 3600, 4)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.driver_email} | {self.get_status_display()} | {self.start_time:%Y-%m-%d %H:%M}"
