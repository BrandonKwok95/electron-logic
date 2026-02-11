export const ROUTE_REGISTRY = new Map<string, { target: any; propertyKey: string }>()

/** @LogicAction 装饰器：标记方法为可调用的 Action */
export function LogicAction (actionName: string) {
  return function (target: any, propertyKey: string) {
    ROUTE_REGISTRY.set(actionName, {
      target: target.constructor,
      propertyKey
    })
  }
}
