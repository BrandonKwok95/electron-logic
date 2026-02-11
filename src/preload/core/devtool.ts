import { ipcRenderer } from 'electron'

function openLogicDevtool () {
  ipcRenderer.send('devtool::open')
}

export default {
  openLogicDevtool
}
