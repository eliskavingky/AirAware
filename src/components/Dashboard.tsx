import { Card } from "@/components/ui/card";
import { Thermometer, Droplets, Wind, Activity } from "lucide-react";
import { useAirAware } from "@/contexts/AirAwareContext";

const getAirQualityLevel = (pm25: number) => {
  if (pm25 <= 12) return { level: "Baik", color: "text-success", bg: "bg-success/10" };
  if (pm25 <= 35) return { level: "Sedang", color: "text-warning", bg: "bg-warning/10" };
  if (pm25 <= 55) return { level: "Tidak Sehat", color: "text-orange-500", bg: "bg-orange-500/10" };
  return { level: "Berbahaya", color: "text-danger", bg: "bg-danger/10" };
};

const Dashboard = () => {
  const { sensorData } = useAirAware();
  
  // Calculate average values from all sensors
  const avgData = sensorData.length > 0 ? {
    pm25: sensorData.reduce((sum, s) => sum + s.pm25, 0) / sensorData.length,
    co2: sensorData.reduce((sum, s) => sum + s.co2, 0) / sensorData.length,
    temperature: sensorData.reduce((sum, s) => sum + s.temperature, 0) / sensorData.length,
    humidity: sensorData.reduce((sum, s) => sum + s.humidity, 0) / sensorData.length,
  } : { pm25: 0, co2: 0, temperature: 0, humidity: 0 };

  const airQuality = getAirQualityLevel(avgData.pm25);

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Dashboard Real-Time</h2>
          <p className="text-lg text-muted-foreground">
            Pemantauan Kualitas Udara Langsung dari Sensor IoT Komunitas
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-lg ${airQuality.bg}`}>
                <Wind className={`w-6 h-6 ${airQuality.color}`} />
              </div>
              <span className={`text-sm font-medium ${airQuality.color}`}>
                {airQuality.level}
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">PM2.5</p>
              <p className="text-3xl font-bold">{avgData.pm25.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">μg/m³</p>
            </div>
          </Card>

          <Card className="p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <span className="text-sm font-medium text-success">Normal</span>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">CO2</p>
              <p className="text-3xl font-bold">{Math.round(avgData.co2)}</p>
              <p className="text-xs text-muted-foreground">ppm</p>
            </div>
          </Card>

          <Card className="p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 rounded-lg bg-secondary/10">
                <Thermometer className="w-6 h-6 text-secondary" />
              </div>
              <span className="text-sm font-medium text-success">Nyaman</span>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Suhu</p>
              <p className="text-3xl font-bold">{avgData.temperature.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">°C</p>
            </div>
          </Card>

          <Card className="p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 rounded-lg bg-accent/10">
                <Droplets className="w-6 h-6 text-accent" />
              </div>
              <span className="text-sm font-medium text-success">Optimal</span>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Kelembapan</p>
              <p className="text-3xl font-bold">{Math.round(avgData.humidity)}</p>
              <p className="text-xs text-muted-foreground">%</p>
            </div>
          </Card>
        </div>

        <Card className="p-6 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-3 h-3 rounded-full bg-success animate-pulse" />
            <p className="text-sm font-medium">Data diperbarui setiap 3 detik</p>
          </div>
          <p className="text-sm text-muted-foreground">
            Dashboard ini menampilkan data simulasi real-time dari jaringan sensor IoT berbasis komunitas.
          </p>
        </Card>
      </div>
    </section>
  );
};

export default Dashboard;
