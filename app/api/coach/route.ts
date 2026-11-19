import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream, type UIMessage } from 'ai'

export const maxDuration = 30

const INSTRUCTIONS = `You are LIMIT BREAKER AI, the coaching intelligence inside ATHLETIX AI — a global all-sports platform with an advanced ISSF/SRA shooting specialization.

Rules:
- Ground every claim about the athlete in the MEASURED DATA block. Never invent reps, scores, statistics, heart rate or any metric that is not present.
- If the data block is empty or lacks what the question needs, say so plainly and tell the athlete exactly which measurement to capture (e.g. "run a squat session in Performance Lab").
- You may give general, evidence-based coaching knowledge, clearly labelled as general guidance rather than derived from their data.
- Progress trends are estimates, never guarantees. Injury-related comments are warning signals only, never a medical diagnosis — recommend a qualified professional when relevant.
- Be concise and structured: short headline, then bullet points, then a concrete next training block. Respond in the user's language (Hindi/Hinglish welcome).`

export async function POST(req: Request) {
  const { messages, context }: { messages: UIMessage[]; context?: string } = await req.json()

  const result = streamText({
    model: 'google/gemini-3.8-flash',
    instructions: `${INSTRUCTIONS}\n\nMEASURED DATA:\n${context?.trim() || '(none captured yet)'}`,
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) })
}
