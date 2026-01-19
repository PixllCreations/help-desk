import "reflect-metadata";

import { container } from "tsyringe";
import {
  configureRepositoryModule,
  configureServicesModule,
  configureUseCasesModule,
  configureControllerModule,
} from "./modules";

export function initContainer(): void {
  configureRepositoryModule();
  configureServicesModule();
  configureUseCasesModule();
  configureControllerModule();
}

initContainer();

export { container };
