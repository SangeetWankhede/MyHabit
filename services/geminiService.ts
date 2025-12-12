import { GoogleGenAI, Type } from "@google/genai";
import { Habit, HabitLog } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Analyze habits and logs to provide coaching
export const getHabitCoaching = async (habits: Habit[], logs: HabitLog[]): Promise<{ title: string; message: string; type: 'encouragement' | 'suggestion' | 'analysis' }> => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    const context = {
      habits: habits.map(h => ({ name: h.name, category: h.category, streak: h.streak })),
      recentLogs: logs.filter(l => l.date >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]),
      date: today
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an encouraging and analytical habit coach. 
      Analyze the following user data (habits and recent completion logs).
      
      User Data: ${JSON.stringify(context)}
      
      Provide a short, specific insight. It could be celebrating a streak, noticing a pattern (e.g., missing habits on weekends), or suggesting a small adjustment.
      Keep the tone friendly but concise.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A short, catchy header for the insight" },
            message: { type: Type.STRING, description: "The advice or analysis (max 2 sentences)" },
            type: { type: Type.STRING, enum: ['encouragement', 'suggestion', 'analysis'] }
          },
          required: ["title", "message", "type"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    
    throw new Error("No response text");

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      title: "Keep Going!",
      message: "Consistency is key. Try to stick to your schedule today!",
      type: "encouragement"
    };
  }
};

export const suggestHabits = async (goal: string): Promise<Array<{ name: string; category: string; reason: string }>> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `The user has the goal: "${goal}". Suggest 3 specific, atomic habits they could start.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING, description: "Name of the habit" },
                            category: { type: Type.STRING, description: "Category (Health, Productivity, etc)" },
                            reason: { type: Type.STRING, description: "Why this helps" }
                        },
                        required: ["name", "category", "reason"]
                    }
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text);
        }
        return [];
    } catch (error) {
        console.error("Gemini Suggestion Error", error);
        return [];
    }
}
