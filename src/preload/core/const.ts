import { version } from 'vue'

export const versionInfo = {
  electronVersion: process.versions.electron,
  nodeVersion: process.versions.node,
  chromeVersion: process.versions.chrome,
  vueVersion: version,
  platform: process.platform
}
