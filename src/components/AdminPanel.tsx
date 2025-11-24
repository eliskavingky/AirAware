import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAirAware } from "@/contexts/AirAwareContext";
import { useToast } from "@/hooks/use-toast";
import { Database, Users, Award, TrendingUp, Download } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { exportToJSON, exportToCSV, prepareSensorDataForExport, prepareUserDataForExport, prepareRewardDataForExport } from "@/utils/exportData";

const AdminPanel = () => {
  const { sensorData, users, rewardLogs, addSensorData, addReward, getTotalSensors, getTotalUsers, getTotalRewards } = useAirAware();
  const { toast } = useToast();
  
  const [newSensor, setNewSensor] = useState({
    location: "",
    lat: 0,
    lng: 0,
    pm25: 0,
    co2: 0,
    temperature: 0,
    humidity: 0,
  });

  const [rewardForm, setRewardForm] = useState({
    userId: "",
    points: 0,
    reason: "",
  });

  const handleAddSensor = async () => {
    if (!newSensor.location) {
      toast({
        title: "Error",
        description: "Lokasi harus diisi",
        variant: "destructive",
      });
      return;
    }

    await addSensorData(newSensor);
    toast({
      title: "Berhasil",
      description: "Data sensor berhasil ditambahkan",
    });
    
    setNewSensor({
      location: "",
      lat: 0,
      lng: 0,
      pm25: 0,
      co2: 0,
      temperature: 0,
      humidity: 0,
    });
  };

  const handleAddReward = async () => {
    if (!rewardForm.userId || rewardForm.points <= 0) {
      toast({
        title: "Error",
        description: "User ID dan points harus valid",
        variant: "destructive",
      });
      return;
    }

    await addReward(rewardForm.userId, rewardForm.points, rewardForm.reason);
    toast({
      title: "Reward Diberikan",
      description: `${rewardForm.points} AIR tokens berhasil diberikan`,
    });
    
    setRewardForm({ userId: "", points: 0, reason: "" });
  };

  const handleExportSensorData = (format: 'json' | 'csv') => {
    const preparedData = prepareSensorDataForExport(sensorData);
    if (format === 'json') {
      exportToJSON(preparedData, 'airaware-sensor-data');
    } else {
      exportToCSV(preparedData, 'airaware-sensor-data');
    }
    toast({
      title: "Export Berhasil",
      description: `Data sensor berhasil diexport ke ${format.toUpperCase()}`,
    });
  };

  const handleExportUserData = (format: 'json' | 'csv') => {
    const preparedData = prepareUserDataForExport(users);
    if (format === 'json') {
      exportToJSON(preparedData, 'airaware-users');
    } else {
      exportToCSV(preparedData, 'airaware-users');
    }
    toast({
      title: "Export Berhasil",
      description: `Data users berhasil diexport ke ${format.toUpperCase()}`,
    });
  };

  const handleExportRewardData = (format: 'json' | 'csv') => {
    const preparedData = prepareRewardDataForExport(rewardLogs);
    if (format === 'json') {
      exportToJSON(preparedData, 'airaware-rewards');
    } else {
      exportToCSV(preparedData, 'airaware-rewards');
    }
    toast({
      title: "Export Berhasil",
      description: `Data rewards berhasil diexport ke ${format.toUpperCase()}`,
    });
  };

  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Admin Panel</h2>
          <p className="text-lg text-muted-foreground">
            Kelola Sensor, Users, dan Reward System
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <Database className="w-8 h-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{getTotalSensors()}</p>
                <p className="text-sm text-muted-foreground">Total Sensors</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-8 h-8 text-secondary" />
              <div>
                <p className="text-2xl font-bold">{getTotalUsers()}</p>
                <p className="text-sm text-muted-foreground">Active Users</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <Award className="w-8 h-8 text-success" />
              <div>
                <p className="text-2xl font-bold">{getTotalRewards()}</p>
                <p className="text-sm text-muted-foreground">Total Rewards</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-8 h-8 text-accent" />
              <div>
                <p className="text-2xl font-bold">{rewardLogs.length}</p>
                <p className="text-sm text-muted-foreground">Transactions</p>
              </div>
            </div>
          </Card>
        </div>

        <Tabs defaultValue="sensors" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="sensors">Sensors</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="rewards">Rewards</TabsTrigger>
          </TabsList>

          <TabsContent value="sensors">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold">Tambah Sensor Baru</h3>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportSensorData('csv')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      CSV
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportSensorData('json')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      JSON
                    </Button>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="location">Lokasi</Label>
                    <Input
                      id="location"
                      value={newSensor.location}
                      onChange={(e) => setNewSensor({ ...newSensor, location: e.target.value })}
                      placeholder="Jakarta Pusat"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="lat">Latitude</Label>
                      <Input
                        id="lat"
                        type="number"
                        step="0.0001"
                        value={newSensor.lat}
                        onChange={(e) => setNewSensor({ ...newSensor, lat: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="lng">Longitude</Label>
                      <Input
                        id="lng"
                        type="number"
                        step="0.0001"
                        value={newSensor.lng}
                        onChange={(e) => setNewSensor({ ...newSensor, lng: parseFloat(e.target.value) })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="pm25">PM2.5 (µg/m³)</Label>
                      <Input
                        id="pm25"
                        type="number"
                        value={newSensor.pm25}
                        onChange={(e) => setNewSensor({ ...newSensor, pm25: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="co2">CO2 (ppm)</Label>
                      <Input
                        id="co2"
                        type="number"
                        value={newSensor.co2}
                        onChange={(e) => setNewSensor({ ...newSensor, co2: parseFloat(e.target.value) })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="temp">Temperature (°C)</Label>
                      <Input
                        id="temp"
                        type="number"
                        value={newSensor.temperature}
                        onChange={(e) => setNewSensor({ ...newSensor, temperature: parseFloat(e.target.value) })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="humidity">Humidity (%)</Label>
                      <Input
                        id="humidity"
                        type="number"
                        value={newSensor.humidity}
                        onChange={(e) => setNewSensor({ ...newSensor, humidity: parseFloat(e.target.value) })}
                      />
                    </div>
                  </div>
                  <Button onClick={handleAddSensor} className="w-full">
                    Tambah Sensor
                  </Button>
                </div>
              </Card>

              <Card className="p-6 shadow-lg">
                <h3 className="text-xl font-bold mb-4">Active Sensors</h3>
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {sensorData.map((sensor) => (
                    <div key={sensor.id} className="p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold">{sensor.location}</p>
                        <span className="text-xs text-muted-foreground">
                          {sensor.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <p>PM2.5: {sensor.pm25.toFixed(1)}</p>
                        <p>CO2: {sensor.co2.toFixed(0)}</p>
                        <p>Temp: {sensor.temperature.toFixed(1)}°C</p>
                        <p>Humidity: {sensor.humidity.toFixed(0)}%</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card className="p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Registered Users</h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExportUserData('csv')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    CSV
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExportUserData('json')}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    JSON
                  </Button>
                </div>
              </div>
              <div className="space-y-3">
                {users.map((user) => (
                  <div key={user.id} className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {user.walletAddress.slice(0, 10)}...{user.walletAddress.slice(-8)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary">{user.rewardPoints}</p>
                        <p className="text-xs text-muted-foreground">AIR Tokens</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="rewards">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6 shadow-lg">
                <h3 className="text-xl font-bold mb-4">Berikan Reward</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="userId">User ID</Label>
                    <Input
                      id="userId"
                      value={rewardForm.userId}
                      onChange={(e) => setRewardForm({ ...rewardForm, userId: e.target.value })}
                      placeholder="user-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="points">Points</Label>
                    <Input
                      id="points"
                      type="number"
                      value={rewardForm.points}
                      onChange={(e) => setRewardForm({ ...rewardForm, points: parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="reason">Reason</Label>
                    <Input
                      id="reason"
                      value={rewardForm.reason}
                      onChange={(e) => setRewardForm({ ...rewardForm, reason: e.target.value })}
                      placeholder="Upload sensor data"
                    />
                  </div>
                  <Button onClick={handleAddReward} className="w-full">
                    Berikan Reward
                  </Button>
                </div>
              </Card>

              <Card className="p-6 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold">Recent Rewards</h3>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportRewardData('csv')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      CSV
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportRewardData('json')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      JSON
                    </Button>
                  </div>
                </div>
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {rewardLogs.slice().reverse().map((log) => (
                    <div key={log.id} className="p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-primary">+{log.pointsEarned} AIR</p>
                        <span className="text-xs text-muted-foreground">
                          {log.timestamp.toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{log.reason}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        User: {log.userId}
                      </p>
                      {log.txHash && (
                        <p className="text-xs text-muted-foreground mt-1">
                          TX: {log.txHash.slice(0, 10)}...{log.txHash.slice(-8)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default AdminPanel;
