import next from "eslint-config-next";

const config = [
  { ignores: [".next/**", "node_modules/**", "prototypes/**", "next.config.ts"] },
  ...next,
];

export default config;
