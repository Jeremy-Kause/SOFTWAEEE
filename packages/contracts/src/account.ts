// Skema kesehatan aplikasi dan profil saldo pengguna demo.
import { z } from "zod";
import { rupiahSchema } from "./fields";

export const healthSchema = z.object({ database: z.literal("ok") });
export type Health = z.infer<typeof healthSchema>;

export const meSchema = z.object({ fullName: z.string(), balance: rupiahSchema });
export type Me = z.infer<typeof meSchema>;
