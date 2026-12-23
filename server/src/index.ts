/**
 * Code Empire - Local server
 *
 * Runs the API on your machine.
 */

import { createServer } from "node:http";
import app from "./app.ts";

const { PORT = "4000" } = process.env;

createServer(app).listen(Number(PORT), "127.0.0.1", () =>
  console.log(`API on :${PORT}`),
);
