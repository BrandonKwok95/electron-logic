export abstract class BaseService {
  /** 子类可重写，用于异步初始化（如连接数据库、加载文件） */
  async onInit (): Promise<void> {
    return Promise.resolve()
  }

  protected log (msg: string) {
    console.log(`[${this.constructor.name}] ${msg}`)
  }
}
