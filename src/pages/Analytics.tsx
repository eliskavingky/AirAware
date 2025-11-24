import { Card } from "@/components/ui/card";
import { useAirAware } from "@/contexts/AirAwareContext";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, Calendar } from "lucide-react";

const Analytics = () => {
  const { sensorData } = useAirAware();

  // Generate 7 days historical data for demo
  const generateHistoricalData = () => {
    const days = 7;
    const data = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      const avgPM25 = sensorData.reduce((sum, s) => sum + s.pm25, 0) / (sensorData.length || 1);
      const avgCO2 = sensorData.reduce((sum, s) => sum + s.co2, 0) / (sensorData.length || 1);
      const avgTemp = sensorData.reduce((sum, s) => sum + s.temperature, 0) / (sensorData.length || 1);
      
      // Add some variation to make it look historical
      const variation = Math.sin(i * 0.5) * 10;
      
      data.push({
        date: date.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' }),
        pm25: Math.max(0, avgPM25 + variation + (Math.random() - 0.5) * 15),
        co2: Math.max(350, avgCO2 + variation * 2 + (Math.random() - 0.5) * 50),
        temperature: Math.max(20, avgTemp + (Math.random() - 0.5) * 3),
        humidity: 60 + (Math.random() - 0.5) * 20,
      });
    }

    return data;
  };

  const historicalData = generateHistoricalData();

  // Calculate trends
  const calculateTrend = (data: number[]) => {
    if (data.length < 2) return 0;
    const first = data[0];
    const last = data[data.length - 1];
    return ((last - first) / first) * 100;
  };

  const pm25Trend = calculateTrend(historicalData.map(d => d.pm25));
  const co2Trend = calculateTrend(historicalData.map(d => d.co2));

  return (
    <div className="min-h-screen bg-background pt-16">
      <div className="bg-gradient-hero py-16 px-4">
        <div className="container mx-auto">
          <div className="flex items-center gap-3 text-white mb-4">
            <TrendingUp className="w-8 h-8" />
            <h1 className="text-4xl md:text-5xl font-bold">Analytics Dashboard</h1>
          </div>
          <p className="text-xl text-white/90">
            Visualisasi Trend Kualitas Udara 7 Hari Terakhir
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-muted-foreground">PM2.5 Trend</h3>
              <Calendar className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">
                {pm25Trend > 0 ? "+" : ""}{pm25Trend.toFixed(1)}%
              </p>
              <span className={`text-sm ${pm25Trend > 0 ? "text-danger" : "text-success"}`}>
                {pm25Trend > 0 ? "↑ Meningkat" : "↓ Menurun"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">vs 7 hari lalu</p>
          </Card>

          <Card className="p-6 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-muted-foreground">CO2 Trend</h3>
              <Calendar className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">
                {co2Trend > 0 ? "+" : ""}{co2Trend.toFixed(1)}%
              </p>
              <span className={`text-sm ${co2Trend > 0 ? "text-warning" : "text-success"}`}>
                {co2Trend > 0 ? "↑ Meningkat" : "↓ Menurun"}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">vs 7 hari lalu</p>
          </Card>

          <Card className="p-6 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-muted-foreground">Data Points</h3>
              <Calendar className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-end gap-2">
              <p className="text-3xl font-bold">{historicalData.length * sensorData.length}</p>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Total readings</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-6">PM2.5 Trend (7 Hari)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={historicalData}>
                <defs>
                  <linearGradient id="colorPm25" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px"
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="pm25" 
                  stroke="hsl(var(--primary))" 
                  fillOpacity={1} 
                  fill="url(#colorPm25)" 
                  name="PM2.5 (µg/m³)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6 shadow-xl">
            <h3 className="text-xl font-bold mb-6">CO2 Levels (7 Hari)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={historicalData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px"
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="co2" 
                  stroke="hsl(var(--secondary))" 
                  strokeWidth={2}
                  name="CO2 (ppm)"
                  dot={{ fill: "hsl(var(--secondary))" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <Card className="p-6 shadow-xl">
          <h3 className="text-xl font-bold mb-6">Multi-Parameter Comparison</h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "hsl(var(--card))", 
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px"
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="pm25" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                name="PM2.5"
              />
              <Line 
                type="monotone" 
                dataKey="temperature" 
                stroke="hsl(var(--danger))" 
                strokeWidth={2}
                name="Temperature"
              />
              <Line 
                type="monotone" 
                dataKey="humidity" 
                stroke="hsl(var(--accent))" 
                strokeWidth={2}
                name="Humidity"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
