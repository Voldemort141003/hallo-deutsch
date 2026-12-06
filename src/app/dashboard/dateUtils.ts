import { connection } from "next/server";

export async function getCurrentTimestamp(): Promise<number> {
  await connection();
  return Date.now();
}