import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface InfographicData {
  title: string;
  subtitle: string;
  illustrationSeed: string;
  sections: {
    title: string;
    content: string;
    iconType: "info" | "alert" | "check" | "heart" | "activity" | "shield";
  }[];
  statistics: {
    label: string;
    value: string;
    description: string;
  }[];
  callToAction: string;
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export async function generateInfographicContent(theme: string, sources?: string[]): Promise<InfographicData> {
  const tools: any[] = [];
  if (sources && sources.length > 0) {
    tools.push({ urlContext: {} });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: `Bạn là một chuyên gia truyền thông y tế và marketing tại Khoa Nội Tim Mạch - Lão Học, Bệnh viện Đa khoa Hậu Lộc. 
    Hãy tạo nội dung CHI TIẾT và CHUYÊN SÂU cho một infographic về chủ đề: "${theme}". 
    ${sources && sources.length > 0 ? `Sử dụng thông tin từ các nguồn sau để đảm bảo tính chính xác: ${sources.join(", ")}.` : ""}
    
    Yêu cầu nội dung:
    1. Tiêu đề và phụ đề phải thu hút, đánh đúng tâm lý người bệnh/người nhà.
    2. Cung cấp ĐÚNG 5 phần nội dung (sections) CHI TIẾT và CỤ THỂ (ví dụ: thay vì nói "ăn ít muối", hãy nói "không quá 5g muối/ngày, tương đương 1 thìa cà phê").
    3. Đưa ra các lời khuyên có tính hành động cao (Actionable advice).
    4. Đảm bảo tính chính xác tuyệt đối về mặt y khoa cho đối tượng người cao tuổi.
    5. Ngôn ngữ: Tiếng Việt, chuyên nghiệp nhưng dễ hiểu với người dân.
    
    Lưu ý: illustrationSeed là một từ khóa tiếng Anh ngắn gọn để tìm hình ảnh minh họa phù hợp (ví dụ: "heart", "elderly", "hospital", "nutrition").`,
    config: {
      tools: tools.length > 0 ? tools : undefined,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          illustrationSeed: { type: Type.STRING, description: "English keyword for image search" },
          sections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                iconType: { 
                  type: Type.STRING, 
                  enum: ["info", "alert", "check", "heart", "activity", "shield"] 
                }
              },
              required: ["title", "content", "iconType"]
            }
          },
          statistics: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["label", "value", "description"]
            }
          },
          callToAction: { type: Type.STRING },
          colorPalette: {
            type: Type.OBJECT,
            properties: {
              primary: { type: Type.STRING, description: "Hex color code (e.g. #2563eb)" },
              secondary: { type: Type.STRING },
              accent: { type: Type.STRING }
            },
            required: ["primary", "secondary", "accent"]
          }
        },
        required: ["title", "subtitle", "illustrationSeed", "sections", "statistics", "callToAction", "colorPalette"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}
