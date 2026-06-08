/**
 * managerApi.js — Mock API functions for manager dashboard
 * Ready to connect with Django backend when available
 */

// Mock data for development
const MOCK_DISPATCH_TASKS = [
  {
    id: 1,
    companyName: "Swift Logistics Inc.",
    companyLocation: "Chicago, IL",
    pickupLocation: "123 Main St, Chicago, IL",
    dropoffLocation: "456 Oak Ave, Detroit, MI",
    pickupDate: "2026-05-03",
    pickupTime: "09:00",
    expectedDeliveryDate: "2026-05-03",
    cargoType: "General Freight",
    cargoWeight: "2000 lbs",
    vehicleTypeRequired: "Box Truck (16-26 ft)",
    specialInstructions: "Handle with care, fragile items included",
    minimumExperience: "2-5 years",
    licenseTypeRequired: "Commercial Driver's License (CDL)",
    eldRequired: true,
    status: "published",
    createdAt: "2026-05-02T10:30:00Z",
  },
  {
    id: 2,
    companyName: "Swift Logistics Inc.",
    companyLocation: "Chicago, IL",
    pickupLocation: "789 Industrial Blvd, Indianapolis, IN",
    dropoffLocation: "321 Commerce St, Columbus, OH",
    pickupDate: "2026-05-04",
    pickupTime: "14:00",
    expectedDeliveryDate: "2026-05-04",
    cargoType: "Refrigerated Goods",
    cargoWeight: "3500 lbs",
    vehicleTypeRequired: "Refrigerated Truck",
    specialInstructions: "Maintain temperature below 40°F",
    minimumExperience: "5+ years",
    licenseTypeRequired: "Class A CDL",
    eldRequired: true,
    status: "published",
    createdAt: "2026-05-02T11:15:00Z",
  },
];

const MOCK_DRIVER_TRACKING = [
  {
    id: 1,
    driverId: "DRV001",
    name: "John Smith",
    taskId: "TASK-1234",
    pickupLocation: "Chicago, IL",
    dropoffLocation: "Detroit, MI",
    status: "In Transit",
    hosStatus: "Safe",
    lastUpdated: "2 mins ago",
    currentLocation: "South Bend, IN",
    estimatedArrival: "3:45 PM",
    routeProgress: 65,
    remainingDriveHours: "4.5 hrs",
    nextRequiredBreak: "2.5 hrs",
    cycleHoursUsed: "42.5/70",
    managerNotes: "Experienced driver, good communication",
  },
  {
    id: 2,
    driverId: "DRV002",
    name: "Sarah Johnson",
    taskId: "TASK-1235",
    pickupLocation: "Indianapolis, IN",
    dropoffLocation: "Columbus, OH",
    status: "Loading",
    hosStatus: "Warning",
    lastUpdated: "15 mins ago",
    currentLocation: "Indianapolis, IN",
    estimatedArrival: "6:30 PM",
    routeProgress: 25,
    remainingDriveHours: "2.0 hrs",
    nextRequiredBreak: "30 mins",
    cycleHoursUsed: "68.0/70",
    managerNotes: "Approaching HOS limit, monitor closely",
  },
];

