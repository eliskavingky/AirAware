import { SensorData, User, RewardLog } from "@/contexts/AirAwareContext";

export const exportToJSON = (data: any, filename: string) => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) return;

  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(","),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle dates and complex objects
        if (value instanceof Date) {
          return value.toISOString();
        }
        if (typeof value === 'object' && value !== null) {
          return JSON.stringify(value);
        }
        // Escape commas and quotes in strings
        if (typeof value === 'string') {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(",")
    )
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const prepareSensorDataForExport = (sensorData: SensorData[]) => {
  return sensorData.map(sensor => ({
    id: sensor.id,
    location: sensor.location,
    latitude: sensor.lat,
    longitude: sensor.lng,
    pm25_ugm3: sensor.pm25.toFixed(2),
    co2_ppm: sensor.co2.toFixed(0),
    temperature_celsius: sensor.temperature.toFixed(1),
    humidity_percent: sensor.humidity.toFixed(0),
    timestamp: sensor.timestamp.toISOString(),
    user_id: sensor.userId || "N/A",
  }));
};

export const prepareUserDataForExport = (users: User[]) => {
  return users.map(user => ({
    id: user.id,
    name: user.name,
    wallet_address: user.walletAddress,
    sensor_installed: user.sensorInstalled ? "Yes" : "No",
    reward_points: user.rewardPoints,
    joined_date: user.joinedAt.toISOString(),
  }));
};

export const prepareRewardDataForExport = (rewards: RewardLog[]) => {
  return rewards.map(reward => ({
    id: reward.id,
    user_id: reward.userId,
    points_earned: reward.pointsEarned,
    reason: reward.reason,
    timestamp: reward.timestamp.toISOString(),
    transaction_hash: reward.txHash || "N/A",
  }));
};
