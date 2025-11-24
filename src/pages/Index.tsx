import { AirAwareProvider } from "@/contexts/AirAwareContext";
import Hero from "@/components/Hero";
import Dashboard from "@/components/Dashboard";
import Map from "@/components/Map";
import AIPrediction from "@/components/AIPrediction";
import Rewards from "@/components/Rewards";
import TechStack from "@/components/TechStack";
import AdminPanel from "@/components/AdminPanel";

const Index = () => {
  return (
    <AirAwareProvider>
      <div className="min-h-screen">
        <Hero />
        <Dashboard />
        <Map />
        <AIPrediction />
        <Rewards />
        <TechStack />
        <AdminPanel />
      
        <footer className="bg-foreground text-background py-12 px-4">
          <div className="container mx-auto text-center">
            <h3 className="text-2xl font-bold mb-4">AirAware</h3>
            <p className="text-sm opacity-80 mb-4">
              Monitor Kualitas Udara Berbasis Komunitas dengan IoT + AI + DePIN + Web3
            </p>
            <p className="text-xs opacity-60">
              © 2024 AirAware. Hackathon Project.
            </p>
          </div>
        </footer>
      </div>
    </AirAwareProvider>
  );
};

export default Index;
