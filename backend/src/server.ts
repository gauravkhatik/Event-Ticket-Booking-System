import "dotenv/config";
import { createApp } from "./app.js";

if (process.env.NODE_ENV === "production") {
  for (const name of ["DATABASE_URL", "JWT_SECRET", "ADMIN_BOOTSTRAP_TOKEN"]) {
    if (!process.env[name]?.trim()) {
      throw new Error(`Missing required environment variable: ${name}`);
    }
  }
}

const port = Number(process.env.PORT || 4000);

createApp().listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});
