import { ipcRenderer, IpcRendererEvent } from 'electron'
import EventEmitter from 'events'

interface PendingRequest {
    resolve: (value: unknown) => void;
    reject: (reason: unknown) => void;
}

class LogicService {
  private logicEmitter = new EventEmitter()
  private pendingRequests = new Map<string, PendingRequest>()

  constructor () {
    this.initIpcListener()
  }

  private initIpcListener (): void {
    ipcRenderer.on('logic-service::response', (
      _event: IpcRendererEvent,
      payload: Service.LogicResponsePayload
    ) => {
      const { channel, data, requestId, error } = payload
      if (requestId && this.pendingRequests.has(requestId)) {
        const request = this.pendingRequests.get(requestId)
        if (request) {
          if (error) request.reject(error)
          else request.resolve(data)
          this.pendingRequests.delete(requestId)
        }
      }
      this.logicEmitter.emit(channel, data)
    })
  }

  public get count (): number {
    return this.pendingRequests.size
  }

  /** 监听逻辑层事件 */
  public on (channel: string, callback: (data: unknown) => void): () => void {
    this.logicEmitter.on(channel, callback)
    return () => {
      this.logicEmitter.removeListener(channel, callback)
    }
  }

  public invoke<T = unknown> (channel: string, data: object = {}): Promise<T> {
    const requestId = Math.random().toString(36).slice(2, 11)

    return new Promise<T>((resolve, reject) => {
      const request: PendingRequest = {
        resolve: (val: unknown) => resolve(val as T),
        reject: (err: unknown) => reject(err)
      }
      this.pendingRequests.set(requestId, request)
      const payload: Service.LogicRequestPayload = {
        channel,
        data,
        requestId
      }
      ipcRenderer.send('logic-service::request', payload)
    })
  }
}

const logicService = new LogicService()

export default logicService
