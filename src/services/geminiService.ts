import { GoogleGenAI, Type } from "@google/genai";
import { WorldState, DivineAction, ChronicleEntry } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function evolveWorld(
  currentState: WorldState,
  action: DivineAction
): Promise<{ newState: WorldState; chronicle: Omit<ChronicleEntry, 'id'> }> {
  const prompt = `
    You are the Divine Intelligence of a world called Aetheria. 
    The current state of the world is: ${JSON.stringify(currentState)}.
    The Creator has performed a Divine Action: ${JSON.stringify(action)}.

    RULES FOR EVOLUTION:
    1. MOONS: 
       - If the action is "LaunchObject", a new impact ring (proto-moon) MUST be created. 
       - If the target is "Asteroid", create a small ring. 
       - If the target is "Planetesimal", create a large ring and significantly decrease world stability.
       - New moons start with age 0 (represented as a ring of debris).
       - Existing moons in the state should have their age incremented by 1.
       - When a moon reaches age 3, it becomes a solid sphere.
       - Limit to 3 moons total. If more are launched, they might collide or be destroyed.
    2. LIFEFORMS: 
       - If the action is "CreateLife", increase population significantly and add new biomes.
       - If the element is "Water", create aquatic life. 
       - If "Earth", create terrestrial life.
    3. CIVILIZATIONS: Manage up to 10 specific civilizations based on the world's state:
       - Roman, Mongolian, Chinese, Greek, European, Tribal, Scandinavian, Russian/Slavic, Incan, Aztec.
       - Civilizations should rise, fall, or merge based on population, stability, and actions.
       - Provide a name, description, traits, and techLevel (0-100) for each active civilization.
    4. STATE UPDATES: Update all numerical values (population, temperature, etc.) based on the action.

    Based on this action and the current state, determine the new state of the world and write a chronicle entry.
    The chronicle entry should include:
    - event: A short name for what happened.
    - consequence: A poetic description of the physical changes.
    - revelation: A cryptic, divine message to the Creator.

    Return the response in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          newState: {
            type: Type.OBJECT,
            properties: {
              age: { type: Type.NUMBER },
              population: { type: Type.NUMBER },
              temperature: { type: Type.NUMBER },
              humidity: { type: Type.NUMBER },
              stability: { type: Type.NUMBER },
              biomes: { type: Type.ARRAY, items: { type: Type.STRING } },
              civilizationLevel: { type: Type.STRING },
              civilizations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    traits: { type: Type.ARRAY, items: { type: Type.STRING } },
                    population: { type: Type.NUMBER },
                    techLevel: { type: Type.NUMBER },
                  },
                },
              },
              moons: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    age: { type: Type.NUMBER },
                    size: { type: Type.NUMBER },
                    color: { type: Type.STRING },
                    orbitRadius: { type: Type.NUMBER },
                    angle: { type: Type.NUMBER },
                  },
                },
              },
              lastEvent: { type: Type.STRING },
            },
            required: ["age", "population", "temperature", "humidity", "stability", "biomes", "civilizationLevel", "moons", "lastEvent"],
          },
          chronicle: {
            type: Type.OBJECT,
            properties: {
              age: { type: Type.NUMBER },
              event: { type: Type.STRING },
              consequence: { type: Type.STRING },
              revelation: { type: Type.STRING },
            },
            required: ["age", "event", "consequence", "revelation"],
          },
        },
        required: ["newState", "chronicle"],
      },
    },
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return result;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return {
      newState: { ...currentState, age: currentState.age + 1, lastEvent: "The void whispered back." },
      chronicle: {
        age: currentState.age + 1,
        event: "Divine Silence",
        consequence: "The world held its breath as the heavens flickered.",
        revelation: "Even gods face the unknown.",
      },
    };
  }
}
