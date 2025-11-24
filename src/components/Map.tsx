import { Card } from "@/components/ui/card";
import { MapPin } from "lucide-react";

const mockLocations = [
  { id: 1, name: "Jakarta Pusat", pm25: 45, lat: -6.2088, lng: 106.8456, status: "moderate" },
  { id: 2, name: "Jakarta Selatan", pm25: 28, lat: -6.2615, lng: 106.8106, status: "good" },
  { id: 3, name: "Jakarta Utara", pm25: 52, lat: -6.1385, lng: 106.8635, status: "unhealthy" },
  { id: 4, name: "Jakarta Barat", pm25: 38, lat: -6.1668, lng: 106.7625, status: "moderate" },
  { id: 5, name: "Jakarta Timur", pm25: 22, lat: -6.2250, lng: 106.9004, status: "good" },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "good":
      return "bg-success";
    case "moderate":
      return "bg-warning";
    case "unhealthy":
      return "bg-orange-500";
    case "dangerous":
      return "bg-danger";
    default:
      return "bg-muted";
  }
};

const Map = () => {
  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Peta Hotspot Polusi</h2>
          <p className="text-lg text-muted-foreground">
            Visualisasi Interaktif Level Polusi di Berbagai Area
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="p-6 shadow-xl">
              <div className="relative aspect-video bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 rounded-lg overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative w-full h-full">
                    {mockLocations.map((location) => (
                      <div
                        key={location.id}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                        style={{
                          left: `${((location.lng - 106.7) / 0.2) * 100}%`,
                          top: `${((location.lat + 6.3) / 0.2) * 100}%`,
                        }}
                      >
                        <div className="relative">
                          <div className={`w-4 h-4 rounded-full ${getStatusColor(location.status)} animate-pulse`} />
                          <div className={`absolute inset-0 w-4 h-4 rounded-full ${getStatusColor(location.status)} opacity-50 animate-ping`} />
                        </div>
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-card p-2 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                          <p className="text-xs font-medium">{location.name}</p>
                          <p className="text-xs text-muted-foreground">PM2.5: {location.pm25} μg/m³</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm p-3 rounded-lg shadow-lg">
                  <p className="text-xs font-medium mb-2">Legenda Kualitas Udara</p>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-3 h-3 rounded-full bg-success" />
                      <span>Baik (0-12)</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-3 h-3 rounded-full bg-warning" />
                      <span>Sedang (13-35)</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <div className="w-3 h-3 rounded-full bg-orange-500" />
                      <span>Tidak Sehat (36-55)</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="p-4 shadow-lg">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                Lokasi Sensor Aktif
              </h3>
              <div className="space-y-3">
                {mockLocations.map((location) => (
                  <div key={location.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
                    <div>
                      <p className="text-sm font-medium">{location.name}</p>
                      <p className="text-xs text-muted-foreground">PM2.5: {location.pm25} μg/m³</p>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(location.status)}`} />
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-4 shadow-lg bg-gradient-card">
              <h3 className="font-semibold mb-2">Total Sensor Terpasang</h3>
              <p className="text-3xl font-bold text-primary">{mockLocations.length}</p>
              <p className="text-xs text-muted-foreground mt-1">Jaringan sensor komunitas aktif</p>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Map;
