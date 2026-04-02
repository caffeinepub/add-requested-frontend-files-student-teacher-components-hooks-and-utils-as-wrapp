import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart3,
  Clock,
  GraduationCap,
  MapPin,
  QrCode,
  Shield,
} from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LandingPage() {
  const { login, loginStatus } = useInternetIdentity();

  return (
    <div className="container py-12">
      {/* Hero Section */}
      <section className="text-center py-16 space-y-6">
        <div className="inline-flex items-center justify-center p-4 bg-primary/10 rounded-full mb-4">
          <GraduationCap className="h-16 w-16 text-primary" />
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
          Smart Attendance System
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Modern attendance tracking with verification codes and GPS validation.
          Secure, efficient, and easy to use for both teachers and students.
        </p>
        <div className="pt-4">
          <Button
            size="lg"
            onClick={login}
            disabled={loginStatus === "logging-in"}
            className="text-lg px-8 py-6"
          >
            {loginStatus === "logging-in" ? "Connecting..." : "Get Started"}
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <QrCode className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Verification Codes</CardTitle>
              <CardDescription>
                Generate unique, time-limited codes for each class session
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <MapPin className="h-10 w-10 text-primary mb-2" />
              <CardTitle>GPS Validation</CardTitle>
              <CardDescription>
                Confirm physical presence with location-based check-ins
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Clock className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Real-time Tracking</CardTitle>
              <CardDescription>
                Monitor attendance as it happens during class sessions
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Detailed Reports</CardTitle>
              <CardDescription>
                View comprehensive attendance analytics and statistics
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Shield className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Secure Authentication</CardTitle>
              <CardDescription>
                Protected by Internet Identity for maximum security
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <GraduationCap className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Dual Dashboards</CardTitle>
              <CardDescription>
                Separate interfaces optimized for teachers and students
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
          <div>
            <h3 className="text-2xl font-semibold mb-4">For Teachers</h3>
            <ol className="space-y-4 text-muted-foreground">
              <li className="flex gap-3">
                <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
                  1
                </span>
                <span>Create class schedules with location details</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
                  2
                </span>
                <span>Generate verification codes for each session</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
                  3
                </span>
                <span>Share codes with students during class</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
                  4
                </span>
                <span>View real-time attendance and generate reports</span>
              </li>
            </ol>
          </div>

          <div>
            <h3 className="text-2xl font-semibold mb-4">For Students</h3>
            <ol className="space-y-4 text-muted-foreground">
              <li className="flex gap-3">
                <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
                  1
                </span>
                <span>Log in to your student dashboard</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
                  2
                </span>
                <span>Enter the verification code from your teacher</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
                  3
                </span>
                <span>Allow location access for GPS validation</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold">
                  4
                </span>
                <span>View your attendance history and statistics</span>
              </li>
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
