import { redirect } from "next/navigation";

export default function AdminPage() {
    // The admin guard on the target page handles anonymous and regular users.
    redirect("/admin/dashboard");
}
