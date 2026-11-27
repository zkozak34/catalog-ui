"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { toError, type ActionResult } from "./helpers";

const statusSchema = z.enum(["NEW", "READ", "REVIEWED", "REPLIED"]);

export async function setInquiryStatus(id: string, status: string): Promise<ActionResult> {
  try {
    await assertAdmin();
    await db.inquiry.update({ where: { id }, data: { status: statusSchema.parse(status) } });
    revalidatePath("/mak-admin", "layout");
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}

export async function deleteInquiry(id: string): Promise<ActionResult> {
  try {
    await assertAdmin();
    await db.inquiry.delete({ where: { id } });
    revalidatePath("/mak-admin", "layout");
    return { ok: true };
  } catch (e) {
    return toError(e);
  }
}
