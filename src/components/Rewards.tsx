import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Coins, TrendingUp, Users, Shield } from "lucide-react";

const rewardTiers = [
  {
    title: "Sensor Installation",
    reward: "1000 AIR",
    description: "Pasang sensor IoT di area Anda",
    icon: Shield,
  },
  {
    title: "Data Upload",
    reward: "10 AIR",
    description: "Upload data sensor setiap hari",
    icon: TrendingUp,
  },
  {
    title: "Community Validation",
    reward: "50 AIR",
    description: "Validasi data dari sensor lain",
    icon: Users,
  },
];

const Rewards = () => {
  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-secondary/10 px-4 py-2 rounded-full mb-4">
            <Coins className="w-5 h-5 text-secondary" />
            <span className="text-sm font-medium text-secondary">Web3 Rewards</span>
          </div>
          <h2 className="text-4xl font-bold mb-4">Sistem Reward Berbasis Smart Contract</h2>
          <p className="text-lg text-muted-foreground">
            Dapatkan Token AIR untuk Kontribusi Anda dalam Jaringan Sensor Komunitas
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {rewardTiers.map((tier, index) => {
            const Icon = tier.icon;
            return (
              <Card key={index} className="p-6 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="text-center">
                  <div className="inline-flex p-4 bg-gradient-hero rounded-full mb-4">
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{tier.title}</h3>
                  <div className="text-3xl font-bold text-primary mb-3">{tier.reward}</div>
                  <p className="text-sm text-muted-foreground">{tier.description}</p>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="p-8 shadow-xl">
            <h3 className="text-2xl font-bold mb-6">Bagaimana Cara Kerjanya?</h3>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Pasang Sensor IoT</h4>
                  <p className="text-sm text-muted-foreground">
                    Daftar dan pasang sensor kualitas udara di lokasi Anda
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Upload Data Real-time</h4>
                  <p className="text-sm text-muted-foreground">
                    Sensor otomatis mengirim data ke blockchain secara terdesentralisasi
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Dapatkan Token AIR</h4>
                  <p className="text-sm text-muted-foreground">
                    Smart contract otomatis mendistribusikan reward berdasarkan kontribusi
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                  4
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Gunakan Token</h4>
                  <p className="text-sm text-muted-foreground">
                    Tukar token untuk akses premium atau withdraw ke wallet Anda
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 shadow-xl bg-gradient-card">
            <h3 className="text-2xl font-bold mb-6">Statistik Jaringan</h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center p-4 bg-background/50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Total Rewards</p>
                <p className="text-3xl font-bold text-primary">125K</p>
                <p className="text-xs text-muted-foreground">AIR Token</p>
              </div>
              <div className="text-center p-4 bg-background/50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Active Users</p>
                <p className="text-3xl font-bold text-secondary">342</p>
                <p className="text-xs text-muted-foreground">Contributors</p>
              </div>
              <div className="text-center p-4 bg-background/50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Data Points</p>
                <p className="text-3xl font-bold text-success">1.2M</p>
                <p className="text-xs text-muted-foreground">Collected</p>
              </div>
              <div className="text-center p-4 bg-background/50 rounded-lg">
                <p className="text-sm text-muted-foreground mb-2">Smart Contracts</p>
                <p className="text-3xl font-bold text-accent">5</p>
                <p className="text-xs text-muted-foreground">Deployed</p>
              </div>
            </div>
            <Button className="w-full mt-6" size="lg">
              Mulai Berkontribusi
            </Button>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default Rewards;