// Mock API functions
export const managerApi = {
  // Dispatch Task APIs
  createDispatchTask: async (taskData) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const newTask = {
      id: MOCK_DISPATCH_TASKS.length + 1,
      ...taskData,
      status: "published",
      createdAt: new Date().toISOString(),
    };
    
    MOCK_DISPATCH_TASKS.push(newTask);
    
    return {
      success: true,
      message: "Dispatch task published successfully. Available drivers can now view and accept it.",
      data: newTask,
    };
  },

  getDispatchTasks: async (filters = {}) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let tasks = [...MOCK_DISPATCH_TASKS];
    
    if (filters.status) {
      tasks = tasks.filter(task => task.status === filters.status);
    }
    
    if (filters.companyName) {
      tasks = tasks.filter(task => 
        task.companyName.toLowerCase().includes(filters.companyName.toLowerCase())
      );
    }
    
    return {
      success: true,
      data: tasks,
      total: tasks.length,
    };
  },

  updateDispatchTask: async (taskId, updates) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const taskIndex = MOCK_DISPATCH_TASKS.findIndex(task => task.id === taskId);
    if (taskIndex === -1) {
      throw new Error("Task not found");
    }
    
    MOCK_DISPATCH_TASKS[taskIndex] = {
      ...MOCK_DISPATCH_TASKS[taskIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    
    return {
      success: true,
      data: MOCK_DISPATCH_TASKS[taskIndex],
    };
  },

  deleteDispatchTask: async (taskId) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const taskIndex = MOCK_DISPATCH_TASKS.findIndex(task => task.id === taskId);
    if (taskIndex === -1) {
      throw new Error("Task not found");
    }
    
    MOCK_DISPATCH_TASKS.splice(taskIndex, 1);
    
    return {
      success: true,
      message: "Task deleted successfully",
    };
  },

  // Driver Tracking APIs
  getDriverTracking: async (filters = {}) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let drivers = [...MOCK_DRIVER_TRACKING];
    
    if (filters.status) {
      drivers = drivers.filter(driver => driver.status === filters.status);
    }
    
    if (filters.hosStatus) {
      drivers = drivers.filter(driver => driver.hosStatus === filters.hosStatus);
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      drivers = drivers.filter(driver => 
        driver.name.toLowerCase().includes(searchLower) ||
        driver.taskId.toLowerCase().includes(searchLower)
      );
    }
    
    return {
      success: true,
      data: drivers,
      total: drivers.length,
    };
  },

  getDriverTrackingDetails: async (driverId) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const driver = MOCK_DRIVER_TRACKING.find(d => d.id === driverId || d.driverId === driverId);
    if (!driver) {
      throw new Error("Driver not found");
    }
    
    return {
      success: true,
      data: driver,
    };
  },

  updateDriverNotes: async (driverId, notes) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const driverIndex = MOCK_DRIVER_TRACKING.findIndex(d => d.id === driverId || d.driverId === driverId);
    if (driverIndex === -1) {
      throw new Error("Driver not found");
    }
    
    MOCK_DRIVER_TRACKING[driverIndex].managerNotes = notes;
    MOCK_DRIVER_TRACKING[driverIndex].notesUpdatedAt = new Date().toISOString();
    
    return {
      success: true,
      data: MOCK_DRIVER_TRACKING[driverIndex],
    };
  },

  // Dashboard Stats APIs
  getDashboardStats: async () => {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const activeTasks = MOCK_DISPATCH_TASKS.filter(task => task.status === "published").length;
    const driversOnRoad = MOCK_DRIVER_TRACKING.filter(driver => 
      ["In Transit", "Loading", "En Route to Pickup"].includes(driver.status)
    ).length;
    const completedToday = MOCK_DRIVER_TRACKING.filter(driver => driver.status === "Delivered").length;
    const pendingDispatch = MOCK_DISPATCH_TASKS.filter(task => task.status === "draft").length;
    
    return {
      success: true,
      data: {
        activeTasks,
        driversOnRoad,
        completedToday,
        pendingDispatch,
      },
    };
  },

  getRecentActivity: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const activity = MOCK_DRIVER_TRACKING.map(driver => ({
      id: driver.id,
      driver: driver.name,
      task: driver.taskId,
      status: driver.status,
      time: driver.lastUpdated,
    }));
    
    return {
      success: true,
      data: activity,
    };
  },
};

// Export individual functions for easier importing
export const {
  createDispatchTask,
  getDispatchTasks,
  updateDispatchTask,
  deleteDispatchTask,
  getDriverTracking,
  getDriverTrackingDetails,
  updateDriverNotes,
  getDashboardStats,
  getRecentActivity,
} = managerApi;
