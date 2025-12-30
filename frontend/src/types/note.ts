export interface Note {
    id: number;
    title: string;
    file_path: string;
    recognized_text?: string;
    audio_path?: string;
    video_path?: string;
    created_at: string;
    user_id: number;
}
