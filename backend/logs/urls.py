from django.urls import path
from .views import DriverDutyLogView, CloseActiveDutyLogView, CycleSummaryView

urlpatterns = [
    path("duty-logs/",                      DriverDutyLogView.as_view(),      name="driver_duty_logs"),
    path("duty-logs/cycle-summary/",        CycleSummaryView.as_view(),       name="cycle_summary"),
    path("duty-logs/<int:log_id>/close/",   CloseActiveDutyLogView.as_view(), name="close_duty_log"),
]
