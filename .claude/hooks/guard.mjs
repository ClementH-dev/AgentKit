#!/usr/bin/env node
// PreToolUse guard used by the agents' frontmatter.
// Usage: node guard.mjs <readonly-bash | specs-only | docs-only | no-tests | tests-only>
// Exit 0 = allow, exit 2 = block (stderr is sent back to the agent).
// This is a safety net against mistakes, not a security sandbox.
import { readFileSync, realpathSync } from "node:fs";
import path from "node:path";

const mode = process.argv[2];
const block = (reason) => {
  console.error(`[guard:${mode}] ${reason}`);
  process.exit(2);
};

let input;
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  block("Unreadable hook input.");
}

const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();

// --- Bash -------------------------------------------------------------------

const MUTATORS = new Set(("rm rmdir unlink mv cp touch mkdir tee truncate dd chmod chown ln install patch shred " +
  "mkfifo rsync scp wget rimraf del-cli shx trash sudo doas su eval").split(" "));
const KEYWORDS = new Set("if then elif else fi while until do done ! { } time".split(" "));
const WRAPPERS = new Set("env command builtin exec nohup nice ionice timeout stdbuf setsid xargs npx bunx".split(" "));
// Wrapper options followed by a separate value.
const WRAPPER_VALUES = new Set("-n -u -k -s -I -P -L -d -C -S -E -a -p --package --signal --kill-after --unset --chdir".split(" "));
const GIT_READ = new Set(("status diff log show blame grep ls-files ls-tree rev-parse rev-list describe shortlog " +
  "cat-file merge-base name-rev for-each-ref show-ref diff-tree diff-index version help").split(" "));
const PACKAGE_CHANGES = new Set(("install i ci add remove rm uninstall un update upgrade up link unlink dedupe prune " +
  "publish version init create rebuild tidy get sync lock").split(" "));

// Split a command line into simple commands (lists of unquoted words).
// Substitutions are checked recursively, even inside double quotes.
function parse(src) {
  const commands = [];
  let words = [], word = null, i = 0;
  const endWord = () => { if (word !== null) words.push(word); word = null; };
  const endCommand = () => { endWord(); if (words.length) commands.push(words); words = []; };
  const add = (text) => { word = (word ?? "") + text; };

  // src[i] is just after an opening "(": return the content up to its match.
  const untilParen = () => {
    const from = i;
    let depth = 1, quote = null;
    for (; i < src.length; i++) {
      const c = src[i];
      if (c === "\\" && quote !== "'") i++;
      else if (quote) { if (c === quote) quote = null; }
      else if (c === "'" || c === '"') quote = c;
      else if (c === "(") depth++;
      else if (c === ")" && --depth === 0) return src.slice(from, i++);
    }
    return block("Command could not be analysed (unclosed parenthesis).");
  };
  const substitution = () => {
    if (src[i] === "`") {
      const end = src.indexOf("`", i + 1);
      if (end < 0) block("Command could not be analysed (unclosed backtick).");
      checkBash(src.slice(i + 1, end));
      i = end + 1;
    } else {
      i += 2;
      const inner = untilParen();
      if (!inner.startsWith("(")) checkBash(inner); // "((" is arithmetic
    }
    add("$SUB");
  };

  while (i < src.length) {
    const c = src[i];
    if (c === "\\") { if (src[i + 1] !== "\n") add(src[i + 1] ?? ""); i += 2; }
    else if (c === "'") {
      const end = src.indexOf("'", i + 1);
      if (end < 0) block("Command could not be analysed (unclosed quote).");
      add(src.slice(i + 1, end));
      i = end + 1;
    } else if (c === '"') {
      add("");
      for (i++; src[i] !== '"'; ) {
        if (i >= src.length) block("Command could not be analysed (unclosed quote).");
        if (src[i] === "\\") { add(src[i + 1] ?? ""); i += 2; }
        else if (src[i] === "`" || src.startsWith("$(", i)) substitution();
        else add(src[i++]);
      }
      i++;
    } else if (c === "`" || src.startsWith("$(", i)) substitution();
    else if ((c === "<" || c === ">") && src[i + 1] === "(") { i += 2; checkBash(untilParen()); add("$SUB"); }
    else if (c === ">" || src.startsWith("&>", i)) {
      endWord();
      const target = /^&?>{1,2}[|&]?\s*(?:(\d+|-|\/dev\/null)(?=[\s;|&)]|$))?/.exec(src.slice(i));
      if (!target) block("Writing to a file is forbidden (redirection).");
      if (!target[1] || (/^\d+$/.test(target[1]) && !target[0].includes(">&")))
        block("Writing to a file is forbidden (redirection).");
      i += target[0].length;
    } else if (c === "#" && word === null) { while (i < src.length && src[i] !== "\n") i++; }
    else if (";|&()\n".includes(c)) { endCommand(); i++; }
    else if (/\s/.test(c)) { endWord(); i++; }
    else if (c === "<") {
      endWord();
      i += /^<{1,3}-?&?/.exec(src.slice(i))[0].length;
      words.push("<");
    } else { add(c); i++; }
  }
  endCommand();
  return commands;
}

