import { createCLI } from './commands';

const program = createCLI();
program.parse(process.argv);