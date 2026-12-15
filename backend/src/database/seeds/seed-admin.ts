import { randomBytes, scrypt } from "crypto";
import * as fs from "fs";
import * as path from "path";
import { promisify } from "util";
import mongoose from "mongoose";
import { ensureSrvDnsServers } from "../dns.util";
import { UserSchema } from "../schemas/user.schema";

const scryptAsync = promisify(scrypt);

function loadRootEnv() {
  const envPath = path.resolve(__dirname, "../../../../.env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

async function main() {
  loadRootEnv();

  const mongoUri =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/phner_theap";
  const email = (process.env.ADMIN_SEED_EMAIL || "admin@phnertheap.com")
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_SEED_PASSWORD || "Admin123!@#";
  const name = (process.env.ADMIN_SEED_NAME || "Phner Theap Admin").trim();

  ensureSrvDnsServers(mongoUri);
  await mongoose.connect(mongoUri);
  const UserModel = mongoose.model("User", UserSchema, "users");

  const passwordHash = await hashPassword(password);
  const existing = await UserModel.findOne({ email }).exec();

  if (existing) {
    existing.role = "admin";
    existing.status = "active";
    existing.name = name;
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`Updated existing admin account: ${email}`);
  } else {
    await UserModel.create({
      role: "admin",
      email,
      passwordHash,
      name,
      language: "en",
      status: "active",
    });
    console.log(`Created admin account: ${email}`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Failed to seed admin account:", err);
  process.exit(1);
});