function checkBash(command) {
  for (const words of parse(command)) checkCommand(words);
}

function checkGit(args) {
  const git = "Only read-only git commands are allowed.";
  let i = 0;
  for (; args[i]?.startsWith("-"); i++) {
    if (args[i] === "-c" && !/^(color\.|core\.quotepath=|core\.pager=cat$)/i.test(args[i + 1] ?? "")) block(git);
    if (args[i].startsWith("--config-env")) block(git);
    if (["-C", "-c", "--git-dir", "--work-tree", "--namespace"].includes(args[i])) i++;
  }
  const [sub, ...rest] = args.slice(i);
  if (sub === undefined) return;
  if (rest.some((a) => /^--output(=|$)/.test(a))) block(git);
  if (GIT_READ.has(sub)) return;
  const first = rest[0] ?? "";
  const allowed = {
    branch: () => rest.every((a) => /^(-a|-r|-v|-vv|--all|--remotes|--show-current|--verbose|--no-color)$/.test(a)) ||
      /^(-l|--list|--contains|--no-contains|--merged|--no-merged|--points-at)/.test(first),
    tag: () => !first || /^(-l|--list|--contains|--merged|--points-at)/.test(first),
    stash: () => ["list", "show"].includes(first),
    worktree: () => first === "list",
    remote: () => !first || ["-v", "show", "get-url"].includes(first),
    config: () => /^(--get|--list$|-l$|get$|list$)/.test(first),
    reflog: () => !["expire", "delete", "drop"].includes(first),
  }[sub];
  if (!allowed?.()) block(git);
}

function checkCommand(words) {
  words = [...words];
  while (words.length && (KEYWORDS.has(words[0]) || /^\w+\+?=/.test(words[0]))) words.shift();
  if (!words.length) return;
  const name = words[0].split("/").pop();
  const input = words.indexOf("<"); // what follows is read from stdin, not an argument
  const args = words.slice(1, input > 0 ? input : undefined);
  const has = (re) => args.some((a) => re.test(a));

  if (name.startsWith("$")) block("The command name must be written out, not computed.");
  if (MUTATORS.has(name)) block(`"${name}" is forbidden for a read-only agent.`);
  if (name === "git") return checkGit(args);

  if (has(/^(--fix|--write|--updateSnapshot|--update-snapshots?|--snapshot-update|--in-place)(=|$)/))
    block("Auto-fix and snapshot updates modify files; run the check without this flag.");

  if (WRAPPERS.has(name)) {
    if (name === "command" && /^-[vV]$/.test(args[0] ?? "")) return;
    let i = 0;
    while (i < args.length && (args[i].startsWith("-") || /^\w+=/.test(args[i])))
      i += WRAPPER_VALUES.has(args[i]) ? 2 : 1;
    if (name === "timeout") i++;
    return checkCommand(args.slice(i));
  }

  if (/^(npm|pnpm|yarn|bun)$/.test(name)) {
    let i = 0;
    while (args[i]?.startsWith("-")) i += /^(--prefix|-C|--dir|--cwd|--filter|-w|--workspace)$/.test(args[i]) ? 2 : 1;
    if (PACKAGE_CHANGES.has(args[i]) || (name === "yarn" && !args.length)) block("Installing or changing packages is forbidden.");
    if (/^(exec|x|dlx)$/.test(args[i])) return checkCommand(["npx", ...args.slice(i + 1).filter((a) => a !== "--")]);
    return;
  }
  if (/^(pip3?|uv|poetry|pipenv|cargo|gem|bundle|composer|apt|apt-get|brew|go)$/.test(name)) {
    const sub = args.filter((a) => !a.startsWith("-"));
    if (sub[0] === "run") return checkCommand(sub.slice(1));
    if (PACKAGE_CHANGES.has(sub[0]) || (/^(uv|go)$/.test(name) && PACKAGE_CHANGES.has(sub[1]) && /^(pip|mod)$/.test(sub[0])))
      block("Installing or changing packages is forbidden.");
    if (sub[0] === "fmt" && !has(/^--check$/)) block("Formatting modifies files; use a check option.");
    return;
  }

  if (/^(bash|sh|zsh|dash|ksh)$/.test(name)) {
    if (has(/^-\w*c$/) || !args.length || args.every((a) => a.startsWith("-") && a !== "--version"))
      block("Inline shells are forbidden; run a script from the project.");
    return;
  }
  if (/^(node|deno|python[\d.]*|ruby|perl)$/.test(name)) {
    if (name.startsWith("python")) {
      let i = 0;
      while (i < args.length && args[i].startsWith("-")) {
        if (/^-[a-zA-Z]*m$/.test(args[i])) return checkCommand(args.slice(i + 1));
        i += /^(-W|-X)$/.test(args[i]) ? 2 : 1;
      }
    }
    const inline = name === "node" ? /^(-e|-p|-pe|--eval|--print)(=|$)/ : name.startsWith("python") ? /^-[a-zA-Z]*c$/ : /^(-\w*[eiE]\S*|eval)$/;
    const infoOnly = has(/^(--version|-v|-V|--help|--test)$/);
    if (has(inline) || (!infoOnly && (args[0] === "-" || args.every((a) => a.startsWith("-")))))
      block("Inline scripts are forbidden; run a script from the project.");
    return;
  }

  if (name === "sed" && has(/^-[a-zA-Z]*i/)) block("sed -i modifies files.");
  if (name === "curl" && has(/^(-\w*[oO]|--output|--remote-name)/)) block("Downloading to a file is forbidden.");
  if ((name === "prettier" || name === "gofmt") && has(/^-w$/)) block("Formatting modifies files; use a check option.");
  if (/^(jest|vitest)$/.test(name) && has(/^-u$/)) block("Snapshot updates modify files.");
  if ((name === "black" || (name === "ruff" && args[0] === "format")) && !has(/^(--check|--diff|--version)$/))
    block("Formatting modifies files; use --check.");
  if (name === "find") {
    if (has(/^(-delete|-fprint|-fls)/)) block("find must not modify files.");
    for (let i = 0; i < args.length; i++) {
      if (/^-(exec|ok)(dir)?$/.test(args[i])) {
        const end = args.findIndex((a, idx) => idx > i && (a === ";" || a === "+"));
        checkCommand(args.slice(i + 1, end >= 0 ? end : undefined));
        i = end >= 0 ? end : args.length;
      }
    }
  }
}

