
import { execFile } from "node:child_process";

execFile("ffmpeg", ["-version"], (error, stdout) => {
  if (error) {
    console.error("FFMPEG TIDAK DITEMUKAN:", error.message);
    process.exit(1);
  }

  console.log(stdout);
});
