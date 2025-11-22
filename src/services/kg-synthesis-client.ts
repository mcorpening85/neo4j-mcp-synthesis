/**
 * kg-synthesis Client
 * Handles Claude API calls for concept extraction from transcripts
 */

import { buildExtractionPrompt } from '../utils/extraction-prompt.js';

export interface ExtractedConcept {
  id: string;
  type: 'Framework' | 'Principle' | 'Problem' | 'Contradiction' | 'Metaphor' | 'Organization' | 'Person' | 'Pattern';
  name: string;
  description: string;
  context: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface ExtractedRelationship {
  source: string;
  target: string;
  type: string;
  evidence: string;
}

export interface ExtractedInsight {
  category: 'Problem' | 'Pattern' | 'Contradiction' | 'Opportunity' | 'Question';
  statement: string;
  speaker?: string;
  implication: string;
}

export interface ExtractionResult {
  concepts: ExtractedConcept[];
  relationships: ExtractedRelationship[];
  insights: ExtractedInsight[];
}

export class KgSynthesisClient {
  private apiKey: string;
  private model: string = 'claude-3-5-sonnet-20241022';

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY environment variable required');
    }
    this.apiKey = apiKey;
  }

  /**
   * Extract concepts from transcript using Claude
   */
  async extractConcepts(
    transcriptContent: string,
    context: {
      source: string;
      timeRange: string;
      speakers: string[];
    }
  ): Promise<ExtractionResult> {
    const prompt = buildExtractionPrompt(transcriptContent, context);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: 4000,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ]
        })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Claude API error: ${response.status} - ${error}`);
      }

      const data = await response.json() as {
        content: Array<{ type: string; text: string }>;
      };

      // Extract JSON from response
      const content = data.content[0];
      if (content.type !== 'text') {
        throw new Error('Unexpected response format from Claude');
      }

      // Parse JSON response
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in Claude response');
      }

      const result = JSON.parse(jsonMatch[0]) as ExtractionResult;

      // Validate structure
      if (!Array.isArray(result.concepts) || !Array.isArray(result.relationships)) {
        throw new Error('Invalid extraction result structure');
      }

      return result;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Concept extraction failed: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Filter concepts by confidence level
   */
  filterByConfidence(result: ExtractionResult, minConfidence: 'high' | 'medium' | 'low' = 'medium'): ExtractionResult {
    const confidenceLevels = { high: 3, medium: 2, low: 1 };
    const minLevel = confidenceLevels[minConfidence];

    const filtered = result.concepts.filter(
      c => confidenceLevels[c.confidence] >= minLevel
    );
    const filteredIds = new Set(filtered.map(c => c.id));

    return {
      concepts: filtered,
      relationships: result.relationships.filter(
        r => filteredIds.has(r.source) && filteredIds.has(r.target)
      ),
      insights: result.insights
    };
  }

  /**
   * Deduplicate similar concepts by name/type
   */
  deduplicateConcepts(result: ExtractionResult): ExtractionResult {
    const seen = new Map<string, ExtractedConcept>();
    const idMapping = new Map<string, string>();

    // Keep concepts, merging duplicates
    const dedupConcepts: ExtractedConcept[] = [];
    for (const concept of result.concepts) {
      const key = `${concept.type}:${concept.name.toLowerCase()}`;

      if (seen.has(key)) {
        const existing = seen.get(key)!;
        idMapping.set(concept.id, existing.id);
        // Merge confidence (upgrade to higher confidence)
        if (concept.confidence === 'high') {
          existing.confidence = 'high';
        }
      } else {
        seen.set(key, concept);
        dedupConcepts.push(concept);
      }
    }

    // Remap relationships
    const remappedRelationships = result.relationships.map(rel => ({
      ...rel,
      source: idMapping.get(rel.source) || rel.source,
      target: idMapping.get(rel.target) || rel.target
    }));

    // Remove duplicate relationships
    const uniqueRels = new Map<string, ExtractedRelationship>();
    for (const rel of remappedRelationships) {
      const key = `${rel.source}:${rel.target}:${rel.type}`;
      if (!uniqueRels.has(key)) {
        uniqueRels.set(key, rel);
      }
    }

    return {
      concepts: dedupConcepts,
      relationships: Array.from(uniqueRels.values()),
      insights: result.insights
    };
  }

  /**
   * Generate summary statistics
   */
  summarizeExtraction(result: ExtractionResult): {
    totalConcepts: number;
    conceptsByType: Record<string, number>;
    relationshipCount: number;
    insightCount: number;
  } {
    const byType = {} as Record<string, number>;

    for (const concept of result.concepts) {
      byType[concept.type] = (byType[concept.type] || 0) + 1;
    }

    return {
      totalConcepts: result.concepts.length,
      conceptsByType: byType,
      relationshipCount: result.relationships.length,
      insightCount: result.insights.length
    };
  }
}
