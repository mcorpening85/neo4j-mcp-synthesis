/**
 * kg-synthesis Neo4j Schema
 * Defines the node and relationship structure for knowledge graph storage
 */

import type { Neo4jClient } from './neo4j-client.js';
import type { ExtractedConcept, ExtractedRelationship, ExtractedInsight } from '../services/kg-synthesis-client.js';

export class KgSchema {
  /**
   * Initialize kg-synthesis schema in Neo4j
   * Creates indexes for efficient querying
   */
  static async initialize(client: Neo4jClient): Promise<void> {
    // Create indexes on common query fields
    const indexes = [
      'CREATE INDEX IF NOT EXISTS FOR (c:Concept) ON (c.name)',
      'CREATE INDEX IF NOT EXISTS FOR (c:Concept) ON (c.type)',
      'CREATE INDEX IF NOT EXISTS FOR (s:Source) ON (s.sourceId)',
      'CREATE INDEX IF NOT EXISTS FOR (f:Framework) ON (f.name)',
      'CREATE INDEX IF NOT EXISTS FOR (p:Problem) ON (p.name)'
    ];

    for (const indexQuery of indexes) {
      try {
        await client.executeQuery(indexQuery);
      } catch (error) {
        // Index might already exist, that's fine
        console.log(`Index creation note: ${(error as Error).message}`);
      }
    }
  }

  /**
   * Store a concept in the graph
   */
  static async storeConcept(
    client: Neo4jClient,
    concept: ExtractedConcept,
    sourceId: string
  ): Promise<void> {
    // Map concept type to Neo4j label
    const labels = ['Concept', concept.type];

    const query = `
      MERGE (c:Concept {conceptId: $conceptId})
      SET c.name = $name,
          c.type = $type,
          c.description = $description,
          c.context = $context,
          c.confidence = $confidence,
          c.created = COALESCE(c.created, datetime()),
          c.lastUpdated = datetime()
      WITH c
      MATCH (s:Source {sourceId: $sourceId})
      MERGE (c)-[:FROM_SOURCE]->(s)
      RETURN c
    `;

    await client.executeQuery(query, {
      conceptId: concept.id,
      name: concept.name,
      type: concept.type,
      description: concept.description,
      context: concept.context,
      confidence: concept.confidence,
      sourceId
    });
  }

  /**
   * Store a relationship between concepts
   */
  static async storeRelationship(
    client: Neo4jClient,
    relationship: ExtractedRelationship,
    sourceId: string
  ): Promise<void> {
    const query = `
      MATCH (source:Concept {conceptId: $sourceId})
      MATCH (target:Concept {conceptId: $targetId})
      MERGE (source)-[rel:RELATES_TO {type: $relationType}]->(target)
      SET rel.evidence = $evidence,
          rel.source = $sourceId,
          rel.lastUpdated = datetime()
      RETURN rel
    `;

    await client.executeQuery(query, {
      sourceId: relationship.source,
      targetId: relationship.target,
      relationType: relationship.type,
      evidence: relationship.evidence
    });
  }

  /**
   * Store an insight as a node linking to relevant concepts
   */
  static async storeInsight(
    client: Neo4jClient,
    insight: ExtractedInsight,
    sourceId: string
  ): Promise<void> {
    const query = `
      CREATE (i:Insight {
        insightId: randomUUID(),
        category: $category,
        statement: $statement,
        speaker: $speaker,
        implication: $implication,
        created: datetime()
      })
      WITH i
      MATCH (s:Source {sourceId: $sourceId})
      CREATE (i)-[:FROM_SOURCE]->(s)
      RETURN i
    `;

    await client.executeQuery(query, {
      category: insight.category,
      statement: insight.statement,
      speaker: insight.speaker || 'Facilitator',
      implication: insight.implication,
      sourceId
    });
  }

  /**
   * Store a source (transcript/document)
   */
  static async storeSource(
    client: Neo4jClient,
    sourceId: string,
    metadata: {
      filename: string;
      title: string;
      type: string;
      timeRange: string;
      speakers: string[];
    }
  ): Promise<void> {
    const query = `
      MERGE (s:Source {sourceId: $sourceId})
      SET s.filename = $filename,
          s.title = $title,
          s.type = $type,
          s.timeRange = $timeRange,
          s.speakers = $speakers,
          s.ingested = datetime(),
          s.conceptCount = 0,
          s.relationshipCount = 0
      RETURN s
    `;

    await client.executeQuery(query, {
      sourceId,
      filename: metadata.filename,
      title: metadata.title,
      type: metadata.type,
      timeRange: metadata.timeRange,
      speakers: metadata.speakers
    });
  }

