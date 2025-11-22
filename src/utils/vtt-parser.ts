/**
 * VTT (WebVTT) Parser
 * Converts VTT subtitle format into structured speaker segments for concept extraction
 */

export interface VTTSegment {
  startTime: string;
  endTime: string;
  speaker: string;
  text: string;
  lineNumber: number;
}

export class VTTParser {
  /**
   * Parse VTT content into speaker segments
   * Handles the typical VTT format: timestamps, speaker markers, dialogue
   */
  static parse(vttContent: string): VTTSegment[] {
    const lines = vttContent.split('\n');
    const segments: VTTSegment[] = [];
    let i = 0;

    // Skip VTT header
    while (i < lines.length && !lines[i].includes('-->')) {
      i++;
    }

    while (i < lines.length) {
      const line = lines[i].trim();

      // Look for timestamp line (HH:MM:SS.mmm --> HH:MM:SS.mmm)
      if (line.includes('-->')) {
        const [startTime, endTime] = line.split('-->').map(t => t.trim());
        i++;

        // Collect all text lines until next timestamp
        let speaker = '';
        let text = '';

        while (i < lines.length && !lines[i].includes('-->')) {
          const currentLine = lines[i].trim();

          if (!currentLine) {
            i++;
            continue;
          }

          // Extract speaker name if in format "Name: text"
          const colonIndex = currentLine.indexOf(':');
          if (colonIndex > 0 && !speaker) {
            const potentialSpeaker = currentLine.substring(0, colonIndex).trim();
            // Speaker names typically don't have special characters (except spaces and parentheses)
            if (/^[A-Za-z\s()]+$/.test(potentialSpeaker) && potentialSpeaker.length < 50) {
              speaker = potentialSpeaker;
              text += currentLine.substring(colonIndex + 1).trim() + ' ';
            } else {
              text += currentLine + ' ';
            }
          } else {
            text += currentLine + ' ';
          }

          i++;
        }

        if (speaker && text.trim()) {
          segments.push({
            startTime,
            endTime,
            speaker: speaker.trim(),
            text: text.trim(),
            lineNumber: i
          });
        }
      } else {
        i++;
      }
    }

    return segments;
  }

  /**
   * Filter segments to focus on conceptual content
   * Removes segments that are likely just small talk
   */
  static filterFocused(segments: VTTSegment[], skipCasualIntro = true): VTTSegment[] {
    // Casual greetings patterns
    const casualPatterns = [
      /^(hi|hey|hello|welcome|good to meet|nice to meet|thanks|thanks for|glad you)/i,
      /^(you look|you sound|how are you|how are things|appreciate)/i,
      /^(ok|alright|yep|yeah|sure|got it|makes sense)$/i,
      /^(can you hear|can i hear|audio ok|sound ok)/i
    ];

    const isCasual = (text: string) => {
      const firstSentence = text.split(/[.!?]/)[0].trim();
      return casualPatterns.some(pattern => pattern.test(firstSentence));
    };

    // Skip first hour (~intro section) if requested
    const timeToMinutes = (time: string) => {
      const [h, m] = time.split(':').map(Number);
      return h * 60 + m;
    };

    return segments.filter(seg => {
      // Skip very casual segments
      if (isCasual(seg.text)) {
        return false;
      }

      // Skip intro check-in period (first 10 minutes)
      if (skipCasualIntro && timeToMinutes(seg.startTime) < 10) {
        return false;
      }

      // Keep segments longer than pure acknowledgments
      return seg.text.split(' ').length > 5;
    });
  }

  /**
   * Group segments by speaker for context analysis
   */
  static groupBySpeaker(segments: VTTSegment[]): Record<string, VTTSegment[]> {
    const grouped: Record<string, VTTSegment[]> = {};

    segments.forEach(seg => {
      if (!grouped[seg.speaker]) {
        grouped[seg.speaker] = [];
      }
      grouped[seg.speaker].push(seg);
    });

    return grouped;
  }

  /**
   * Get time range for a segment (used for context in prompts)
   */
  static formatTimeRange(startTime: string, endTime: string): string {
    return `${startTime.substring(0, 5)} - ${endTime.substring(0, 5)}`;
  }

  /**
   * Create a summary for Claude - what concepts are likely to appear
   */
  static getSummaryContext(segments: VTTSegment[]): {
    speakers: string[];
    topicMentions: string[];
    timeRange: string;
  } {
    const speakers = [...new Set(segments.map(s => s.speaker))];
    const allText = segments.map(s => s.text).join(' ');

    // Look for concept keywords
    const concepts = [
      'depth finding', 'organizational', 'AI', 'transformation', 'stewards',
      'principles', 'framework', 'system', 'automation', 'strategy'
    ];

    const topicMentions = concepts.filter(c => allText.toLowerCase().includes(c));

    const timeRange = segments.length > 0
      ? `${segments[0].startTime} - ${segments[segments.length - 1].endTime}`
      : '';

    return {
      speakers,
      topicMentions,
      timeRange
    };
  }
}
