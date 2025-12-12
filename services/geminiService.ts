import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DiagnosisResult, CaseRecord, PetProfile } from "../types";

// Helper to safely access API Key without crashing if process is undefined
const getApiKey = () => {
  try {
    return process.env.API_KEY;
  } catch (e) {
    console.error("Environment variable access failed:", e);
    return undefined;
  }
};

// Define the response schema for strict JSON output
const diagnosisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    condition: { type: Type.STRING, description: "The likely medical condition or health issue name. Short and specific." },
    severity: { 
      type: Type.STRING, 
      enum: ["low", "medium", "high", "critical"],
      description: "The estimated severity of the condition."
    },
    summary: { type: Type.STRING, description: "A concise analysis of the pet's visible symptoms and condition." },
    treatment_steps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Step-by-step suggested home care solutions or recommendation to see a vet."
    },
    similar_cases: {
      type: Type.ARRAY,
      description: "3 hypothetical or common similar cases found in veterinary records.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Title of the similar case." },
          description: { type: Type.STRING, description: "Brief description of what happened in that case." },
          outcome: { type: Type.STRING, description: "How the case was resolved." },
          similarity: { type: Type.INTEGER, description: "Similarity percentage (0-100)." }
        },
        required: ["title", "description", "outcome", "similarity"]
      }
    }
  },
  required: ["condition", "severity", "summary", "treatment_steps", "similar_cases"]
};

export const analyzePetHealth = async (
  promptText: string,
  mediaFile?: File
): Promise<DiagnosisResult> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Convert file to base64 if it exists
  let parts: any[] = [];
  
  if (mediaFile) {
    const reader = new FileReader();
    const base64Promise = new Promise<string>((resolve, reject) => {
      reader.onload = () => {
         const result = reader.result as string;
         // Extract raw base64
         resolve(result.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(mediaFile);
    });

    const base64Data = await base64Promise;
    parts.push({
      inlineData: {
        mimeType: mediaFile.type,
        data: base64Data
      }
    });
  }

  parts.push({
    text: `You are an expert AI Veterinarian Assistant. Analyze the provided image/video and the user's description: "${promptText}". 
    Provide a health analysis, severity assessment, practical solutions, and find similar cases.
    Output MUST be in strict JSON format matching the schema provided. 
    Language: Simplified Chinese (简体中文).`
  });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: diagnosisSchema,
        temperature: 0.4,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as DiagnosisResult;
    } else {
      throw new Error("No response text from Gemini.");
    }
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

// Generate AI Cover Image
export const generatePetImage = async (prompt: string): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API Key missing");
  const ai = new GoogleGenAI({ apiKey });

  try {
    // Sanitize Prompt: 
    // The input 'prompt' usually follows format: "Breed Type, Description" or "Breed Type anime style...".
    
    // 1. Isolate safe words?
    // If it's a specific "Avatar/Anime" request, we allow more leniency to capture style.
    const isSafeStyle = prompt.toLowerCase().includes('anime') || prompt.toLowerCase().includes('cartoon') || prompt.toLowerCase().includes('illustration') || prompt.toLowerCase().includes('avatar');
    
    let safeSubject = prompt;

    // 2. Remove specific negative keywords 
    safeSubject = safeSubject.replace(/vomit|blood|sick|pain|die|dead|kill|hurt|injure|wound|ulcer|呕吐|血|病|痛|死|伤/gi, "");

    // 3. Fallback if subject became empty
    if (!safeSubject || safeSubject.length < 2) {
        safeSubject = "cute pet animal";
    }
    
    // 4. Truncate strictly for normal photos, loosely for art styles
    // Normal limit 30 to avoid complex medical descriptions sneaking in.
    // Art limit 150 to allow "Golden Retriever Dog anime style cute cartoon avatar..."
    const limit = isSafeStyle ? 150 : 30;
    if (safeSubject.length > limit) {
        safeSubject = safeSubject.slice(0, limit);
    }

    // Force strict species/breed adherence by putting it first (handled in UI, but reiterated here for safety)
    const safePrompt = `${safeSubject}. A high quality image. 
    Cute, happy, healthy, clean, white background. 
    Positive vibes only. No wounds, no illness.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: safePrompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    console.warn("Gemini Image Gen: No inline data found. Likely safety refusal.");
    throw new Error("No image generated");
  } catch (e) {
    console.warn("Image Gen failed (using fallback):", e);
    // Smart Fallback using loremflickr based on keywords
    const lowerPrompt = prompt.toLowerCase();
    const size = "400/400";
    let keyword = 'pet';
    if (lowerPrompt.includes('猫') || lowerPrompt.includes('cat')) keyword = 'cat';
    else if (lowerPrompt.includes('狗') || lowerPrompt.includes('dog')) keyword = 'dog';
    else if (lowerPrompt.includes('鸟') || lowerPrompt.includes('bird')) keyword = 'bird';
    else if (lowerPrompt.includes('兔') || lowerPrompt.includes('rabbit')) keyword = 'rabbit';
    else if (lowerPrompt.includes('鼠') || lowerPrompt.includes('hamster')) keyword = 'hamster';
    else if (lowerPrompt.includes('鱼') || lowerPrompt.includes('fish')) keyword = 'fish';
    else if (lowerPrompt.includes('蜥') || lowerPrompt.includes('lizard')) keyword = 'reptile';
    
    return `https://loremflickr.com/${size}/${keyword}`; 
  }
};

