export interface LessonPlan {
    id: string;
    title: string;
    level: string;
    topic: string;
    learningObjectives: string;
    vocabulary: string;
    durationEstimation: number;
    conversationScripts: ConversationScript[];
}

export interface ConversationScript {
    id: string;
    progress: number;
}
