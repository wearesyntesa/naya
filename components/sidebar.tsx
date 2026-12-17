import { auth } from "@/auth";
import { getAllDocs, visibleDocs } from "@/lib/docs-list";
import { toMenuUser } from "@/lib/session-user";
import { SidebarNav } from "./sidebar-nav";

export async function Sidebar() {
  const [session, all] = await Promise.all([auth(), getAllDocs()]);

  return (
    <SidebarNav docs={visibleDocs(all, session)} user={toMenuUser(session)} />
  );
}
