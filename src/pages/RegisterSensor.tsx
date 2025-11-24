import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAirAware } from "@/contexts/AirAwareContext";
import { Wifi, MapPin, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const sensorSchema = z.object({
  name: z.string()
    .trim()
    .min(3, { message: "Nama minimal 3 karakter" })
    .max(100, { message: "Nama maksimal 100 karakter" }),
  email: z.string()
    .trim()
    .email({ message: "Email tidak valid" })
    .max(255, { message: "Email maksimal 255 karakter" }),
  phone: z.string()
    .trim()
    .regex(/^(\+62|62|0)[0-9]{9,12}$/, { message: "Nomor HP tidak valid (contoh: 081234567890)" }),
  location: z.string()
    .trim()
    .min(5, { message: "Alamat minimal 5 karakter" })
    .max(200, { message: "Alamat maksimal 200 karakter" }),
  lat: z.string()
    .refine((val) => !isNaN(parseFloat(val)), { message: "Latitude harus berupa angka" })
    .refine((val) => {
      const num = parseFloat(val);
      return num >= -90 && num <= 90;
    }, { message: "Latitude harus antara -90 dan 90" }),
  lng: z.string()
    .refine((val) => !isNaN(parseFloat(val)), { message: "Longitude harus berupa angka" })
    .refine((val) => {
      const num = parseFloat(val);
      return num >= -180 && num <= 180;
    }, { message: "Longitude harus antara -180 dan 180" }),
  walletAddress: z.string()
    .trim()
    .regex(/^0x[a-fA-F0-9]{40}$/, { message: "Wallet address tidak valid (harus format Ethereum)" })
    .optional()
    .or(z.literal("")),
});

type SensorFormData = z.infer<typeof sensorSchema>;

const RegisterSensor = () => {
  const { addSensorData } = useAirAware();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<SensorFormData>({
    resolver: zodResolver(sensorSchema),
  });

  const onSubmit = async (data: SensorFormData) => {
    try {
      // Simulate sensor data with initial readings
      await addSensorData({
        location: data.location,
        lat: parseFloat(data.lat),
        lng: parseFloat(data.lng),
        pm25: 25, // Initial reading
        co2: 400,
        temperature: 28,
        humidity: 65,
        userId: `user-${Date.now()}`,
      });

      setIsSubmitted(true);
      
      toast({
        title: "Pendaftaran Berhasil! 🎉",
        description: "Sensor Anda telah terdaftar dalam jaringan AirAware",
      });

      setTimeout(() => {
        navigate("/");
      }, 3000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Terjadi kesalahan saat mendaftar sensor",
        variant: "destructive",
      });
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 pt-20">
        <Card className="p-12 max-w-lg text-center shadow-xl animate-scale-in">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-success" />
            </div>
          </div>
          <h2 className="text-3xl font-bold mb-4">Pendaftaran Berhasil!</h2>
          <p className="text-muted-foreground mb-6">
            Sensor Anda telah terdaftar dalam jaringan AirAware. Anda akan mendapatkan:
          </p>
          <div className="space-y-3 text-left mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">✓</span>
              </div>
              <p className="text-sm">1000 AIR tokens sebagai welcome bonus</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">✓</span>
              </div>
              <p className="text-sm">10 AIR tokens untuk setiap upload data</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <span className="text-primary font-bold">✓</span>
              </div>
              <p className="text-sm">Akses ke dashboard real-time</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Mengalihkan ke dashboard...
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-16">
      <div className="bg-gradient-hero py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-3 text-white mb-4">
            <Wifi className="w-8 h-8" />
            <h1 className="text-4xl md:text-5xl font-bold">Daftar Sensor Baru</h1>
          </div>
          <p className="text-xl text-white/90">
            Bergabunglah dengan jaringan sensor komunitas AirAware
          </p>
        </div>
      </div>

      <div className="container mx-auto max-w-4xl px-4 py-12">
        <Card className="p-8 shadow-xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-xl font-bold">Informasi Pendaftar</h3>
              
              <div>
                <Label htmlFor="name">Nama Lengkap *</Label>
                <Input
                  id="name"
                  {...register("name")}
                  placeholder="John Doe"
                  className={errors.name ? "border-destructive" : ""}
                />
                {errors.name && (
                  <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    {...register("email")}
                    placeholder="john@example.com"
                    className={errors.email ? "border-destructive" : ""}
                  />
                  {errors.email && (
                    <p className="text-sm text-destructive mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone">Nomor HP *</Label>
                  <Input
                    id="phone"
                    {...register("phone")}
                    placeholder="081234567890"
                    className={errors.phone ? "border-destructive" : ""}
                  />
                  {errors.phone && (
                    <p className="text-sm text-destructive mt-1">{errors.phone.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <h3 className="text-xl font-bold">Lokasi Sensor</h3>
              </div>
              
              <div>
                <Label htmlFor="location">Alamat Lengkap *</Label>
                <Input
                  id="location"
                  {...register("location")}
                  placeholder="Jl. Sudirman No. 123, Jakarta Pusat"
                  className={errors.location ? "border-destructive" : ""}
                />
                {errors.location && (
                  <p className="text-sm text-destructive mt-1">{errors.location.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="lat">Latitude *</Label>
                  <Input
                    id="lat"
                    {...register("lat")}
                    placeholder="-6.2088"
                    className={errors.lat ? "border-destructive" : ""}
                  />
                  {errors.lat && (
                    <p className="text-sm text-destructive mt-1">{errors.lat.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="lng">Longitude *</Label>
                  <Input
                    id="lng"
                    {...register("lng")}
                    placeholder="106.8456"
                    className={errors.lng ? "border-destructive" : ""}
                  />
                  {errors.lng && (
                    <p className="text-sm text-destructive mt-1">{errors.lng.message}</p>
                  )}
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                💡 Tip: Gunakan Google Maps untuk mendapatkan koordinat yang akurat
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-xl font-bold">Web3 Wallet (Opsional)</h3>
              
              <div>
                <Label htmlFor="walletAddress">Ethereum Wallet Address</Label>
                <Input
                  id="walletAddress"
                  {...register("walletAddress")}
                  placeholder="0x..."
                  className={errors.walletAddress ? "border-destructive" : ""}
                />
                {errors.walletAddress && (
                  <p className="text-sm text-destructive mt-1">{errors.walletAddress.message}</p>
                )}
                <p className="text-sm text-muted-foreground mt-1">
                  Masukkan wallet Ethereum untuk menerima reward AIR tokens
                </p>
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/")}
                className="flex-1"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? "Mendaftar..." : "Daftar Sensor"}
              </Button>
            </div>
          </form>
        </Card>

        <Card className="p-6 mt-6 bg-primary/5 border-primary/20">
          <h4 className="font-semibold mb-3">📋 Persyaratan Sensor:</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Sensor harus terpasang di lokasi yang stabil dan aman</li>
            <li>• Koneksi internet WiFi/LoRa untuk upload data</li>
            <li>• Power supply stabil (dapat menggunakan solar panel)</li>
            <li>• Sensor PM2.5, CO2, temperature, dan humidity functional</li>
            <li>• Data upload minimal 1x per hari untuk mendapat reward</li>
          </ul>
        </Card>
      </div>
    </div>
  );
};

export default RegisterSensor;
