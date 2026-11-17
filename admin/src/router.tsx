import type { ComponentType } from "react"
import { createBrowserRouter, Outlet } from "react-router"
import { RequireAuth, RequirePermission } from "@/auth/require-auth"
import { NotFound } from "@/components/admin/not-found"
import { RouteError } from "@/components/admin/route-error"
import { AppShell } from "@/components/layout/app-shell"
import { LoginPage } from "@/features/auth/login-page"
import type { PermissionModule } from "@/lib/types"

/**
 * Screens are code-split per route: the shell and login load first, each feature
 * (editors, markdown, drag-and-drop, permission matrix…) only when visited.
 */
const page =
  <M,>(load: () => Promise<M>, pick: (m: M) => ComponentType, module?: PermissionModule) =>
  async () => {
    const Component = pick(await load())
    return {
      Component: module
        ? () => (
            <RequirePermission module={module}>
              <Component />
            </RequirePermission>
          )
        : Component,
    }
  }

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage />, errorElement: <RouteError /> },
  {
    errorElement: <RouteError />,
    element: (
      <RequireAuth>
        <AppShell />
      </RequireAuth>
    ),
    children: [
      { index: true, lazy: page(() => import("@/features/dashboard/dashboard-page"), (m) => m.DashboardPage) },
      {
        path: "content/:resource",
        lazy: page(() => import("@/features/resources/resource-route"), (m) => () => <m.ResourceRoute />),
      },
      {
        path: "content/:resource/:id",
        lazy: page(() => import("@/features/resources/resource-route"), (m) => () => <m.ResourceRoute editor />),
      },
      {
        path: "pages",
        element: (
          <RequirePermission module="pages">
            <Outlet />
          </RequirePermission>
        ),
        children: [
          { index: true, lazy: page(() => import("@/features/pages/pages-pages"), (m) => m.PagesListPage) },
          { path: ":key", lazy: page(() => import("@/features/pages/pages-pages"), (m) => m.PageEditorPage) },
        ],
      },
      { path: "media", lazy: page(() => import("@/features/media/media-library-page"), (m) => m.MediaLibraryPage, "media") },
      { path: "settings", lazy: page(() => import("@/features/settings/settings-pages"), (m) => m.SiteSettingsPage, "settings") },
      { path: "contact-info", lazy: page(() => import("@/features/settings/settings-pages"), (m) => m.ContactInfoPage, "contact_info") },
      { path: "messages", lazy: page(() => import("@/features/messages/messages-page"), (m) => m.MessagesPage, "messages") },
      { path: "users", lazy: page(() => import("@/features/users/users-page"), (m) => m.UsersPage, "users") },
      {
        path: "roles",
        element: (
          <RequirePermission module="roles">
            <Outlet />
          </RequirePermission>
        ),
        children: [
          { index: true, lazy: page(() => import("@/features/roles/roles-pages"), (m) => m.RolesListPage) },
          { path: ":id", lazy: page(() => import("@/features/roles/roles-pages"), (m) => m.RoleEditorPage) },
        ],
      },
      { path: "profile", lazy: page(() => import("@/features/profile/profile-page"), (m) => m.ProfilePage) },
      { path: "*", element: <NotFound /> },
    ],
  },
])
