import { createApp } from './src/app.js';
import { ENV } from './src/config/env.js';

const app = createApp();

app.listen(ENV.PORT, () => {
  console.log(`🚀 Grofinity API server running on port ${ENV.PORT} [${ENV.NODE_ENV}]`);
  console.log(`📡 Health check available at: http://localhost:${ENV.PORT}/api/health`);
});

