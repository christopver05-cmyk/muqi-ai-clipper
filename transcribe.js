
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

export async function transcribeAudio(audioPath) {
  const { stdout } = await run("whisper", [
    audioPath,
    "--model", "base",
    "--output_format", "json",
    "--output_dir", "/tmp"
  ]);

  return stdout;
}