  /**
   * Update source with concept/relationship counts
   */
  static async updateSourceStats(
    client: Neo4jClient,
    sourceId: string,
    conceptCount: number,
    relationshipCount: number
  ): Promise<void> {
    const query = `
      MATCH (s:Source {sourceId: $sourceId})
      SET s.conceptCount = s.conceptCount + $conceptCount,
          s.relationshipCount = s.relationshipCount + $relationshipCount,
          s.lastProcessed = datetime()
      RETURN s
    `;

    await client.executeQuery(query, {
      sourceId,
      conceptCount,
      relationshipCount
    });
  }

  /**
   * Query: Get all concepts by type
   */
  static async getConceptsByType(
    client: Neo4jClient,
    type: string
  ): Promise<ExtractedConcept[]> {
    const query = `
      MATCH (c:Concept {type: $type})
      RETURN c.conceptId as id, c.type as type, c.name as name,
             c.description as description, c.context as context,
             c.confidence as confidence
      ORDER BY c.name
    `;

    const results = await client.executeQuery(query, { type });
    return results as ExtractedConcept[];
  }

  /**
   * Query: Get concept with relationships
   */
  static async getConceptWithRelationships(
    client: Neo4jClient,
    conceptId: string
  ): Promise<{
    concept: ExtractedConcept;
    relatedConcepts: Array<{ concept: ExtractedConcept; relationshipType: string }>;
  } | null> {
    const query = `
      MATCH (c:Concept {conceptId: $conceptId})
      WITH c
      MATCH (c)-[r:RELATES_TO]->(related:Concept)
      RETURN c.conceptId as conceptId, c.type as cType, c.name as cName,
             c.description as cDesc, c.context as cContext, c.confidence as cConf,
             collect({
               id: related.conceptId,
               type: related.type,
               name: related.name,
               description: related.description,
               context: related.context,
               confidence: related.confidence,
               relationshipType: r.type
             }) as related
    `;

    const results = await client.executeQuery(query, { conceptId });

    if (results.length === 0) {
      return null;
    }

    const row = results[0] as {
      conceptId: string;
      cType: string;
      cName: string;
      cDesc: string;
      cContext: string;
      cConf: string;
      related: Array<{ relationshipType: string; id: string; type: string; name: string; description: string; context: string; confidence: string }>;
    };

    return {
      concept: {
        id: row.conceptId,
        type: row.cType as ExtractedConcept['type'],
        name: row.cName,
        description: row.cDesc,
        context: row.cContext,
        confidence: row.cConf as 'high' | 'medium' | 'low'
      },
      relatedConcepts: row.related.map(r => ({
        concept: {
          id: r.id,
          type: r.type as ExtractedConcept['type'],
          name: r.name,
          description: r.description,
          context: r.context,
          confidence: r.confidence as 'high' | 'medium' | 'low'
        },
        relationshipType: r.relationshipType
      }))
    };
  }

  /**
   * Query: Find concepts by keyword
   */
  static async searchConcepts(
    client: Neo4jClient,
    keyword: string,
    limit: number = 20
  ): Promise<ExtractedConcept[]> {
    const query = `
      MATCH (c:Concept)
      WHERE c.name =~ $pattern OR c.description =~ $pattern
      RETURN c.conceptId as id, c.type as type, c.name as name,
             c.description as description, c.context as context,
             c.confidence as confidence
      LIMIT $limit
    `;

    const pattern = `(?i).*${keyword}.*`;
    const results = await client.executeQuery(query, { pattern, limit });
    return results as ExtractedConcept[];
  }

  /**
   * Query: Get insights from source
   */
  static async getSourceInsights(
    client: Neo4jClient,
    sourceId: string
  ): Promise<ExtractedInsight[]> {
    const query = `
      MATCH (i:Insight)-[:FROM_SOURCE]->(s:Source {sourceId: $sourceId})
      RETURN i.category as category, i.statement as statement,
             i.speaker as speaker, i.implication as implication
      ORDER BY i.created DESC
    `;

    const results = await client.executeQuery(query, { sourceId });
    return results as ExtractedInsight[];
  }
}
