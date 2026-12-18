import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  constructor(private readonly configService:ConfigService){

  }
  getHello(): string {
    return 'Hello Meghana!';
  }

  getAppConfig(){
    const port=this.configService.get<string>('PORT');
    const env=this.configService.get<string>('NODE_ENV');
    console.log("port",port,"env",env)
    return {port,env}
  }
}
