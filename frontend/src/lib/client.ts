import { User } from "@/interfaces/User";
import { jwtDecode } from "jwt-decode";
import { cookies } from "next/headers";

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return { userId: "", token: "" };
  const user: User = jwtDecode(token);

  return { userId: user.id, token };
}
