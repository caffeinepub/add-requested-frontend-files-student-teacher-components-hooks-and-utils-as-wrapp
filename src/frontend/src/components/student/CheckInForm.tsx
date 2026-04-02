import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle2, MapPin, QrCode } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useCheckInWithCode, useGetAllSchedules } from "../../hooks/useQueries";

export default function CheckInForm() {
  const checkIn = useCheckInWithCode();
  const { data: schedules } = useGetAllSchedules();
  const [code, setCode] = useState("");
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationError, setLocationError] = useState("");
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const getLocation = useCallback(() => {
    setIsGettingLocation(true);
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setIsGettingLocation(false);
        toast.success("Location obtained successfully");
      },
      (error) => {
        setLocationError(error.message);
        setIsGettingLocation(false);
        toast.error(`Failed to get location: ${error.message}`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }, []);

  useEffect(() => {
    getLocation();
  }, [getLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!code.trim()) {
      toast.error("Please enter a verification code");
      return;
    }

    if (!location) {
      toast.error("Location is required. Please allow location access.");
      return;
    }

    try {
      await checkIn.mutateAsync({ code: code.trim().toUpperCase(), location });
      toast.success("Attendance recorded successfully!");
      setCode("");
    } catch (error: any) {
      toast.error(error.message || "Failed to check in");
    }
  };

  const upcomingClasses = schedules?.filter((schedule) => {
    const now = Date.now();
    const startTime = Number(schedule.startTime) / 1000000;
    const endTime = Number(schedule.endTime) / 1000000;
    return startTime <= now && endTime >= now;
  });

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Check In to Class</CardTitle>
          <CardDescription>
            Enter the verification code provided by your teacher
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="code">Verification Code</Label>
              <Input
                id="code"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="text-center text-2xl font-bold tracking-widest"
              />
            </div>

            <div className="space-y-3">
              <Label>Location Status</Label>
              <div className="rounded-lg border p-4 space-y-3">
                {location ? (
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">Location obtained</p>
                      <p className="text-xs text-muted-foreground">
                        {location.latitude.toFixed(6)},{" "}
                        {location.longitude.toFixed(6)}
                      </p>
                    </div>
                  </div>
                ) : locationError ? (
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium text-destructive">
                        Location error
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {locationError}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Getting location...</p>
                    </div>
                  </div>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={getLocation}
                  disabled={isGettingLocation}
                  className="w-full"
                >
                  {isGettingLocation
                    ? "Getting Location..."
                    : "Refresh Location"}
                </Button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={checkIn.isPending || !location}
              className="w-full"
            >
              {checkIn.isPending ? "Checking In..." : "Check In"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Classes</CardTitle>
          <CardDescription>Classes currently in session</CardDescription>
        </CardHeader>
        <CardContent>
          {!upcomingClasses || upcomingClasses.length === 0 ? (
            <div className="text-center py-12">
              <QrCode className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                No active classes at the moment
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingClasses.map((schedule) => (
                <div
                  key={schedule.id}
                  className="rounded-lg border p-4 space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold">{schedule.className}</h3>
                    <Badge
                      variant="outline"
                      className="bg-green-500/10 text-green-700 dark:text-green-400"
                    >
                      Active
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>
                      {new Date(
                        Number(schedule.startTime) / 1000000,
                      ).toLocaleTimeString()}{" "}
                      -{" "}
                      {new Date(
                        Number(schedule.endTime) / 1000000,
                      ).toLocaleTimeString()}
                    </p>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      <span>
                        {schedule.location.latitude.toFixed(4)},{" "}
                        {schedule.location.longitude.toFixed(4)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
