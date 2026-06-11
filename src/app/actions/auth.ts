"use server"

import { db } from "@/lib/db/postgres";
import { users } from "@/lib/db/schema";
import bcrypt from "bcryptjs";
import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

export async function registerUser(prevState: any, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const name = formData.get("name") as string;

  if (!email || !password || !name) {
    return { error: "Missing fields" };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await db.insert(users).values({
      email,
      name,
      passwordHash,
    });
  } catch (err: any) {
    if (err.code === "23505") { // Postgres unique violation
      return { error: "Email already exists" };
    }
    return { error: "Failed to register" };
  }

  redirect("/login");
}

export async function loginUser(prevState: any, formData: FormData) {
  try {
    await signIn("credentials", Object.fromEntries(formData));
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid credentials." };
        default:
          return { error: "Something went wrong." };
      }
    }
    throw error; // Rethrow to let Next.js handle redirects (signIn throws NEXT_REDIRECT)
  }
}
