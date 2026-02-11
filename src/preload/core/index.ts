import shell from './shell'
import { versionInfo } from './const'
import ipcLogic from './ipcLogic'
import devtool from './devtool'
import { contextBridge } from 'electron'

const NATIVE = {
  versionInfo,
  shell,
  ipcLogic: {
    invoke: (channel: string, data: object) => ipcLogic.invoke(channel, data),
    on: (channel: string, callback: (data: any) => void) => ipcLogic.on(channel, callback),
    getCount: () => ipcLogic.count
  },
  devtool
}

contextBridge.exposeInMainWorld('K_NATIVE', NATIVE)

console.log('Preload script loaded successfully!')
