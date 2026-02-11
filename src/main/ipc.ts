import { ipcMain, webContents, BrowserWindow, IpcMainEvent } from 'electron'

// ipc流动
// logic-service::request -> logic-service::execute -> logic-service::report -> logic-service::response

export default function initLogic (logicWindow: BrowserWindow | null) {
  const taskRegistry = new Map()
  const pendingQueue: Service.LogicRequestPayload[] = []
  let isLogicReady = false
  ipcMain.on('logic-service::ready', () => {
    console.log('[Main] Logic Service is now Ready.')
    isLogicReady = true

    // 阻塞解除，清空并发送队列中的任务
    while (pendingQueue.length > 0) {
      const task = pendingQueue.shift()
      logicWindow?.webContents.send('logic-service::execute', task)
    }
  })
  ipcMain.on('logic-service::request', (event: IpcMainEvent, payload: Service.LogicRequestPayload) => {
    console.log('logic-service::request')
    const { channel, data, requestId } = payload
    const senderId = event.sender.id
    const internalId = `${senderId}-${requestId}`
    taskRegistry.set(internalId, {
      senderId,
      requestId
    })
    if (isLogicReady) {
      if (logicWindow) {
        logicWindow.webContents.send('logic-service::execute', {
          channel,
          data,
          internalId
        })
      }
    } else {
      console.log(`[Main] Logic not ready, queuing task: ${channel}`)
      pendingQueue.push(payload)
    }
  })

  ipcMain.on('logic-service::report', (event, { internalId, data, error }) => {
    const originalRequest = taskRegistry.get(internalId)
    if (originalRequest) {
      const { senderId, requestId } = originalRequest
      const targetWebContents = webContents.fromId(senderId)

      if (targetWebContents) {
        targetWebContents.send('logic-service::response', {
          data,
          requestId,
          error
        })
      }
      taskRegistry.delete(internalId)
    }
  })
}
