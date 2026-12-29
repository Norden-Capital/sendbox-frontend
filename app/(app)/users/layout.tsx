import { PeopleProvider } from "@/components/users/peopleContext"

export default function UsersLayout({ children }: LayoutProps<"/users">) {
  return <PeopleProvider>{children}</PeopleProvider>
}
