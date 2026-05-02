import { GoogleGenerativeAI } from "@google/generative-ai";
import { Contact, EmailTemplate, SenderProfile } from "@/types";

const getModel = () => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  // Switching to gemini-1.5-flash for better stability and higher free-tier rate limits
  const model = genAI.getGenerativeModel({
    model: "gemini-flash-latest",
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
    },
  }); 
 
  return model;
};


/**
 * Helper to clean and parse JSON response from Gemini
 */
function parseJSONResponse(text: string) {
  try {
    // Remove markdown code blocks if present
    const cleanText = text.replace(/```json|```/g, "").trim();
    return JSON.parse(cleanText);
  } catch (error) {
    console.error("Failed to parse AI response:", text);
    throw new Error("Invalid response format from AI");
  }
}

/**
 * Wrapper for Gemini content generation with better error handling
 */
async function generateWithAI(prompt: string, retryCount = 0) {
  try {
    const model = getModel();
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error: any) {
    console.error("Gemini AI Error:", error);
    
    // Check for quota exceeded error (429)
    if (error.message?.includes("429") || error.message?.includes("Quota exceeded")) {
      if (retryCount < 2) {
        // Wait 3 seconds and retry once
        await new Promise(resolve => setTimeout(resolve, 3000));
        return generateWithAI(prompt, retryCount + 1);
      }
      throw new Error("AI Quota Exceeded: You've reached the free tier limit for Gemini AI. Please wait a moment or upgrade your Google AI Studio plan.");
    }
    
    // Check for other common errors
    if (error.message?.includes("500") || error.message?.includes("internal error")) {
      throw new Error("AI Service Error: Google's AI service is temporarily unavailable. Please try again in a few seconds.");
    }

    throw new Error(error.message || "An unexpected error occurred while communicating with the AI.");
  }
}

export async function generatePersonalizedEmail(
  contact: Contact,
  template: EmailTemplate,
  senderProfile: SenderProfile,
  customInstructions?: string
): Promise<{ subject: string; body: string }> {
  const prompt = `You are an expert email copywriter. 
Generate a personalized professional email. 

SENDER INFO: 
Name: ${senderProfile.full_name} 
Company: ${senderProfile.company} 
Role: ${senderProfile.role} 
Offering: ${senderProfile.offering} 

RECIPIENT INFO: 
Name: ${contact.first_name} ${contact.last_name} 
Company: ${contact.company} 
Role: ${contact.role} 
Notes: ${contact.notes} 

EMAIL TEMPLATE TYPE: ${template.type} 
SUBJECT TEMPLATE: ${template.subject_template} 
BODY TEMPLATE: ${template.body_template} 

INSTRUCTIONS: ${customInstructions || "Make it personal and professional"} 

Rules: 
- Keep email under 150 words 
- Sound human, not AI generated 
- Replace all {{variables}} with real personalized content 
- Do NOT use generic phrases like 'I hope this finds you well' 

Return ONLY valid JSON: { "subject": "...", "body": "..." }`;

  const text = await generateWithAI(prompt);
  return parseJSONResponse(text);
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function generateBulkEmails(
  contacts: Contact[],
  template: EmailTemplate,
  senderProfile: SenderProfile
): Promise<Array<{ contactId: string; subject: string; body: string }>> {
  const results: Array<{ contactId: string; subject: string; body: string }> = [];
  
  // Process in batches of 5 to stay within free tier limits (usually 15 RPM)
  const batchSize = 5;
  for (let i = 0; i < contacts.length; i += batchSize) {
    const batch = contacts.slice(i, i + batchSize);
    
    if (i > 0) {
      // Wait 2 seconds between batches to avoid rate limiting
      await sleep(2000);
    }

    const batchPromises = batch.map(async (contact) => {
      let retries = 0;
      const maxRetries = 2;

      while (retries <= maxRetries) {
        try {
          const email = await generatePersonalizedEmail(contact, template, senderProfile);
          return {
            contactId: contact.id,
            ...email,
          };
        } catch (error: any) {
          // If it's a rate limit error, wait and retry
          if (error.message?.includes("Quota Exceeded") && retries < maxRetries) {
            retries++;
            await sleep(5000 * retries); // Wait 5s, then 10s
            continue;
          }
          console.error(`Failed to generate email for contact ${contact.id}:`, error);
          return null;
        }
      }
      return null;
    });

    const batchResults = await Promise.all(batchPromises);
    results.push(...(batchResults.filter(Boolean) as any));
  }

  return results;
}

export async function improveEmail(
  subject: string,
  body: string,
  instruction: string
): Promise<{ subject: string; body: string }> {
  const prompt = `Improve this email based on the instruction. 
Instruction: ${instruction} 
Current Subject: ${subject} 
Current Body: ${body} 
Return ONLY valid JSON: { "subject": "...", "body": "..." }`;

  const text = await generateWithAI(prompt);
  return parseJSONResponse(text);
}

export async function generateSubjectLines(
  body: string,
  count: number = 5
): Promise<string[]> {
  const prompt = `Generate ${count} alternative subject lines for the email body. 
Email Body: ${body}
Return ONLY valid JSON array of strings.`;

  const text = await generateWithAI(prompt);
  return parseJSONResponse(text);
}

export async function analyzeEmailScore(
  subject: string,
  body: string
): Promise<{ score: number; feedback: string[]; suggestions: string[] }> {
  const prompt = `Analyze email quality and return score 0-100 with feedback. 
Subject: ${subject}
Body: ${body}
Return ONLY valid JSON: { "score": 85, "feedback": ["..."], "suggestions": ["..."] }`;

  const text = await generateWithAI(prompt);
  return parseJSONResponse(text);
}
