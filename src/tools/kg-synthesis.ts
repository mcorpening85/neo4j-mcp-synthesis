/**
 * kg-synthesis MCP Tools
 * Tools for ingesting transcripts and extracting knowledge concepts
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { Neo4jClient } from '../db/neo4j-client.js';
import { VTTParser, type VTTSegment } from '../utils/vtt-parser.js';
import { KgSynthesisClient } from '../services/kg-synthesis-client.js';
import { KgSchema } from '../db/kg-schema.js';

export function registerKgSynthesisTools(
  server: McpServer,
  neo4jClient: Neo4jClient,
  env: { ANTHROPIC_API_KEY?: string }
): void {
  if (!env.ANTHROPIC_API_KEY) {
    console.warn('ANTHROPIC_API_KEY not set, kg-synthesis tools will not work');
    return;
  }

  const synthesisClient = new KgSynthesisClient(env.ANTHROPIC_API_KEY);

  // ingest-source: Upload and parse a transcript
  server.tool(
    'ingest-source',
    {
      sourceId: z
        .string()
        .describe('Unique identifier for this source (e.g., "vanguard-session-1")'),
      filename: z.string().describe('Filename of the source (e.g., "ai-vanguard-session-1.vtt")'),
      content: z.string().describe('Full text content of the transcript or document'),
      sourceType: z
        .enum(['vtt', 'transcript', 'markdown', 'text'])
        .optional()
        .describe('Type of source format')
    },
    async ({ sourceId, filename, content, sourceType = 'vtt' }) => {
      try {
        // Parse transcript
        let segments: VTTSegment[] = [];
        if (sourceType === 'vtt') {
          segments = VTTParser.parse(content);
        } else {
          // For non-VTT formats, treat as text with basic splitting
          console.log('Non-VTT format specified, treating as raw text');
        }

        // Filter to focused content
        const focusedSegments = VTTParser.filterFocused(segments);

        // Get metadata
        const context = VTTParser.getSummaryContext(focusedSegments);

        // Store source in Neo4j
        await KgSchema.storeSource(neo4jClient, sourceId, {
          filename,
          title: `AI Vanguard Session - ${sourceId}`,
          type: sourceType,
          timeRange: context.timeRange,
          speakers: context.speakers
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  status: 'ingested',
                  sourceId,
                  filename,
                  totalSegments: segments.length,
                  focusedSegments: focusedSegments.length,
                  speakers: context.speakers,
                  timeRange: context.timeRange,
                  topics: context.topicMentions,
                  message: 'Source ingested successfully. Now use process-source to extract concepts.'
                },
                null,
                2
              )
            }
          ]
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: 'text',
              text: `Ingest error: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // process-source: Extract concepts from ingested source
  server.tool(
    'process-source',
    {
      sourceId: z.string().describe('ID of the source to process (from ingest-source)'),
      content: z.string().describe('Full transcript content for processing'),
      minConfidence: z
        .enum(['high', 'medium', 'low'])
        .optional()
        .describe('Minimum confidence level for concepts (default: medium)')
    },
    async ({ sourceId, content, minConfidence = 'medium' }) => {
      try {
        // Parse transcript
        const segments = VTTParser.parse(content);
        const focusedSegments = VTTParser.filterFocused(segments);
        const context = VTTParser.getSummaryContext(focusedSegments);

        // Prepare transcript for Claude
        const transcriptText = focusedSegments
          .map(
            seg =>
              `[${seg.startTime}] ${seg.speaker}: ${seg.text}`
          )
          .join('\n\n');

        // Extract concepts using Claude
        let result = await synthesisClient.extractConcepts(transcriptText, {
          source: sourceId,
          timeRange: context.timeRange,
          speakers: context.speakers
        });

        // Filter by confidence
        result = synthesisClient.filterByConfidence(result, minConfidence);

        // Deduplicate
        result = synthesisClient.deduplicateConcepts(result);

        // Store in Neo4j
        for (const concept of result.concepts) {
          await KgSchema.storeConcept(neo4jClient, concept, sourceId);
        }

        for (const relationship of result.relationships) {
          await KgSchema.storeRelationship(neo4jClient, relationship, sourceId);
        }

        for (const insight of result.insights) {
          await KgSchema.storeInsight(neo4jClient, insight, sourceId);
        }

        // Update source stats
        await KgSchema.updateSourceStats(
          neo4jClient,
          sourceId,
          result.concepts.length,
          result.relationships.length
        );

        // Generate summary
        const summary = synthesisClient.summarizeExtraction(result);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  status: 'processed',
                  sourceId,
                  extraction: {
                    totalConcepts: summary.totalConcepts,
                    conceptsByType: summary.conceptsByType,
                    relationships: summary.relationshipCount,
                    insights: summary.insightCount
                  },
                  minConfidenceFilter: minConfidence,
                  message: 'Concepts extracted and stored in Neo4j. Use search-concepts or get-concept to explore.',
                  nextSteps: [
                    'search-concepts to find specific concept types',
                    'get-concept to view details and relationships',
                    'list-insights to review participant observations'
                  ]
                },
                null,
                2
              )
            }
          ]
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: 'text',
              text: `Processing error: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // search-concepts: Find concepts by keyword or type
  server.tool(
    'search-concepts',
    {
      query: z
        .string()
        .describe('Keyword to search for in concept names and descriptions'),
      type: z
        .enum([
          'Framework',
          'Principle',
          'Problem',
          'Contradiction',
          'Metaphor',
          'Organization',
          'Person',
          'Pattern'
        ])
        .optional()
        .describe('Filter by concept type'),
      limit: z.number().optional().describe('Maximum results to return (default: 20)')
    },
    async ({ query, type, limit = 20 }) => {
      try {
        let results;

        if (type) {
          results = await KgSchema.getConceptsByType(neo4jClient, type);
          // Filter by query if provided
          if (query) {
            results = results.filter(
              c =>
                c.name.toLowerCase().includes(query.toLowerCase()) ||
                c.description.toLowerCase().includes(query.toLowerCase())
            );
          }
        } else {
          results = await KgSchema.searchConcepts(neo4jClient, query, limit);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  query,
                  type: type || 'any',
                  resultCount: results.length,
                  results: results.slice(0, limit)
                },
                null,
                2
              )
            }
          ]
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: 'text',
              text: `Search error: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // get-concept: Get detailed view of a concept with relationships
  server.tool(
    'get-concept',
    {
      conceptId: z.string().describe('ID of the concept to retrieve')
    },
    async ({ conceptId }) => {
      try {
        const result = await KgSchema.getConceptWithRelationships(neo4jClient, conceptId);

        if (!result) {
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify({ error: 'Concept not found', conceptId })
              }
            ],
            isError: true
          };
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  concept: result.concept,
                  relatedConcepts: result.relatedConcepts
                },
                null,
                2
              )
            }
          ]
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: 'text',
              text: `Retrieval error: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // list-insights: Get all insights from a source
  server.tool(
    'list-insights',
    {
      sourceId: z.string().describe('ID of the source to get insights from'),
      category: z
        .enum(['Problem', 'Pattern', 'Contradiction', 'Opportunity', 'Question'])
        .optional()
        .describe('Filter by insight category')
    },
    async ({ sourceId, category }) => {
      try {
        let insights = await KgSchema.getSourceInsights(neo4jClient, sourceId);

        if (category) {
          insights = insights.filter(i => i.category === category);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                {
                  sourceId,
                  category: category || 'all',
                  count: insights.length,
                  insights
                },
                null,
                2
              )
            }
          ]
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: 'text',
              text: `Insights retrieval error: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );
}
