import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;
  const appService = {
    getAppConfig: vi.fn().mockReturnValue({ port: '3000', env: 'test' }),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: AppService, useValue: appService }],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return application configuration', () => {
      expect(appController.getConfig()).toEqual({ port: '3000', env: 'test' });
      expect(appService.getAppConfig).toHaveBeenCalledOnce();
    });
  });
});
