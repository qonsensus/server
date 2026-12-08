import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InstanceDataDto } from './dto/instance-data.dto.js';

@Injectable()
export class InstanceService {
  constructor(private readonly configService: ConfigService) {}

  getInstanceData(): InstanceDataDto {
    const tls = this.configService.getOrThrow<string>('INSTANCE_TLS') == 'true';
    const portEnv = this.configService.get<string>('INSTANCE_PORT');
    const port = portEnv ? Number.parseInt(portEnv) : undefined;
    const instanceData: InstanceDataDto = {
      fullUrl: '',
      id: this.configService.getOrThrow<string>('INSTANCE_ID'),
      tls,
      name: this.configService.getOrThrow<string>('INSTANCE_NAME'),
      host: this.configService.getOrThrow<string>('INSTANCE_HOST'),
      port,
    };
    const prefix = instanceData.tls ? 'https://' : 'http://';
    const suffix = instanceData.port ? `:${instanceData.port}` : '';
    instanceData.fullUrl = `${prefix}${instanceData.host}${suffix}`;
    return instanceData;
  }
}
