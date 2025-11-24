import { Cloud, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-bg.jpg";

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-hero opacity-80" />
      </div>
      
      <div className="container relative z-10 px-4 py-20">
        <div className="max-w-4xl mx-auto text-center text-white">
          <div className="flex items-center justify-center gap-2 mb-6 animate-fade-in">
            <Cloud className="w-12 h-12" />
            <Waves className="w-12 h-12" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in-up">
            AirAware
          </h1>
          
          <p className="text-xl md:text-2xl mb-4 animate-fade-in-up animation-delay-200">
            Monitor Kualitas Udara Berbasis Komunitas
          </p>
          
          <p className="text-lg md:text-xl mb-8 opacity-90 animate-fade-in-up animation-delay-300">
            Jaringan Sensor IoT + AI + DePIN + Web3 untuk Udara Lebih Bersih
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up animation-delay-400">
            <Button size="lg" variant="secondary" className="text-lg px-8 shadow-xl" onClick={() => navigate('/analytics')}>
              Lihat Dashboard
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 bg-white/10 border-white text-white hover:bg-white hover:text-primary" onClick={() => navigate('/register-sensor')}>
              Daftar Sensor
            </Button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10" />
    </section>
  );
};

export default Hero;
