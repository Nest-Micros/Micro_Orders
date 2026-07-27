import 'dotenv/config';

import * as joi from 'joi';

interface EnvVars {
  PORT: number;
  MONGO: string;
  NATS_URL: string[];
}

const envsSchema = joi.object({
  PORT: joi.number().required(),
  MONGO: joi.string().required(),
  NATS_URL: joi.array().items(joi.string()).required(),
})
.unknown(true);

const { error, value } = envsSchema.validate( {
  ...process.env,
  NATS_URL: process.env?.NATS_URL?.split(',') || [],
} );


if ( error ) {
  throw new Error(`Config validation error: ${ error.message }`);
}

const envVars:EnvVars = value;


export const envs = {
  port: envVars.PORT, 
  mongo: envVars.MONGO,
  natsUrl: envVars.NATS_URL,
};