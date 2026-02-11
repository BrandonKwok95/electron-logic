import { ipcRenderer } from 'electron'
import { container, Constructor, SERVICE_POOL } from './di/container'
import { ROUTE_REGISTRY } from './router'
import { DbService } from './services/DbService'
import { UserService } from './services/UserService'

const SERVICES_TO_LOAD: Constructor[] = [
  DbService,
  UserService
]

export default class LogicCenter {
  public async bootstrap () {
    try {
      this.log('Bootstrapping services...')
      for (const Service of SERVICE_POOL) {
        await container.get(Service)
      }
      this.log('All services initialized. Listening for IPC...')
      this.listen()
      ipcRenderer.send('logic-service::ready')
      console.log(123)
    } catch (err) {
      console.error('LogicCenter Bootstrap Failed:', err)
    }
  }

  private listen () {
    ipcRenderer.on('logic-service::execute', async (event, { channel, data, internalId }) => {
      try {
        const route = ROUTE_REGISTRY.get(channel)
        if (!route) throw new Error(`Action "${channel}" not found`)
        const instance = container.getSync(route.target)
        const result = await (instance as any)[route.propertyKey](data)
        ipcRenderer.send('logic-service::report', { internalId, data: result, error: null })
      } catch (err: any) {
        ipcRenderer.send('logic-service::report', { internalId, data: null, error: err.message })
      }
    })
  }

  private log (msg: string) {
    console.log(`%c[LogicCenter]%c ${msg}`, 'color: #4CAF50; font-weight: bold', 'color: default')
  }
}
