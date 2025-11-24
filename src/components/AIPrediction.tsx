import { Card } from "@/components/ui/card";
import { Brain, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { useAirAware } from "@/contexts/AirAwareContext";

const getIcon = (level: string) => {
  if (level === "good") return CheckCircle;
  if (level === "moderate" || level === "unhealthy") return AlertTriangle;
  return TrendingUp;
};

const recommendations = [
  {
    title: "Aktivitas Outdoor",
    status: "Kurangi aktivitas berat di luar ruangan",
    icon: "🏃",
    color: "text-warning",
  },
  {
    title: "Waktu Ideal",
    status: "Pagi hari (05:00-08:00) kondisi terbaik",
    icon: "☀️",
    color: "text-success",
  },
  {
    title: "Proteksi",
    status: "Gunakan masker N95 untuk perjalanan",
    icon: "😷",
    color: "text-primary",
  },
];

const AIPrediction = () => {
  const { predictions } = useAirAware();
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-4">
            <Brain className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-primary">Powered by AI</span>
          </div>
          <h2 className="text-4xl font-bold mb-4">Prediksi & Rekomendasi</h2>
          <p className="text-lg text-muted-foreground">
            AI Memprediksi Hotspot Polusi dan Memberikan Saran Aktivitas Aman
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-2xl font-bold mb-6">Prediksi Kualitas Udara</h3>
            <div className="space-y-4">
              {predictions.slice(0, 3).map((pred, index) => {
                const Icon = getIcon(pred.level);
                const bgColor = pred.level === "good" 
                  ? "bg-success/10" 
                  : pred.level === "moderate" 
                  ? "bg-warning/10" 
                  : "bg-danger/10";
                const textColor = pred.level === "good" 
                  ? "text-success" 
                  : pred.level === "moderate" 
                  ? "text-warning" 
                  : "text-danger";

                return (
                  <Card key={index} className="p-5 shadow-lg hover:shadow-xl transition-all">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${bgColor}`}>
                        <Icon className={`w-5 h-5 ${textColor}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">{pred.area}</h4>
                          <span className="text-xs bg-muted px-2 py-1 rounded-full">
                            Confidence: {pred.confidence}%
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{pred.prediction}</p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-2xl font-bold mb-6">Rekomendasi Aktivitas</h3>
            <Card className="p-6 shadow-xl bg-gradient-card mb-6">
              <div className="space-y-4">
                {recommendations.map((rec, index) => (
                  <div key={index} className="flex items-start gap-4 p-4 rounded-lg bg-background/50">
                    <span className="text-3xl">{rec.icon}</span>
                    <div className="flex-1">
                      <h4 className={`font-semibold ${rec.color} mb-1`}>{rec.title}</h4>
                      <p className="text-sm text-muted-foreground">{rec.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6 shadow-lg border-2 border-primary/20">
              <div className="flex items-start gap-3">
                <Brain className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold mb-2">Model AI</h4>
                  <p className="text-sm text-muted-foreground">
                    Sistem menggunakan machine learning untuk menganalisis pola historis, 
                    kondisi cuaca, dan data traffic untuk prediksi akurat hingga 6 jam ke depan.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIPrediction;
