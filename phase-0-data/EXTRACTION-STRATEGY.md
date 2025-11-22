# kg-synthesis Extraction Strategy
## Phase 0 MVP - AI Vanguard Session 1

### Overview
This document outlines the extraction strategy for converting AI Vanguard Cohort Session 1 into a queryable knowledge graph.

---

## Content Analysis

### Transcript Structure
- **Format**: WebVTT (timestamps + speaker + dialogue)
- **Duration**: ~45 minutes (lines 1-1500+ in current reading)
- **Speakers**: Marcus Corpening (facilitator), Alastair Steward, Sam Rothkopf, Beth, Brynne Kelly, Elena Ritchie, Sheetal
- **Content Flow**:
  1. **Informal Check-in** (0:00 - ~6:00) - Small talk, greetings, welcomes
  2. **Formal Intro & Agenda** (6:00 - ~10:00) - Session overview, working agreements
  3. **Philosophical Framing** (10:00 - ~38:00) - Core concepts and frameworks
  4. **Q&A Discussion** (38:00+) - Participant reactions and pattern matching

---

## Key Concept Categories

### 1. ORGANIZATIONAL AGES (Metaphorical Progression)

**Industrial Age**
- Metaphor: Submarine (controlled, tidy, bounded)
- Leader Archetype: Henry Ford
- Philosophy: Control, top-down command
- Principles: Scale, speed, consistency, efficiency, lower cost
- Deficiencies: Inhumane, overly rigid, lack of innovation
- Structure: Managers (thinking) vs Workers (doing) - Taylorism
- Burden: Workers reduced to single, monotonous tasks
- Duration: Dominated 20th century

**Information Age**
- Metaphor: Aquarium (observable, optimized, walled ecosystem)
- Leader Archetype: Jack Welch (GE)
- Philosophy: Optimization, strategy, financial results
- Principles: Surveillance, elimination of errors, management consultants
- Deficiency Undercurrents: Slow organizations, high burnout, conformist culture
- Structure: Rock star leaders + empowered workers (hero + helpers)
- Belief System: Right leaders can fix everything
- Result: Only 5% of AI pilots deliver value (structural problem)

**Intelligence/AI Age**
- Metaphor: Ocean (complex, unpredictable, uncontainable, fast-changing)
- Leader Archetype: Haier (Chinese appliance company, 4,000 autonomous teams)
- Philosophy: Evolution, stewardship, distributed authority
- Principles: Just enough structure, agency for all, living ecosystem
- Core Idea: Stewards (create enabling environment) not Heroes
- Structure: Small autonomous teams operating like startups
- Central Question: "Are you close enough to know what needs to happen?"
- Implementation: Sense the environment, pay attention to system not symptoms

### 2. DEPTH FINDING FRAMEWORK

**Tool Purpose**: Surface tensions, hopes, fears through a systems lens; identify where gaps exist

**Four Zones** (oceanography-inspired):

1. **SKY** (External Context)
   - What's changing around us?
   - Threats and opportunities in market, industry, future, policy, culture, technology
   - Current Status: Shouting at us (AI hype, tool overwhelm, board pressure)
   - Concept: Environmental sensing

2. **SUNSHINE ZONE** (The What - Explicit/Documented)
   - What are we trying to achieve?
   - Documentation, strategy, obvious/explicit actions
   - Current Problem: Executives love this level (data, reports, org charts)
   - Concept: Surface strategy

3. **TWILIGHT ZONE** (The How - Invisible but Crucial)
   - How are we actually working together?
   - Facilitation, decision-making, feedback, resource investment
   - Current Problem: Ignored half the time (antiquated Ford/Welch patterns)
   - Symptoms: Pointless meetings, status reports, no feedback loops
   - Concept: Process and rhythm dysfunction

4. **MIDNIGHT ZONE** (The Internal Why - Invisible)
   - How are people experiencing what's happening?
   - Feelings, resistance, fears, cynicism
   - Current Problem: Overwhelm, fear, feeling inept
   - Concept: Emotional substrate of change

**Key Insight**: "Every system is perfectly designed to get the results it gets"

---

## Contradictory Pressures in AI Era

Leaders feel caught between:
1. **Hysteria vs Hype** - Doomers (destruction) vs Utopians (superintelligence solves all)
2. **Automation vs Augmentation** - Automate tasks vs augment human intelligence
3. **Layoffs vs Hiring** - Shrink workforce vs expand with opportunity
4. **Speed vs Slowness** - Get left behind vs need to slow down
5. **Tech Focus vs Strategy** - Agents/models/tech stack vs understanding business

**Result**: 78% of organizations use AI, but only 5% of pilots deliver value

---

## Strategic Insights from Marcus

**The Real Problem**: Lack of intentionality
- Missing: Clear guardrails, intentional point of view
- Too Much: Urgency (97% of leaders feel it), technology focus, hero leadership
- Result: Jumping to same solutions, no competitive advantage

**Key Quotes**:
- "If everyone is super, no one will be" (Incredibles)
- "True strategic advantage doesn't come from doing old things faster. It comes from seeing how the system is changing, and then deliberately reshaping it." (Sangeetee/systems theory)
- "What's underneath: AI is not a tool to plug in (which acts as force multiplier for deficiencies), but entirely new mediator for how work is coordinated"

**The Shift Required**:
- From: "What tools should we buy? How many agents? What model?"
- To: "What is our intentional point of view? How do we design our organization?"
- From: Strategy deck + constant reorgs
- To: Learning to sense environment, connecting to actual work, paying attention to system

