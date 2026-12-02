import express, { Request, Response } from "express";
import { randomBytes } from "crypto";
import * as yup from "yup";
import { AuthService } from "../services/AuthService";
import { AppDataSource } from "../data-source";
import { Users } from "../entity/Users";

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

Router.post("/recover-password", async (req: Request, res: Response) => {
    try {

        var data = req.body;
        const schema = yup.object().shape({
            urlRecoverPassword: yup.string().required("URL de recuperação de senha é obrigatória."),
            email: yup.string().email("Email inválido.").required("Email é obrigatório.")
        });

        await schema.validate(data, { abortEarly: false });

        const userRepository = AppDataSource.getRepository(Users);
        const user = await userRepository.findOneBy({ email: data.email });

        if (!user) {
            res.status(404).json({
                message: "Usuário não encontrado."
            });
            return;
        }

        user.recoverPassword = randomBytes(32).toString("hex");
        await userRepository.save(user);

        res.status(200).json({
            message: "Token de recuperação de senha gerado com sucesso.",
            urlRecoverPassword: `${data.urlRecoverPassword}?email=${user.email}&key=${user.recoverPassword}`,
            key: user.recoverPassword
        });

    } catch (error: any) {
       if (error instanceof yup.ValidationError) {
            res.status(400).json({
                message: error.message,
                error: true
            });
            return;
        }
        res.status(500).json({
            message: error.message || "Erro ao recuperar senha.",
            error: true
        });
    }
});

export default Router;