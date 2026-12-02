"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const data_source_1 = require("../data-source");
const Users_1 = require("../entity/Users");
const PaginationServices_1 = require("../services/PaginationServices");
const yup = __importStar(require("yup"));
// @ts-ignore - bcrypt provides runtime types through its package/bindings in this project
const bcrypt_1 = __importDefault(require("bcrypt"));
const authMiddleware_1 = require("../middleware/authMiddleware");
const Router = express_1.default.Router();
Router.get("/users", authMiddleware_1.verifyToken, async (req, res) => {
    try {
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const result = await PaginationServices_1.PaginationServices.paginate(userRepository, page, limit, { id: "DESC" }, { situation: true });
        res.status(200).json(result);
        return;
    }
    catch (error) {
        res.status(400).json({
            error: true,
            message: error instanceof Error ? error.message : String(error)
        });
        return;
    }
});
Router.get("/users/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const user = await userRepository.findOne({ where: { id: parseInt(String(id), 10) }, relations: { situation: true } });
        if (!user) {
            res.status(404).send("Usuário não encontrado.");
            return;
        }
        res.status(200).json(user);
        return;
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Erro ao visualizar usuário.");
        return;
    }
});
Router.post("/users", async (req, res) => {
    try {
        const data = req.body;
        const schema = yup.object().shape({
            name: yup.string().required("O campo nome é obrigatório."),
            email: yup.string().email("O campo email deve ser um e-mail válido.").required("O campo email é obrigatório."),
            password: yup.string().required("O campo senha é obrigatório.").min(6, "A senha deve ter no mínimo 6 caracteres."),
            situationId: yup.number().required("O campo situação é obrigatório.")
        });
        await schema.validate(data, { abortEarly: false });
        const newUserRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const newUser = newUserRepository.create(data);
        await newUserRepository.save(newUser);
        res.status(201).json({
            message: "Usuário criado com sucesso!",
            user: newUser
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Erro ao criar usuário.");
    }
});
Router.put("/users/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const user = await userRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!user) {
            res.status(404).send("Usuário não encontrado.");
            return;
        }
        userRepository.merge(user, data);
        data.password = await bcrypt_1.default.hash(data.password, 10);
        const updatedUser = await userRepository.save(user);
        res.status(200).json(user);
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Erro ao atualizar usuário.");
        return;
    }
});
Router.put("/users/:id/password", async (req, res) => {
    try {
        const { id } = req.params;
        const { password } = req.body;
        const schema = yup.object().shape({
            password: yup.string().required("O campo senha é obrigatório.").min(6, "A senha deve ter no mínimo 6 caracteres."),
        });
        await schema.validate({ password }, { abortEarly: false });
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const user = await userRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!user) {
            res.status(404).send("Usuário não encontrado.");
            return;
        }
        user.password = await bcrypt_1.default.hash(password, 10);
        await userRepository.merge(user, { password: user.password });
        await userRepository.save(user);
        res.status(200).json({ message: "Senha atualizada com sucesso!" });
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Erro ao atualizar senha.");
        return;
    }
});
Router.delete("/users/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const user = await userRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!user) {
            res.status(404).send("Usuário não encontrado.");
            return;
        }
        await userRepository.remove(user);
        res.status(200).json({ message: "Usuário removido com sucesso!" });
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Erro ao apagar usuário.");
        return;
    }
});
exports.default = Router;
//# sourceMappingURL=UsersController.js.map