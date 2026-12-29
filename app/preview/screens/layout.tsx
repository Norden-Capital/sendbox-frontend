import { AuthProviders } from "@/components/auth/authProviders"

export default function PreviewScreensLayout({
  children,
}: LayoutProps<"/preview/screens">) {
  return <AuthProviders>{children}</AuthProviders>
}
