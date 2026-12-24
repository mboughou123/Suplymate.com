"use client";

import { useState } from "react";
import DashboardSidebar from "./DashboardSidebar";
import DashboardTopbar from "./DashboardTopbar";
import type { DashboardUser } from "./types";

type Props = {
  user: DashboardUser;
  unreadNotifications: number;
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

/**
 * Client island for the workspace chrome (sidebar + topbar + their open/collapse
 * state). Page content is passed in as server-rendered children.
 */
export default function DashboardShell({ user, unreadNotifications, title, subtitle, children }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(true);

  return (
    <div className="relative flex min-h-screen bg-[linear-gradient(160deg,#D6E7F8_0%,#C3DAF2_100%)] text-ink">
      <DashboardSidebar
        open={sidebarOpen}
        collapsed={collapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar
          user={user}
          unreadNotifications={unreadNotifications}
          title={title}
          subtitle={subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 px-3 pb-6 sm:px-4 lg:ps-1">{children}</main>
      </div>
    </div>
  );
}