**The Gap**:
- Mark Adelson: Disconnect between "view from management" and "view from practice"
- Exposed by: Generative AI agents bridging gaps in new way
- Solution: "Are you close enough to know what needs to happen?"

---

## Participant Patterns Observed

**Elena (Charter Communications)**
- Pattern: Information age model showing up
- Evidence: "Single guy with vision for AI" → cascades down without debate
- Problem: Not strategic, doesn't feel right

**Beth (Google - Product/UX Research)**
- Pattern: Intelligence age but without guardrails (Wild West)
- Evidence: "Go do shit" highly incentivized without orchestration
- Problem: No overarching vision, shiny toy syndrome, hallucination risks unclear

---

## Extraction Rules for kg-synthesis

### What to Extract

**CONCEPTS** (Nodes):
1. **Frameworks**: Depth Finding (4 zones), Organizational Ages (3), Contradictions (5)
2. **Principles**: Stewardship, Distributed Authority, Intentionality, Systems Thinking, Sensing
3. **Archetypes**: Heroes, Stewards, Rock Stars, Smart Guys
4. **Problems**: Lack of intentionality, Urgency trap, Pilot failure (5%), Disconnect between management and practice
5. **Metaphors**: Submarines, Aquariums, Oceans, Stewards
6. **Organizations**: Ford, GE/Welch, Haier, Charter Communications, Google
7. **Disciplines**: Oceanography, Systems Theory, Organizational Design, Change Management

**RELATIONSHIPS** (Edges):
- `EMBODIES` - Henry Ford embodies Industrial Age
- `DEFINES` - Organizational Age defines approach to work
- `CONTAINS` - Depth Finding contains Sky/Sunshine/Twilight/Midnight zones
- `REPRESENTS_PROBLEM` - Lack of intentionality represents the core issue
- `CAUSES` - 97% urgency CAUSES tech-focus decisions
- `REVEALS` - Depth Finding REVEALS gaps between zones
- `COUNTER_TO` - Stewardship COUNTER_TO Hero leadership

**EVIDENCE** (Attributes/Context):
- Quote text
- Speaker name
- Timestamp
- Confidence level (explicit vs implied)
- Concept type

### What NOT to Extract

- Casual greetings and small talk
- Personal biographical details (without conceptual relevance)
- Explicit time stamps for non-concept content
- Incomplete thoughts or procedural statements
- References to tools (Miro, Zoom, Slack) without conceptual meaning

---

## Extraction Workflow

### Step 1: VTT Parsing
- Split by speaker segments
- Extract: timestamp, speaker, text
- Identify content type (casual/framework/discussion)
- Skip casual sections

### Step 2: Concept Identification
- Scan text for framework mentions (Depth Finding, Organizational Ages, etc.)
- Identify problem statements
- Extract principles and patterns
- Find contradictions/tensions

### Step 3: Relationship Mapping
- Connect concepts mentioned in same segment
- Map hierarchies (Age contains metaphor, metaphor has principles)
- Connect problems to causes
- Connect solutions to problems

### Step 4: Evidence Collection
- Store original quote
- Track speaker (perspective)
- Record confidence (explicit mention vs inferred)
- Link to timestamp for context retrieval

### Step 5: Neo4j Storage
**Node Types**:
- Framework (Depth Finding, Organizational Ages, etc.)
- Concept (Stewardship, Intentionality, Systems Thinking)
- Problem (Lack of intentionality, Urgency trap)
- Organization (Ford, GE, Haier, etc.)
- Metaphor (Submarine, Aquarium, Ocean)
- Person (Marcus Corpening, Henry Ford, Jack Welch)

**Relationship Types**:
- EMBODIES, DEFINES, CONTAINS, CAUSES, REVEALS, COUNTER_TO
- MENTIONED_BY, DISCUSSES, CREATES, LEADS_TO

---

## Data Model (Neo4j)

```
// Example: Depth Finding Framework
(:Framework {name: "Depth Finding", description: "...", firstMentionedMinute: 38})
  -[:CONTAINS]-> (:Zone {name: "Sky", position: 1, description: "..."})
  -[:CONTAINS]-> (:Zone {name: "Sunshine Zone", position: 2})
  -[:CONTAINS]-> (:Zone {name: "Twilight Zone", position: 3})
  -[:CONTAINS]-> (:Zone {name: "Midnight Zone", position: 4})

// Example: Organizational Age progression
(:OrganizationalAge {name: "Industrial", metaphor: "Submarine", duration: "20th century"})
  -[:EMBODIED_BY]-> (:Person {name: "Henry Ford"})
  -[:DEFINES_PRINCIPLE]-> (:Principle {name: "Scale"})

// Example: Problem statement
(:Problem {name: "Lack of Intentionality", impact: "High", evidence: "78% use AI, 5% see value"})
  -[:CAUSED_BY]-> (:Contradition {name: "Hysteria vs Hype"})
  -[:REVEALED_BY]-> (:Framework {name: "Depth Finding"})
```

---

## Success Criteria for Phase 0

✅ Extract 10+ core concepts from Session 1
✅ Map 20+ relationships between concepts
✅ Store in Neo4j with proper node/relationship types
✅ Create query examples showing:
  - "What contradictions did Marcus mention?"
  - "What are the principles of each Organizational Age?"
  - "What problems did each participant raise?"
  - "How is Depth Finding related to the Intelligence Age?"
✅ User reviews concepts and provides feedback on accuracy/completeness

---

## Next: Implementation

This strategy guides the Claude API prompt for extraction, the VTT parser, and the Neo4j schema design.
