import { count, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { subscriptions, videos } from "@/db/schema";
import { auth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCompactNumber } from "@/lib/utils";

export default async function StudioDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return <p className="text-sm text-muted-foreground">Sign in to view your studio.</p>;
  }
  const userId = session.user.id;

  const [{ totalViews }] = await db
    .select({ totalViews: sql<number>`coalesce(sum(${videos.viewCount}), 0)::int` })
    .from(videos)
    .where(eq(videos.userId, userId));

  const [{ videoCount }] = await db
    .select({ videoCount: count() })
    .from(videos)
    .where(eq(videos.userId, userId));

  const [{ subscriberCount }] = await db
    .select({ subscriberCount: count() })
    .from(subscriptions)
    .where(eq(subscriptions.channelId, userId));

  const stats = [
    { label: "Total views", value: formatCompactNumber(totalViews) },
    { label: "Subscribers", value: formatCompactNumber(subscriberCount) },
    { label: "Videos", value: String(videoCount) },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Channel dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <CardTitle className="text-sm font-normal text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        Manage your uploads under{" "}
        <span className="font-medium text-foreground">Content</span>, or check
        detailed trends under{" "}
        <span className="font-medium text-foreground">Analytics</span>.
      </p>
    </div>
  );
}
