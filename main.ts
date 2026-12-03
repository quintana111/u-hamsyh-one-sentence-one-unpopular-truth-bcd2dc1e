// Entry: "One Sentence, One Unpopular Truth"
// A deliberately structured rewrite (v2): a small resolver class assembles the
// single-sentence entry from named parts and resolves the output path from
// environment, CLI argument, or the default location.

import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type PathSource = "MAKEFUN_OUTPUT_DIR" | "OUTPUT_PATH" | "ARGV" | "DEFAULT";

interface OutputTarget {
  path: string;
  source: PathSource;
}

const SENTENCE_PARTS: string[] = [
  "Most people saying 'I'm just being honest'",
  "are just being rude with a disclaimer attached.",
];

const DEFAULT_OUTPUT_PATH = "/output/entry.txt";
const OUTPUT_FILENAME = "entry.txt";

class EntryWriter {
  private env: NodeJS.ProcessEnv;
  private argv: string[];
  private scriptDir: string;

  constructor(env: NodeJS.ProcessEnv, argv: string[]) {
    this.env = env;
    this.argv = argv;
    this.scriptDir = dirname(fileURLToPath(import.meta.url));
  }

  public run(): number {
    try {
      const text = this.buildEntryText();
      const target = this.resolveOutputTarget();
      this.writeEntry(target.path, text);
      return 0;
    } catch (error) {
      console.error(error);
      return 1;
    }
  }

  private buildEntryText(): string {
    return SENTENCE_PARTS.join(" ");
  }

  private resolveOutputTarget(): OutputTarget {
    const fromMakefun = this.env.MAKEFUN_OUTPUT_DIR;
    if (fromMakefun !== undefined && fromMakefun !== "") {
      return { path: join(fromMakefun, OUTPUT_FILENAME), source: "MAKEFUN_OUTPUT_DIR" };
    }

    const fromOutputPath = this.env.OUTPUT_PATH;
    if (fromOutputPath !== undefined && fromOutputPath !== "") {
      return { path: this.resolveMaybeDirectory(fromOutputPath), source: "OUTPUT_PATH" };
    }

    const fromArgv = this.argv[2];
    if (fromArgv !== undefined && fromArgv !== "") {
      return { path: this.resolveMaybeDirectory(fromArgv), source: "ARGV" };
    }

    return { path: DEFAULT_OUTPUT_PATH, source: "DEFAULT" };
  }

  private resolveMaybeDirectory(candidate: string): string {
    switch (this.isExistingDirectory(candidate)) {
      case true:
        return join(candidate, OUTPUT_FILENAME);
      case false:
        return candidate;
    }
  }

  private isExistingDirectory(candidate: string): boolean {
    try {
      return statSync(candidate).isDirectory();
    } catch {
      return false;
    }
  }

  private writeEntry(path: string, text: string): void {
    const parent = dirname(path);
    mkdirSync(parent, { recursive: true });
    writeFileSync(path, text, "utf8");
  }
}

const writer = new EntryWriter(process.env, process.argv);
process.exit(writer.run());
