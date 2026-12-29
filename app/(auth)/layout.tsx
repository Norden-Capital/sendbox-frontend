import { AuthProviders } from "@/components/auth/authProviders"

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <AuthProviders>{children}</AuthProviders>
}
