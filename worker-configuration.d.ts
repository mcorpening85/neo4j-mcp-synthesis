interface Env {
  NEO4J_URI: string;
  NEO4J_USERNAME: string;
  NEO4J_PASSWORD: string;
  NEO4J_DATABASE?: string;
  ANTHROPIC_API_KEY?: string;
  AGENT: DurableObjectNamespace;
}

interface DurableObjectNamespace {
  get(id: DurableObjectId): DurableObjectStub;
  newId(): DurableObjectId;
  newIdFromName(name: string): DurableObjectId;
  idFromName(name: string): DurableObjectId;
  idFromString(id: string): DurableObjectId;
}

interface DurableObjectStub {
  fetch(request: Request, init?: RequestInit): Promise<Response>;
  id: DurableObjectId;
  state: { waitUntil(promise: Promise<unknown>): void };
}

interface DurableObjectId {
  toString(): string;
  equals(other: DurableObjectId): boolean;
}

interface DurableObjectState {
  id: DurableObjectId;
  waitUntil(promise: Promise<unknown>): void;
  blockConcurrencyWhile<T>(callback: () => Promise<T>): Promise<T>;
  getWebSocketAutoResponse(): WebSocketAutoResponse | null;
  setWebSocketAutoResponse(response?: WebSocketAutoResponse): void;
  storage: DurableObjectStorage;
}

interface DurableObjectStorage {
  get(key: string): Promise<unknown>;
  get<T>(keys: string[]): Promise<Map<string, T>>;
  getMultiple<T>(keys: string[]): Promise<Map<string, T>>;
  put(key: string, value: unknown): Promise<void>;
  put<T>(entries: Map<string, T>): Promise<void>;
  put<T>(entries: Record<string, T>): Promise<void>;
  delete(key: string): Promise<boolean>;
  delete(keys: string[]): Promise<number>;
  deleteMultiple(keys: string[]): Promise<number>;
  list(options?: { prefix?: string; limit?: number; reverse?: boolean }): Promise<Map<string, unknown>>;
  transaction<T>(closure: () => Promise<T>): Promise<T>;
  getAlarm(): Promise<number | null>;
  setAlarm(scheduledTime: number): Promise<void>;
  deleteAlarm(): Promise<void>;
}

interface WebSocketAutoResponse {
  status?: number;
  headers?: Record<string, string>;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}
