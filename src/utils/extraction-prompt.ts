/**
 * Extraction Prompt for kg-synthesis
 * Guides Claude in identifying and structuring concepts from AI Vanguard transcripts
 */

export const buildExtractionPrompt = (
  transcriptContent: string,
  context: { speakers: string[]; timeRange: string; source: string }
): string => {
  return `You are extracting knowledge concepts from an AI Vanguard Cohort transcript.

SOURCE CONTEXT:
- Transcript: ${context.source}
- Time Range: ${context.timeRange}
- Speakers: ${context.speakers.join(', ')}

TRANSCRIPT CONTENT:
${transcriptContent}

---

TASK: Extract structured concepts, relationships, and insights from this transcript.

Return valid JSON (only JSON, no other text) with this exact structure:

{
  "concepts": [
    {
      "id": "concept_unique_id",
      "type": "Framework|Principle|Problem|Contradiction|Metaphor|Organization|Person|Pattern",
      "name": "Concept Name",
      "description": "1-2 sentence explanation",
      "context": "Where/how it was mentioned",
      "confidence": "high|medium|low"
    }
  ],
  "relationships": [
    {
      "source": "source_concept_id",
      "target": "target_concept_id",
      "type": "EMBODIES|DEFINES|CONTAINS|CAUSES|REVEALS|COUNTER_TO|MENTIONED_BY|DISCUSSES|CREATES|LEADS_TO|EXAMPLE_OF",
      "evidence": "Quote or description of how they relate"
    }
  ],
  "insights": [
    {
      "category": "Problem|Pattern|Contradiction|Opportunity|Question",
      "statement": "What was identified or questioned",
      "speaker": "Who raised it (if participant)",
      "implication": "Why it matters"
    }
  ]
}

---

EXTRACTION GUIDANCE:

FRAMEWORKS (Look for structured models with components):
- Depth Finding (4 zones: Sky, Sunshine, Twilight, Midnight)
- Organizational Ages (Industrial/Information/Intelligence)
- Contradictory Pressures (Hysteria vs Hype, etc.)
- Any facilitation or change methodology mentioned

PRINCIPLES (Core beliefs and operating modes):
- Stewardship, Intentionality, Distributed Authority, Systems Thinking
- Scale, Speed, Efficiency, Resilience, Agency, Sensing
- "Just enough structure", "Living ecosystem"

PROBLEMS (Gaps and challenges identified):
- Lack of intentionality (78% use AI, 5% see value)
- Urgency trap (97% feel urgent pressure)
- Disconnect between management view and practice
- Shiny toy syndrome, hallucination risks, unclear guardrails

CONTRADICTIONS (Tensions leaders face):
- Hysteria vs Hype
- Automation vs Augmentation
- Layoffs vs Hiring
- Speed vs Slowness
- Technology focus vs Strategy clarity

PATTERNS (What participants recognized in their orgs):
- Information age models showing up (single expert, cascading decisions)
- Wild West approaches (build cool stuff without orchestration)
- Gaps between what executives see (Sunshine zone) vs how people experience it (Midnight zone)

RELATIONSHIPS TO MAP:
- Framework CONTAINS component (e.g., Depth Finding contains Sky)
- Person EMBODIES age/philosophy (Ford → Industrial, Welch → Information)
- Problem CAUSED_BY contradiction or lack of principle
- Pattern REVEALED_BY framework (e.g., Depth Finding reveals gaps)
- Organization EXAMPLE_OF age/approach
- Principle COUNTER_TO old paradigm

QUALITY CRITERIA:
- Extract only concepts explicitly mentioned or strongly implied
- Connect concepts that are discussed together
- Include speaker perspectives on problems (add MENTIONED_BY relationships)
- For frameworks, create node for framework AND nodes for components
- Confidence = "high" for explicit mentions, "medium" for clear inference
- Use IDs like: "framework_depth_finding", "person_henry_ford", "problem_lack_of_intentionality"

---

IMPORTANT:
- Return ONLY valid JSON
- Confidence levels help filter later (user may only import "high" confidence concepts)
- Relationships help show how pieces connect
- Insights capture discussion patterns and participant reactions
- Speaker attribution shows where ideas come from (facilitator vs participants)
`;
};
