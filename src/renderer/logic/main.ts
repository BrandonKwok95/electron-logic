import LogicCenter from '../../logic'

function mountDom () {
  const heading = document.createElement('h1')
  heading.textContent = 'logic进程调试1'
  const app = document.querySelector('#app')
  app?.appendChild(heading)
}

async function init () {
  const instance = new LogicCenter()
  await instance.bootstrap()
  mountDom()
}

init()
