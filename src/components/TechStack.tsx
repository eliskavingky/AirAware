import { Card } from "@/components/ui/card";
import { Cpu, Sparkles, Network, Wallet } from "lucide-react";

const technologies = [
  {
    title: "IoT Sensors",
    description: "Jaringan sensor kualitas udara berbasis ESP32 dengan konektivitas WiFi/LoRa",
    icon: Cpu,
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    title: "Artificial Intelligence",
    description: "Machine learning untuk prediksi polusi dan analisis pola kualitas udara",
    icon: Sparkles,
    color: "text-secondary",
    bg: "bg-secondary/10",
  },
  {
    title: "DePIN Network",
    description: "Decentralized Physical Infrastructure untuk validasi data terdesentralisasi",
    icon: Network,
    color: "text-success",
    bg: "bg-success/10",
  },
  {
    title: "Web3 Integration",
    description: "Smart contracts untuk reward system dan NFT certificate ownership",
    icon: Wallet,
    color: "text-accent",
    bg: "bg-accent/10",
  },
];

const TechStack = () => {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Teknologi yang Digunakan</h2>
          <p className="text-lg text-muted-foreground">
            Kombinasi IoT, AI, DePIN, dan Web3 untuk Solusi Monitoring Udara Terdesentralisasi
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {technologies.map((tech, index) => {
            const Icon = tech.icon;
            return (
              <Card key={index} className="p-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-2">
                <div className={`w-12 h-12 rounded-lg ${tech.bg} flex items-center justify-center mb-4`}>
                  <Icon className={`w-6 h-6 ${tech.color}`} />
                </div>
                <h3 className="text-lg font-bold mb-2">{tech.title}</h3>
                <p className="text-sm text-muted-foreground">{tech.description}</p>
              </Card>
            );
          })}
        </div>

        <Card className="p-8 shadow-xl bg-gradient-card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-4">Tentang AirAware</h3>
              <p className="text-muted-foreground mb-4">
                AirAware adalah platform monitoring kualitas udara berbasis komunitas yang menggabungkan 
                teknologi IoT, AI, DePIN, dan Web3 untuk menciptakan jaringan sensor terdesentralisasi.
              </p>
              <p className="text-muted-foreground mb-4">
                Dengan memanfaatkan smart contracts, setiap kontributor mendapatkan reward dalam bentuk 
                token AIR yang dapat ditukar atau digunakan dalam ekosistem platform.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-primary/10 text-primary text-xs rounded-full font-medium">
                  React + TypeScript
                </span>
                <span className="px-3 py-1 bg-secondary/10 text-secondary text-xs rounded-full font-medium">
                  TensorFlow.js
                </span>
                <span className="px-3 py-1 bg-success/10 text-success text-xs rounded-full font-medium">
                  Ethereum/Polygon
                </span>
                <span className="px-3 py-1 bg-accent/10 text-accent text-xs rounded-full font-medium">
                  ESP32 IoT
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-6 bg-background rounded-lg">
                <p className="text-4xl font-bold text-primary mb-2">99.9%</p>
                <p className="text-sm text-muted-foreground">Uptime</p>
              </div>
              <div className="text-center p-6 bg-background rounded-lg">
                <p className="text-4xl font-bold text-secondary mb-2">24/7</p>
                <p className="text-sm text-muted-foreground">Monitoring</p>
              </div>
              <div className="text-center p-6 bg-background rounded-lg">
                <p className="text-4xl font-bold text-success mb-2">&lt;100ms</p>
                <p className="text-sm text-muted-foreground">Latency</p>
              </div>
              <div className="text-center p-6 bg-background rounded-lg">
                <p className="text-4xl font-bold text-accent mb-2">100+</p>
                <p className="text-sm text-muted-foreground">Cities</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
};

export default TechStack;
