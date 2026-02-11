import { Service, Inject } from '../di/container'
import { LogicAction } from '../router'
import { BaseService } from './BaseService'
import { DbService } from './DbService'

@Service()
export class UserService extends BaseService {
  @Inject(DbService)
  private db!: DbService

  @LogicAction('User.GetInfo')
  async getInfo (params: { id: number }) {
    const data = await this.db.query(`SELECT NAME FROM USERS WHERE ID = ${params.id}`)
    return { id: params.id, name: 'Gemini', dbResult: data }
  }
}
