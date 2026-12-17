declare module 'midtrans-client' {
  type Opts = { isProduction: boolean; serverKey: string; clientKey?: string }
  export class Snap {
    constructor(o: Opts)
    createTransaction(p: Record<string, unknown>): Promise<{ token: string; redirect_url: string }>
  }
  export class CoreApi {
    constructor(o: Opts)
    transaction: { status(orderId: string): Promise<Record<string, string>> }
  }
}
