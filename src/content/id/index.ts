import type { CardTranslation } from '../../core/localize.ts';
import { cs_basics } from './cs-basics.ts';
import { fullstackInterview } from './fullstackInterview.ts';
import { java_spring } from './java-spring.ts';
import { messaging } from './messaging.ts';
import { nestjs_prisma } from './nestjs-prisma.ts';
import { security } from './security.ts';
import { sql_db } from './sql-db.ts';
import { typescript_node } from './typescript-node.ts';
import { vue3 } from './vue3.ts';

/** All Indonesian card-content translations, keyed by card id. */
export const cardTranslationsId: Record<string, CardTranslation> = {
  ...typescript_node,
  ...nestjs_prisma,
  ...vue3,
  ...java_spring,
  ...security,
  ...sql_db,
  ...messaging,
  ...cs_basics,
  ...fullstackInterview,
};
