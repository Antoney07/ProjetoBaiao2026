import express, { Request, Response } from "express";
import { randomBytes } from "crypto";
import nodemailer from "nodemailer";
import * as yup from "yup";
import { AuthService } from "../services/AuthService";
import { AppDataSource } from "../data-source";
import { Users } from "../entity/Users";
import { verifyToken } from "../middleware/authMiddleware";

declare global {
    namespace Express {
        interface Request {
            userId?: string;
            email?: string;
            name?: string;
        }
    }
}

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

        const transport = nodemailer.createTransport({
         host: process.env.EMAIL_HOST,
         port: Number(process.env.EMAIL_PORT),
         secure: false,
          auth: {
           user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
         }
        });

        var message_content = {
            from: process.env.EMAIL_FROM,
            to: user.email,
            subject: "Recuperação de senha",
            text: `Olá ${user.name},\n\nVocê solicitou a recuperação de senha. Clique no link abaixo para redefinir sua senha:\n\n${data.urlRecoverPassword}?email=${user.email}&key=${user.recoverPassword}\n\nSe você não solicitou a recuperação de senha, ignore este e-mail.\n\nAtenciosamente,\nEquipe ${process.env.APP}`,
            html: `<p>Olá ${user.name},</p><p>Você solicitou a recuperação de senha. Clique no link abaixo para redefinir sua senha:</p><p><a href="${data.urlRecoverPassword}?email=${user.email}&key=${user.recoverPassword}">Redefinir Senha</a></p><p>Se você não solicitou a recuperação de senha, ignore este e-mail.</p><p>Atenciosamente,<br>Equipe ${process.env.APP}</p>`
        } 

        transport.sendMail(message_content, (error, info) => {
          if (error) {
           console.log("Erro ao enviar email: %s", error);
           res.status(500).json({
                message: `Erro ao enviar email de recuperação de senha. Tente novamente mais tarde ou contate ${process.env.EMAIL_ADM}.`,
                error: true
            });
            return;
          } else {
             res.status(200).json({
            message: "Email de recuperação de senha enviado com sucesso.",
            urlRecoverPassword: `${data.urlRecoverPassword}?email=${user.email}&key=${user.recoverPassword}`,
        });
        return;
          }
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

Router.post("/new-users", async (req, res) => {
    try {
        const data = req.body;

        const schema = yup.object().shape({
            name: yup.string().required("O campo nome é obrigatório."),
            email: yup.string().email("O campo email deve ser um e-mail válido.").required("O campo email é obrigatório."),
            password: yup.string().required("O campo senha é obrigatório.").min(6, "A senha deve ter no mínimo 6 caracteres."),
            situationId: yup.number().required("O campo situação é obrigatório.")
        });

        await schema.validate(data, { abortEarly: false });

        const newUserRepository = AppDataSource.getRepository(Users);

        const newUser = newUserRepository.create(data);
        await newUserRepository.save(newUser);

        res.status(201).json({
            message: "Usuário criado com sucesso!",
            user: newUser
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Erro ao criar usuário.");
    }
});

Router.get("/validate-token", verifyToken, (req: Request, res: Response) => {

    res.status(200).json({
        message: "Token válido.",
        userId: (req as any).userId,
    });

})



Router.post("/recover-password", async (req: Request, res: Response) => {
    try {

        var data = req.body;
        const schema = yup.object().shape({
            RecoverPassword: yup.string().required("chave é obrigatória."),
            email: yup.string().email("Email inválido.").required("Email é obrigatório.")
        });

        await schema.validate(data, { abortEarly: false });

        const userRepository = AppDataSource.getRepository(Users);
        const user = await userRepository.findOneBy({ email: data.email, recoverPassword: data.RecoverPassword });

        if (!user) {
            res.status(404).json({
                message: "A chave não é válida."
            });
            return;
        }

        res.status(200).json({
            message: "A chave é válida.",
            email: user.email,
            recoverPassword: user.recoverPassword
        });
        return;

    } catch (error: any) {
       if (error instanceof yup.ValidationError) {
            res.status(400).json({
                message: error.message,
                error: true
            });
            return;
        }
        res.status(500).json({
                message: "A chave não é válida.",
            error: true
        });
    }
});

Router.put("/update-password", async (req: Request, res: Response) => {
    try {

        var data = req.body;
        const schema = yup.object().shape({
            recoverPassword: yup.string().required("chave é obrigatória."),
            email: yup.string().email("Email inválido.").required("Email é obrigatório."),
            password: yup.string().required("Senha é obrigatória.")
        });

        await schema.validate(data, { abortEarly: false });

        const userRepository = AppDataSource.getRepository(Users);
        const user = await userRepository.findOneBy({ email: data.email, recoverPassword: data.recoverPassword });

        if (!user) {
            res.status(404).json({
                message: "A chave não é válida."
            });
            return;
        }

        data.recoveryPassword = null;

        userRepository.merge(user, data);
        await userRepository.save(user);

        res.status(200).json({
            message: "Senha atualizada com sucesso.",
            email: user.email,
            recoverPassword: user.recoverPassword
        });
        return;

    } catch (error: any) {
       if (error instanceof yup.ValidationError) {
            res.status(400).json({
                message: error.message,
                error: true
            });
            return;
        }
        res.status(500).json({
                message: "A chave não é válida.",
            error: true
        });
    }
});

export default Router;