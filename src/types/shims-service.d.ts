declare global {
  namespace Service {
    interface LogicRequestPayload {
      channel: string;
      data: object;
      requestId: string;
    }

    interface LogicResponsePayload {
      channel: string;
      data: object;
      requestId: string;
      error: string;
    }
  }
}

export {}
