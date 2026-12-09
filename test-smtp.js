import "dotenv/config";
import { verifyEmailConnection } from "./src/utils/sendEmail.js";

try {
  await verifyEmailConnection();
} catch (error) {
  console.error("SMTP connection failed:", error.message);
}
