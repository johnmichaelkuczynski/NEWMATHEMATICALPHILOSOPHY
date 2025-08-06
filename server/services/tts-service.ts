import OpenAI from "openai";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface TTSOptions {
  text: string;
  voice?: string;
  model?: string;
}

export async function generateTTS(options: TTSOptions): Promise<string> {
  const { text, voice = "alloy", model = "tts-1" } = options;

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }

  // Limit text length for TTS (OpenAI has a 4096 character limit)
  const textToSpeak = text.length > 4000 ? text.substring(0, 4000) + "..." : text;

  try {
    const mp3 = await openai.audio.speech.create({
      model: model,
      voice: voice as any,
      input: textToSpeak,
    });

    // Generate unique filename
    const filename = `podcast-${uuidv4()}-${Date.now()}.mp3`;
    const audioDir = join(process.cwd(), 'dist', 'audio');
    const audioPath = join(audioDir, filename);

    // Ensure audio directory exists
    await mkdir(audioDir, { recursive: true });

    // Convert the response to buffer and save
    const buffer = Buffer.from(await mp3.arrayBuffer());
    await writeFile(audioPath, buffer);

    // Return the public URL path
    return `/audio/${filename}`;
  } catch (error) {
    console.error("TTS generation error:", error);
    throw new Error(`Failed to generate audio: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

export interface DualHostTTSOptions {
  script: string;
  primaryVoice: string;
  secondaryVoice: string;
}

export async function generateDualHostTTS(options: DualHostTTSOptions): Promise<string> {
  const { script, primaryVoice, secondaryVoice } = options;

  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key not configured");
  }

  try {
    // Parse the script to separate Host A and Host B segments
    const segments = parseHostSegments(script);
    const audioSegments: Buffer[] = [];

    for (const segment of segments) {
      const voice = segment.host === 'A' ? primaryVoice : secondaryVoice;
      
      // Limit text length for each segment
      const textToSpeak = segment.text.length > 4000 ? segment.text.substring(0, 4000) + "..." : segment.text;
      
      const mp3 = await openai.audio.speech.create({
        model: "tts-1",
        voice: voice as any,
        input: textToSpeak,
      });

      const buffer = Buffer.from(await mp3.arrayBuffer());
      audioSegments.push(buffer);
    }

    // For now, concatenate the audio segments (in a real implementation, you'd want proper audio mixing)
    const combinedAudio = Buffer.concat(audioSegments);

    // Generate unique filename
    const filename = `podcast-dual-${uuidv4()}-${Date.now()}.mp3`;
    const audioDir = join(process.cwd(), 'dist', 'audio');
    const audioPath = join(audioDir, filename);

    // Ensure audio directory exists
    await mkdir(audioDir, { recursive: true });

    // Save combined audio
    await writeFile(audioPath, combinedAudio);

    // Return the public URL path
    return `/audio/${filename}`;
  } catch (error) {
    console.error("Dual host TTS generation error:", error);
    throw new Error(`Failed to generate dual host audio: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

interface HostSegment {
  host: 'A' | 'B';
  text: string;
}

function parseHostSegments(script: string): HostSegment[] {
  const segments: HostSegment[] = [];
  const lines = script.split('\n');

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    // Check for "Host A:" or "Host B:" format
    if (trimmedLine.startsWith('Host A:')) {
      segments.push({
        host: 'A',
        text: trimmedLine.substring(7).trim()
      });
    } else if (trimmedLine.startsWith('Host B:')) {
      segments.push({
        host: 'B',
        text: trimmedLine.substring(7).trim()
      });
    } else {
      // If no host indicator, treat as single host (Host A)
      segments.push({
        host: 'A',
        text: trimmedLine
      });
    }
  }

  return segments;
}