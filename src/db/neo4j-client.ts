import neo4j from "neo4j-driver";
import type { Driver, Record as Neo4jRecord } from "neo4j-driver";

interface Neo4jConfig {
  uri: string;
  username: string;
  password: string;
  database: string;
  readOnly: boolean;
  schemaSampleSize: number;
}

export class Neo4jClient {
  private driver!: Driver;
  private config: Neo4jConfig;

  constructor(config: Neo4jConfig) {
    this.config = config;
    this.driver = neo4j.driver(
      config.uri,
      neo4j.auth.basic(config.username, config.password),
      {
        disableLosslessIntegers: true,
        maxConnectionPoolSize: 50,
        connectionAcquisitionTimeout: 5000
      }
    );
  }

  async verifyConnection(): Promise<void> {
    const session = this.driver.session({
      database: this.config.database
    });

    try {
      await session.run("RETURN 1 as test");
      console.log("Neo4j connection verified");
    } catch (error: any) {
      throw new Error("Neo4j verification failed: " + error.message);
    } finally {
      await session.close();
    }
  }

  async executeQuery(
    query: string,
    params?: Record<string, any>
  ): Promise<any[]> {
    const session = this.driver.session({
      database: this.config.database,
      defaultAccessMode: this.config.readOnly
        ? neo4j.session.READ
        : neo4j.session.WRITE
    });

    try {
      if (this.config.readOnly && this.isWriteQuery(query)) {
        throw new Error("Write operations disabled in read-only mode");
      }

      const result = await session.run(query, params);
      return result.records.map((record) => this.recordToObject(record));
    } finally {
      await session.close();
    }
  }

  private isWriteQuery(query: string): boolean {
    const writeKeywords = [
      "CREATE", "MERGE", "DELETE", "SET",
      "DROP", "ALTER", "REMOVE"
    ];
    const upperQuery = query.toUpperCase().trim();
    return writeKeywords.some((kw) => upperQuery.startsWith(kw));
  }

  private recordToObject(record: Neo4jRecord): any {
    const obj: any = {};
    for (const key of record.keys) {
      const value = record.get(key);
      obj[key] = this.serializeValue(value);
    }
    return obj;
  }

  private serializeValue(value: any): any {
    if (value === null || value === undefined) return value;

    if (neo4j.isInt(value)) {
      return value.toNumber?.() || value.toString();
    }

    if (Array.isArray(value)) {
      return value.map((v) => this.serializeValue(v));
    }

    if (typeof value === "object") {
      if (value.constructor.name.includes("Node")) {
        return {
          id: value.identity?.toNumber?.() || value.identity,
          labels: value.labels,
          properties: value.properties
        };
      }

      if (value.constructor.name.includes("Relationship")) {
        return {
          id: value.identity?.toNumber?.() || value.identity,
          type: value.type,
          startNodeId: value.start?.toNumber?.() || value.start,
          endNodeId: value.end?.toNumber?.() || value.end,
          properties: value.properties
        };
      }

      const result: any = {};
      for (const [k, v] of Object.entries(value)) {
        result[k] = this.serializeValue(v);
      }
      return result;
    }

    return value;
  }

  async close(): Promise<void> {
    if (this.driver) {
      await this.driver.close();
    }
  }
}
