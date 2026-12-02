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
const crypto_1 = require("crypto");
const yup = __importStar(require("yup"));
const AuthService_1 = require("../services/AuthService");
const data_source_1 = require("../data-source");
const Users_1 = require("../entity/Users");
const Router = express_1.default.Router();
Router.post("/", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).send("Email e senha são obrigatórios.");
            return;
        }
        const authService = new AuthService_1.AuthService();
        const userData = await authService.login(email, password);
        res.status(200).json({ message: "Login realizado com sucesso.", user: userData });
    }
    catch (error) {
        res.status(401).json({
            message: error.message || "Erro ao realizar login.",
            error: true
        });
        return;
    }
});
Router.post("/recover-password", async (req, res) => {
    try {
        var data = req.body;
        const schema = yup.object().shape({
            urlRecoverPassword: yup.string().required("URL de recuperação de senha é obrigatória."),
            email: yup.string().email("Email inválido.").required("Email é obrigatório.")
        });
        await schema.validate(data, { abortEarly: false });
        const userRepository = data_source_1.AppDataSource.getRepository(Users_1.Users);
        const user = await userRepository.findOneBy({ email: data.email });
        if (!user) {
            res.status(404).json({
                message: "Usuário não encontrado."
            });
            return;
        }
        user.recoverPassword = (0, crypto_1.randomBytes)(32).toString("hex");
        await userRepository.save(user);
        res.status(200).json({
            message: "Token de recuperação de senha gerado com sucesso.",
            urlRecoverPassword: `${data.urlRecoverPassword}?email=${user.email}&key=${user.recoverPassword}`,
            key: user.recoverPassword
        });
    }
    catch (error) {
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
exports.default = Router;
//# sourceMappingURL=AuthController.js.map