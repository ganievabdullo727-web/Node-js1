import { add, list, remove, search, help } from "./commands.js";

const [command, ...args] = process.argv.slice(2);

const commands = {
  add: () => add(args.join(" ")),
  list,
  remove: () => remove(args[0]),
  search: () => search(args.join(" ")),
  "--help": help
};

if (!Object.hasOwn(commands, command)) {
  console.error("Unknown command. Use --help");
  process.exit(1);
}

try {
  await commands[command]();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}