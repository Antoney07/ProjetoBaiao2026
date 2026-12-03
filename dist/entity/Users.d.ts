import { Situations } from "./Situations";
export declare class Users {
    id: number;
    name: string;
    email: string;
    password: string;
    recoverPassword: string | null;
    situation: Situations;
    createdAt: Date;
    updatedAt: Date;
    private loadedPassword?;
    storeLoadedPassword(): void;
    hashPassword(): Promise<void>;
    comparePassword(password: string): Promise<boolean>;
}
//# sourceMappingURL=Users.d.ts.map