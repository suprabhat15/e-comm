import { auth } from "./auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getSession() {
  return await auth.api.getSession({
    headers: await headers()
  });
}

export async function requireAdmin() {
  const session = await getSession();
  
  if (!session || session.user.role !== "ADMIN") {
     return redirect("/"); 
  }
  
  return session;
}

export async function requireUser() {
    const session = await getSession();
    if (!session) {
        return redirect("/auth");
    }
    return session;
}
