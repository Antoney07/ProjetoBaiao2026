import {AppDataSource} from "../data-source";
import { Users } from "../entity/Users";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export class AuthService {

    private userRepository = AppDataSource.getRepository("Users");

    async login(email: string, password: string): Promise<{ id: number; name: string; email: string; token: string } | null> {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) {
            throw new Error("Email ou senha inválidos.");
        }

        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            throw new Error("Email ou senha inválidos.");
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET as string, { expiresIn: "1h" });
        return { id: user.id, name: user.name, email: user.email, token };
    }

}