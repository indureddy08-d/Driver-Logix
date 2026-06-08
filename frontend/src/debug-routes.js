// Debug script to identify routing issues
console.log("=== ROUTING DEBUG ===");
console.log("Current pathname:", window.location.pathname);
console.log("All routes:", [
  "/manager/dashboard",
  "/manager/dispatch-board", 
  "/manager/driver-tracking",
  "/manager/profile"
]);

// Check if old routes are being accessed
if (window.location.pathname.includes("dispatch-task")) {
  console.error("OLD ROUTE DETECTED: dispatch-task");
  console.trace("Route access trace");
}
if (window.location.pathname.includes("live-driver-tracking")) {
  console.error("OLD ROUTE DETECTED: live-driver-tracking");
  console.trace("Route access trace");
}