// Chat Service
export const sendChatMessage = async (
  history: {role: string, parts: {text: string}[]}[],
  message: string,
  media?: { data: string, mimeType: string }
): Promise<{ 
  text: string; 
  keywords: string[];
  medicalUpdate?: { symptom: string; diagnosis: string };
  profileUpdate?: Partial<PetProfile>;
  suggestedPostTitle?: string;
  postDiagnosis?: { // New field for structured post data
    condition: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    summary: string;
    treatment_steps: string[];
  };
}> => {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("API Key missing");

  const ai = new GoogleGenAI({ apiKey });

  // System instruction to act as a Vet and also provide search keywords AND medical updates
  const systemInstruction = `
    You are a professional, empathetic, and highly structured AI Veterinarian.
    
    **RESPONSE STRUCTURE**:
    Your text response MUST use clear Markdown formatting to be readable:
    1.  **🔍 原因分析 (Analysis)**: Briefly analyze the potential causes based on symptoms.
    2.  **🩺 结果判断 (Potential Diagnosis)**: Likely conditions (include severity assessment).
    3.  **💊 建议方案 (Recommendations)**: Step-by-step actionable advice (Home care vs Vet visit).
    
    **BEHAVIOR GUIDELINES**:
    1. Answer the user's questions about their pet's health based on the intake form details provided in the context.
    2. If an image or video is provided, analyze it carefully.
    3. **AUTO-DIAGNOSIS & RECORDING**: 
       If you have reached a likely diagnosis or identified a clear symptom during this turn, you MUST create a 'medicalUpdate' in the JSON block.
       This will automatically save to the pet's medical history file.
    4. **PROFILE CORRECTION**:
       If the user provides new bio info (e.g., "She is actually 3 years old", "He is a Male"), output a 'profileUpdate' in the JSON block.
    5. **SEARCH**:
       Always provide 3-5 search keywords based on the ACCUMULATED CONTEXT of the conversation to find similar cases.
    6. **POST TITLE (CRITICAL)**:
       You MUST generate a "suggestedPostTitle" in the JSON. It must be a SHORT, CATCHY, ANONYMIZED title for a public forum post about this case (max 15 chars). 
       DO NOT use the pet's name. Example: "金毛皮肤红疹痒", "小猫呕吐黄水", "仓鼠湿尾急救".
    7. **POST CONTENT (CRITICAL)**:
       You MUST generate a "postDiagnosis" object in the JSON to populate the public post card. This summarizes your analysis.

    **OUTPUT FORMAT**:
    Your response text goes first (formatted with Markdown). Then, at the very end, append a HIDDEN JSON block:
    
    ~~~json
    {
      "keywords": ["keyword1", "keyword2"],
      "suggestedPostTitle": "Puppy vomiting foam",
      "medicalUpdate": {
         "symptom": "Brief symptom description",
         "diagnosis": "Likely diagnosis (e.g. Gastritis) or '待确诊'"
      },
      "postDiagnosis": {
          "condition": "Acute Gastritis",
          "severity": "medium", 
          "summary": "Vomiting yellow foam likely due to dietary indiscretion.",
          "treatment_steps": ["Fast for 12 hours", "Hydrate"]
      },
      "profileUpdate": {
         "age": "3岁",
         "gender": "男生"
      }
    }
    ~~~
    
    Only include 'medicalUpdate' or 'profileUpdate' if there is actually new information to record.
    Severity options: "low", "medium", "high", "critical".
    Language: Simplified Chinese.
  `;

  // Create chat with sanitized history
  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    config: { 
      systemInstruction,
      tools: [{ googleSearch: {} }] // Enable Google Search for grounding
    },
    history: history.map(h => ({ 
      role: h.role, 
      parts: h.parts.filter(p => p.text && p.text.trim().length > 0) // Filter empty parts just in case
    })).filter(h => h.parts.length > 0),
  });

  const parts: any[] = [];
  if (media) {
    parts.push({
      inlineData: {
        mimeType: media.mimeType,
        data: media.data
      }
    });
  }
  
  if (message && message.trim()) {
    parts.push({ text: message });
  } else if (!media) {
    // If no media and no text, prevent sending empty part (although UI should block this)
    parts.push({ text: " " }); 
  }

  try {
    // Fixed: Use 'message' property instead of passing parts directly
    const result = await chat.sendMessage({ message: { parts } });
    
    const fullText = result.text || "";

    // Extract JSON Block
    let keywords: string[] = [];
    let medicalUpdate = undefined;
    let profileUpdate = undefined;
    let suggestedPostTitle = undefined;
    let postDiagnosis = undefined;
    let displayText = fullText;

    const extractJson = (text: string) => {
      // Try relaxed regex first
      const match = text.match(/~~~json\s*([\s\S]*?)\s*~~~/);
      if (match && match[1]) return { json: match[1], fullMatch: match[0] };
      const match2 = text.match(/```json\s*([\s\S]*?)\s*```/);
      if (match2 && match2[1]) return { json: match2[1], fullMatch: match2[0] };
      
      // Fallback: look for just the JSON object at the end
      const lastBrace = text.lastIndexOf('}');
      const firstBrace = text.lastIndexOf('{', lastBrace);
      if (lastBrace > firstBrace && firstBrace !== -1) {
        // Check if it looks like our JSON block
        const candidate = text.substring(firstBrace, lastBrace + 1);
        if (candidate.includes("keywords") || candidate.includes("medicalUpdate")) {
            return { json: candidate, fullMatch: candidate };
        }
      }

      return null;
    };

    const extracted = extractJson(fullText);

    if (extracted) {
      try {
        const data = JSON.parse(extracted.json);
        if (data.keywords && Array.isArray(data.keywords)) keywords = data.keywords;
        if (data.medicalUpdate) medicalUpdate = data.medicalUpdate;
        if (data.profileUpdate) profileUpdate = data.profileUpdate;
        if (data.suggestedPostTitle) suggestedPostTitle = data.suggestedPostTitle;
        if (data.postDiagnosis) postDiagnosis = data.postDiagnosis;
        
        // Only replace if we confidently found the special block, otherwise keep text intact
        if (extracted.fullMatch.includes("~~~") || extracted.fullMatch.includes("```")) {
          displayText = fullText.replace(extracted.fullMatch, '').trim();
        }
      } catch (e) {
        console.error("Failed to parse AI JSON", e);
      }
    }

    // Fallback keywords if none generated
    if (keywords.length === 0) {
        // Basic keyword extraction from user message
        keywords = message.split(' ').filter(w => w.length > 1).slice(0, 3);
    }

    return { text: displayText, keywords, medicalUpdate, profileUpdate, suggestedPostTitle, postDiagnosis };
  } catch (error) {
    console.error("Chat Send Message Error", error);
    throw error;
  }
};