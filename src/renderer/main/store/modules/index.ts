interface ModuleObject {
    [key: string]: any;
}

const files = require.context('.', false, /\.(ts|js)$/)
const modules: ModuleObject = {}

files.keys().forEach((key: string) => {
  if (key === './index.ts' || key === './index.ts') return
  const moduleName = key.replace(/(\.\/|\.ts|\.js)/g, '')
  modules[moduleName] = files(key).default
})

export default modules
