import { createClient } from "@/lib/supabase/server";
import { HomeDashboard } from "./home-dashboard";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return <HomeDashboard userEmail={user?.email ?? ""} />;
}
