import { AuthProviders } from "@/components/auth/authProviders"

export default function PreviewSignInLayout({
  children,
}: LayoutProps<"/preview/sign-in">) {
  return <AuthProviders>{children}</AuthProviders>
}
