import type { Request, Response } from "express";
import { prisma } from "../../lib/prisma.js";
import { z } from "zod";
import { hashPassword } from "../../lib/hash.js";
import { signJwt } from "../../lib/jwt.js";
import { getZodErrors } from "../../lib/utils.js";
import { randomBytes } from "crypto";
import { sendAdminVerificationMail } from "../../lib/emailService.js";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function Register(req: Request, res: Response) {
  try {
    const { email, password } = registerSchema.parse(req.body);

    const hash = await hashPassword(password);

    const secretHash = randomBytes(32).toString("hex");

    const existedAdmin = await prisma.admin.findFirst({
      where: {
        email: email,
      },
    });

    if (existedAdmin) {
      return res.status(400).json({
        message: "Email not available.",
      });
    }

    const admin = await prisma.admin.create({
      data: {
        email,
        password: hash,
        secretToken: secretHash,
        tokenExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
        verified: false,
      },
    });

    const token = signJwt({ id: admin.id, email: admin.email });
    return res
      .cookie("token_admin", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .status(200)
      .json({
        message: "Initialized",
      });
  } catch (err) {
    if (err instanceof z.ZodError) {
      const errors = getZodErrors(err);
      return res.status(400).json({ errors: errors });
    }
    res.status(500).json({ message: "Internal server error" });
  }
}
