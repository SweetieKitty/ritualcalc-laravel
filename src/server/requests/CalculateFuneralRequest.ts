export interface RawClientPayload {
  name: unknown;
  age: unknown;
}

export interface RawCalculateFuneralPayload {
  clients: RawClientPayload[] | null;
  clientName: unknown;
  age: unknown;
  coffinMaterial: unknown;
  hasOrchestra: unknown;
  winterDigging: unknown;
  selectedExtras: unknown;
  quantity: unknown;
}

export class CalculateFuneralRequest {
  public readonly raw: RawCalculateFuneralPayload;

  constructor(body: unknown) {
    const safeBody =
      body !== null && typeof body === 'object' && !Array.isArray(body)
        ? (body as Record<string, unknown>)
        : {};

    let parsedClients: RawClientPayload[] | null = null;
    if (Array.isArray(safeBody.clients)) {
      parsedClients = safeBody.clients.map((entry) => {
        if (entry !== null && typeof entry === 'object' && !Array.isArray(entry)) {
          const item = entry as Record<string, unknown>;
          return {
            name: item.name,
            age: item.age,
          };
        }
        return { name: undefined, age: undefined };
      });
    }

    this.raw = {
      clients: parsedClients,
      clientName: safeBody.clientName,
      age: safeBody.age,
      coffinMaterial: safeBody.coffinMaterial,
      hasOrchestra: safeBody.hasOrchestra,
      winterDigging: safeBody.winterDigging,
      selectedExtras: safeBody.selectedExtras,
      quantity: safeBody.quantity ?? (parsedClients ? parsedClients.length : 1),
    };
  }

  public static fromHttpBody(body: unknown): CalculateFuneralRequest {
    return new CalculateFuneralRequest(body);
  }
}
