'use strict'
import { app, ipcMain, BrowserWindow, Event } from 'electron'
import path from 'path'
import initLogic from './ipc'

if (process.env.NODE_ENV !== 'development') {
  global.__static = require('path').join(__dirname, '/static').replace(/\\/g, '\\\\')
}

let mainWindow: BrowserWindow | null = null
let logicWindow: BrowserWindow | null = null

function createMainWindow () {
  const winURL = process.env.NODE_ENV === 'development'
    ? 'http://localhost:9080/renderer.html'
    : `file://${path.join(__dirname, 'renderer.html')}`

  mainWindow = new BrowserWindow({
    width: 800,
    height: 800,
    useContentSize: true,
    webPreferences: {
      sandbox: false,
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  })
  console.log('尝试加载的预加载脚本路径是', path.join(__dirname, './preload.js'))

  mainWindow.loadURL(winURL)

  mainWindow.on('closed', () => {
    mainWindow = null
  })
  mainWindow.webContents.openDevTools()
}

function createLogicWindow () {
  const winURL = process.env.NODE_ENV === 'development'
    ? 'http://localhost:9080/dist/electron/logic.html'
    : `file://${path.join(__dirname, 'logic.html')}`

  logicWindow = new BrowserWindow({
    width: 330,
    height: 330,
    show: true,
    webPreferences: {
      sandbox: false,
      nodeIntegration: true,
      contextIsolation: false
    }
  })

  logicWindow.loadURL(winURL)
  initLogic(logicWindow)
  ipcMain.on('devtool::open', () => {
    logicWindow?.webContents.openDevTools({
      mode: 'detach',
      activate: true
    })
  })
}

app.on('ready', () => {
  createMainWindow()
  createLogicWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (mainWindow === null) {
    createMainWindow()
  }
})
