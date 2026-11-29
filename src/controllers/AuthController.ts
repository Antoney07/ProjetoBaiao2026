import express, { Request, Response } from "express";
import { AuthService } from "../services/AuthService";

const Router = express.Router();

Router.post("/", async (req: Request, res: Response) => {
    try {

        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).send("Email e senha são obrigatórios.");
            return;
        }

        const authService = new AuthService();
        const userData = await authService.login(email, password);

        res.status(200).json({ message: "Login realizado com sucesso.", user: userData });

    } catch (error: any) {
        res.status(401).json({
            message: error.message || "Erro ao realizar login.",
            error: true
        });
        return;
    }
});

export default Router;