import { BaseService } from '../services/BaseService'

export type Constructor<T = any> = new (...args: any[]) => T;

export const SERVICE_POOL = new Set<Constructor>()
const INSTANCES_MAP = new Map<Constructor, any>()

export class Container {
  // 获取单例，若不存在则创建
  async get<T> (Target: Constructor<T>): Promise<T> {
    if (!INSTANCES_MAP.has(Target)) {
      const instance = new Target()
      if (instance instanceof BaseService) {
        await instance.onInit()
      }
      INSTANCES_MAP.set(Target, instance)
    }
    return INSTANCES_MAP.get(Target)
  }

  getSync<T> (Target: Constructor<T>): T {
    const inst = INSTANCES_MAP.get(Target)
    if (!inst) throw new Error(`Service ${Target.name} not initialized!`)
    return inst
  }
}

export const container = new Container()

/** @Service 装饰器：标记类为服务 */
export function Service () {
  return function (constructor: Constructor) {
    SERVICE_POOL.add(constructor)
  }
}

/** @Inject 装饰器：属性注入 */
export function Inject (ServiceClass: Constructor) {
  return function (target: any, propertyKey: string) {
    Object.defineProperty(target, propertyKey, {
      get: () => container.getSync(ServiceClass),
      enumerable: true,
      configurable: true
    })
  }
}
