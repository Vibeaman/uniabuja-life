import { chatHandler, redisStore } from '../server/chat.mjs';
const env = process.env;
export default chatHandler(redisStore(env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL,
  env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN));
