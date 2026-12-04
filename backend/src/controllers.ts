import { HealthController } from './controllers/health.controller';
import { IndexController } from './controllers/index.controller';
import { SchemaController } from './controllers/schema.controller';
import { UserController } from './controllers/user.controller';

export const CONTROLLERS = [IndexController, UserController, HealthController, SchemaController];
