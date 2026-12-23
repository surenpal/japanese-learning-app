/** What a call can be about. `brief` tells the AI how to run it. */
export const TOPICS = [
  { id: "chat", ja: "おしゃべり", name: "Just chat", desc: "Your day, food, plans, anything.", brief: "Have an ordinary friendly chat, the way friends talk on the phone. Ask about their day, then follow whatever they bring up." },
  { id: "meet", ja: "はじめまして", name: "Meet someone new", desc: "Say who you are and ask back.", brief: "Pretend you are meeting for the first time at a language exchange. Trade names, home towns, work or study, and hobbies." },
  { id: "restaurant", ja: "レストラン", name: "Order at a restaurant", desc: "You are the customer.", brief: "Play a waiter in a small, casual restaurant. The learner is the customer. Seat them, take the order, suggest something, and bring the bill at the end." },
  { id: "work", ja: "アルバイトの面接", name: "Job interview", desc: "For a part-time job.", brief: "Play a kind shop manager interviewing the learner for a part-time job. Ask about their reasons, experience and free days. Use polite Japanese." },
] as const;

export type Topic = (typeof TOPICS)[number];
export type TopicId = Topic["id"];

export const topicById = (id: unknown): Topic | undefined => TOPICS.find((t) => t.id === id);
