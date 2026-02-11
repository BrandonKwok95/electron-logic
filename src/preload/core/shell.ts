import { shell } from 'electron'

export default {
  openExternal: (url: string) => {
    shell.openExternal(url)
  }
}