// --- Write / Edit -----------------------------------------------------------

// Resolve symlinks, including for a file that does not exist yet.
function realPath(p) {
  try {
    return realpathSync(p);
  } catch {
    const parent = path.dirname(p);
    return parent === p ? p : path.join(realPath(parent), path.basename(p));
  }
}

function isTestFile(rel, base) {
  return (
    // Folders: tests/, Tests/, MyApp.Tests/, testdata/...
    /(^|\/)([\w.-]+\.)?(tests?|__tests__|__snapshots__|testdata|e2e|cypress)\//i.test(rel) ||
    /(^|\/)spec\/.*\.rb$/.test(rel) ||
    // Files: a.test.ts, test_a.py, a_test.go, user_spec.rb, FooTest.java...
    /\.(test|spec|cy)\.[\w.]+$/.test(base) ||
    /^test_.*\.py$|^conftest\.py$|^tests\.rs$|_test\.(py|go|rs|rb|dart|exs|cc|cpp)$|_spec\.rb$/.test(base) ||
    /\wTests?\.(java|kt|cs|php|swift|scala)$/.test(base)
  );
}

function checkPath(filePath) {
  const rel = path.relative(realPath(root), realPath(path.resolve(root, filePath))).split(path.sep).join("/");
  // On Windows, path.relative() returns an absolute path when the drive differs.
  if (rel === ".." || rel.startsWith("../") || path.isAbsolute(rel)) block("File is outside the project.");
  const base = path.posix.basename(rel);
  const isKit = rel.startsWith(".claude/") || rel.startsWith("specs/") || /^CLAUDE(\.local)?\.md$/.test(base);

  if (mode === "specs-only") {
    if (!rel.startsWith("specs/")) block(`Only specs/ may be written, not ${rel}.`);
  } else if (mode === "docs-only") {
    const isDoc = /\.(md|mdx|rst|adoc|txt)$/i.test(base) || /^(README|CHANGELOG)$/i.test(base) || rel.startsWith("docs/");
    if (!isDoc || isKit) block(`${rel} is not a documentation file.`);
  } else if (mode === "no-tests") {
    if (isTestFile(rel, base)) block(`${rel} is a test file: report the problem, test-writer handles it.`);
    if (rel.startsWith("specs/")) block(`${rel} is a specification: report the problem instead.`);
  } else if (mode === "tests-only") {
    if (!isTestFile(rel, base) || isKit) block(`${rel} is not a test file: test-writer edits test files only.`);
  }
}

if (mode === "readonly-bash") {
  checkBash(String(input.tool_input?.command ?? ""));
} else if (["specs-only", "docs-only", "no-tests", "tests-only"].includes(mode)) {
  const filePath = input.tool_input?.file_path;
  if (!filePath) block("Missing file_path.");
  checkPath(filePath);
} else {
  block("Unknown guard mode.");
}