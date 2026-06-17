"use server";

import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { checkPermission } from "@/lib/permissions";
import { UserRole } from "@prisma/client";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export async function inviteUser(email: string, role: UserRole) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) throw new Error("Unauthenticated");
    if (!checkPermission(session, "user:invite")) throw new Error("Unauthorized");

    const token = randomUUID();

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      // Update existing user with a new invite token
      await prisma.user.update({
        where: { id: existingUser.id },
        data: { inviteToken: token, invitedAt: new Date(), role }
      });
    } else {
      // Create new placeholder user
      await prisma.user.create({
        data: {
          email,
          role,
          inviteToken: token,
          invitedAt: new Date(),
        }
      });
    }

    // In a real app, send email via Resend/Nodemailer here
    console.log(`\n\n=== NEW USER INVITE ===\nEmail: ${email}\nRole: ${role}\nInvite Link: http://localhost:3000/invite/${token}\n=======================\n\n`);

    return { success: true };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: error.message };
  }
}

export async function acceptInvite(token: string, password: string, name: string) {
  try {
    const user = await prisma.user.findUnique({ where: { inviteToken: token } });
    
    if (!user) {
      throw new Error("Invalid or expired invite token");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        name,
        passwordHash,
        inviteToken: null, // single-use token
      }
    });

    return { success: true };
  } catch (error: any) {
    console.error(error);
    return { success: false, error: error.message };
  }
}
