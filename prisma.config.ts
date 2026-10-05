import nextEnv from '@next/env';
import { definePrismaConfig } from '@prisma/cli-engine';
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';

nextEnv.loadEnvConfig(process.cwd());

export default definePrismaConfig({
  orm: ormConfig({
    contract: "./src/prisma/contract.prisma",
    db: {
      connection: process.env['DATABASE_URL_UNPOOLED'] ?? process.env['DATABASE_URL']!,
    },
  }),
});
