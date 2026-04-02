import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Shield, User } from "lucide-react";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "../../hooks/useQueries";

export default function TeacherProfileCard() {
  const { data: userProfile, isLoading, isFetched } = useGetCallerUserProfile();
  const { identity } = useInternetIdentity();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-muted-foreground">Loading profile...</p>
        </CardContent>
      </Card>
    );
  }

  if (isFetched && !userProfile) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <User className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            No profile found. Please complete your profile setup.
          </p>
        </CardContent>
      </Card>
    );
  }

  const initials =
    userProfile?.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Teacher Profile</CardTitle>
        <CardDescription>Your account information</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-lg">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="text-lg font-semibold">
                {userProfile?.name || "Unknown"}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Role</p>
              <Badge variant="outline" className="mt-1">
                <Shield className="mr-1 h-3 w-3" />
                {userProfile?.role === "teacher" ? "Teacher" : "Unknown"}
              </Badge>
            </div>
            {identity && (
              <div>
                <p className="text-sm text-muted-foreground">Principal ID</p>
                <p className="text-xs font-mono text-muted-foreground break-all mt-1">
                  {identity.getPrincipal().toString()}
                </p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
