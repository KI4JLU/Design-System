// JLU: Base UI guards its dev-only checks with `process.env.NODE_ENV`, which the consumer's
// bundler replaces. The library build's declaration step has no Node types, so this names it.
declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV?: string;
  }
  interface Process {
    env: ProcessEnv;
  }
}
// eslint-disable-next-line no-var
declare var process: NodeJS.Process;
