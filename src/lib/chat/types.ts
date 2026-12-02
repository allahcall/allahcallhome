export const maxQuestion = 1600;
export const maxHistory = 6;
export type ChatMessage = { role: "user" | "assistant"; content: string };
export type ChatSource = { number: number; title: string; url: string };
export type ChatReply = { answer: string; sources: ChatSource[]; mode: "answer" | "library" };
