import { redirect } from "next/navigation"

// The admin dashboard was merged into Reports. /admin now just forwards there.
export default function AdminPage() {
  redirect("/admin/reports")
}
