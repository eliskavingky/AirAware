import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export interface SensorData {
  id: string;
  location: string;
  lat: number;
  lng: number;
  pm25: number;
  co2: number;
  temperature: number;
  humidity: number;
  timestamp: Date;
  userId?: string;
}

export interface User {
  id: string;
  name: string;
  walletAddress: string;
  sensorInstalled: boolean;
  rewardPoints: number;
  joinedAt: Date;
}

export interface RewardLog {
  id: string;
  userId: string;
  pointsEarned: number;
  reason: string;
  timestamp: Date;
  txHash?: string;
}

export interface AirQualityPrediction {
  area: string;
  prediction: string;
  level: "good" | "moderate" | "unhealthy" | "dangerous";
  confidence: number;
  timestamp: Date;
}

interface AirAwareContextType {
  sensorData: SensorData[];
  users: User[];
  rewardLogs: RewardLog[];
  predictions: AirQualityPrediction[];
  addSensorData: (data: Omit<SensorData, "id" | "timestamp">) => Promise<void>;
  getSensorDataByLocation: (location: string) => SensorData[];
  getLatestSensorData: () => SensorData[];
  addReward: (userId: string, points: number, reason: string) => Promise<void>;
  getPredictions: () => AirQualityPrediction[];
  getTotalSensors: () => number;
  getTotalUsers: () => number;
  getTotalRewards: () => number;
}

const AirAwareContext = createContext<AirAwareContextType | undefined>(undefined);

// Mock data generator
const generateMockSensorData = (): SensorData[] => {
  const locations = [
    { name: "Jakarta Pusat", lat: -6.2088, lng: 106.8456 },
    { name: "Jakarta Selatan", lat: -6.2615, lng: 106.8106 },
    { name: "Jakarta Utara", lat: -6.1385, lng: 106.8635 },
    { name: "Jakarta Barat", lat: -6.1668, lng: 106.7625 },
    { name: "Jakarta Timur", lat: -6.2250, lng: 106.9004 },
  ];

  return locations.map((loc, idx) => ({
    id: `sensor-${idx + 1}`,
    location: loc.name,
    lat: loc.lat,
    lng: loc.lng,
    pm25: Math.random() * 50 + 10,
    co2: Math.random() * 200 + 380,
    temperature: Math.random() * 8 + 24,
    humidity: Math.random() * 20 + 55,
    timestamp: new Date(),
    userId: `user-${idx + 1}`,
  }));
};

const generateMockUsers = (): User[] => {
  return Array.from({ length: 5 }, (_, idx) => ({
    id: `user-${idx + 1}`,
    name: `User ${idx + 1}`,
    walletAddress: `0x${Math.random().toString(16).slice(2, 42)}`,
    sensorInstalled: true,
    rewardPoints: Math.floor(Math.random() * 1000) + 100,
    joinedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
  }));
};

export const AirAwareProvider = ({ children }: { children: ReactNode }) => {
  const [sensorData, setSensorData] = useState<SensorData[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [rewardLogs, setRewardLogs] = useState<RewardLog[]>([]);
  const [predictions, setPredictions] = useState<AirQualityPrediction[]>([]);

  // Initialize with mock data
  useEffect(() => {
    setSensorData(generateMockSensorData());
    setUsers(generateMockUsers());
    
    // Generate initial predictions
    generatePredictions();
  }, []);

  // Update sensor data every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setSensorData((prev) =>
        prev.map((sensor) => ({
          ...sensor,
          pm25: Math.max(5, Math.min(100, sensor.pm25 + (Math.random() - 0.5) * 10)),
          co2: Math.max(350, Math.min(600, sensor.co2 + (Math.random() - 0.5) * 50)),
          temperature: Math.max(20, Math.min(35, sensor.temperature + (Math.random() - 0.5) * 2)),
          humidity: Math.max(40, Math.min(90, sensor.humidity + (Math.random() - 0.5) * 5)),
          timestamp: new Date(),
        }))
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Generate predictions based on current data
  const generatePredictions = () => {
    const currentData = sensorData.length > 0 ? sensorData : generateMockSensorData();
    
    const newPredictions: AirQualityPrediction[] = currentData.map((sensor) => {
      const futurePM25 = sensor.pm25 * (1 + Math.random() * 0.3 - 0.1);
      let level: "good" | "moderate" | "unhealthy" | "dangerous";
      let prediction: string;

      if (futurePM25 <= 12) {
        level = "good";
        prediction = "Kondisi udara tetap baik hingga sore hari";
      } else if (futurePM25 <= 35) {
        level = "moderate";
        prediction = "Kualitas udara akan sedikit memburuk dalam 2 jam ke depan";
      } else if (futurePM25 <= 55) {
        level = "unhealthy";
        prediction = "Peningkatan polusi signifikan diprediksi pukul 17:00";
      } else {
        level = "dangerous";
        prediction = "Alert: Kualitas udara sangat buruk, hindari aktivitas outdoor";
      }

      return {
        area: sensor.location,
        prediction,
        level,
        confidence: Math.floor(Math.random() * 20 + 75),
        timestamp: new Date(),
      };
    });

    setPredictions(newPredictions);
  };

  // Update predictions every 30 seconds
  useEffect(() => {
    const interval = setInterval(generatePredictions, 30000);
    return () => clearInterval(interval);
  }, [sensorData]);

  const addSensorData = async (data: Omit<SensorData, "id" | "timestamp">) => {
    const newData: SensorData = {
      ...data,
      id: `sensor-${Date.now()}`,
      timestamp: new Date(),
    };
    setSensorData((prev) => [...prev, newData]);
    
    // Award points to user
    if (data.userId) {
      await addReward(data.userId, 10, "Upload sensor data");
    }
  };

  const getSensorDataByLocation = (location: string): SensorData[] => {
    return sensorData.filter((data) => data.location === location);
  };

  const getLatestSensorData = (): SensorData[] => {
    return sensorData;
  };

  const addReward = async (userId: string, points: number, reason: string) => {
    const newReward: RewardLog = {
      id: `reward-${Date.now()}`,
      userId,
      pointsEarned: points,
      reason,
      timestamp: new Date(),
      txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
    };

    setRewardLogs((prev) => [...prev, newReward]);
    
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId
          ? { ...user, rewardPoints: user.rewardPoints + points }
          : user
      )
    );
  };

  const getPredictions = (): AirQualityPrediction[] => {
    return predictions;
  };

  const getTotalSensors = () => sensorData.length;
  const getTotalUsers = () => users.length;
  const getTotalRewards = () => rewardLogs.reduce((sum, log) => sum + log.pointsEarned, 0);

  return (
    <AirAwareContext.Provider
      value={{
        sensorData,
        users,
        rewardLogs,
        predictions,
        addSensorData,
        getSensorDataByLocation,
        getLatestSensorData,
        addReward,
        getPredictions,
        getTotalSensors,
        getTotalUsers,
        getTotalRewards,
      }}
    >
      {children}
    </AirAwareContext.Provider>
  );
};

export const useAirAware = () => {
  const context = useContext(AirAwareContext);
  if (!context) {
    throw new Error("useAirAware must be used within AirAwareProvider");
  }
  return context;
};
