import { cookies } from "next/headers";
import { ACCESS_COOKIE_NAME } from "@/lib/paywall";

export async function hasDashboardAccess(): Promise<boolean> {
  const cookieStore = await cookies();
  const value = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  return value === "granted";
}
