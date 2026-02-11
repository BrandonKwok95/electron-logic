import { Service } from '../di/container'
import { BaseService } from './BaseService'

@Service()
export class DbService extends BaseService {
  async onInit () {
    this.log('Database connecting...')
    await new Promise(resolve => setTimeout(resolve, 100)) // 模拟异步连接
    this.log('Database connected.')
  }

  async query (sql: string) {
    return `Data from [${sql}]`
  }
}
