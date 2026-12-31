export type User = {
    id: number;
    name: string;
    email: string;
    avatar: string | null;
    is_admin: boolean;
};

export type Auth = {
    user: User | null;
};
