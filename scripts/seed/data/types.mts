export type Person = [username: string, displayName: string, lang: string, logs: number, bio: string];

export type Review = [rating: number, lang: string, text: string];

export type ReviewSet = { slug: string; reviews: Review[] };
