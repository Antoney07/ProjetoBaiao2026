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
const Situations_1 = require("../entity/Situations");
const PaginationServices_1 = require("../services/PaginationServices");
const typeorm_1 = require("typeorm");
const yup = __importStar(require("yup"));
const Router = express_1.default.Router();
Router.get("/situations", async (req, res) => {
    try {
        const situationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situations);
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const result = await PaginationServices_1.PaginationServices.paginate(situationRepository, page, limit, { id: "DESC" });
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
Router.get("/situations/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const situationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situations);
        const situations = await situationRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!situations) {
            res.status(404).send("Situação não encontrada.");
            return;
        }
        res.status(200).json(situations);
        return;
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Erro ao visualizar situação.");
        return;
    }
});
Router.post("/situations", async (req, res) => {
    try {
        var data = req.body;
        const schema = yup.object().shape({
            nameSituation: yup.string().required("O campo 'nameSituation' é obrigatório.")
                .min(3, "O campo 'nameSituation' deve ter no mínimo 3 caracteres.")
        });
        await schema.validate(data, { abortEarly: false });
        const newSituationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situations);
        const existingSituation = await newSituationRepository.findOneBy({ nameSituation: data.nameSituation });
        if (existingSituation) {
            res.status(400).json({
                error: true,
                message: "Já existe uma situação com esse nome."
            });
            return;
        }
        const newSituation = newSituationRepository.create(data);
        await newSituationRepository.save(newSituation);
        res.status(201).json({
            message: "Situação criada com sucesso!",
            situation: newSituation
        });
    }
    catch (error) {
        if (error instanceof yup.ValidationError) {
            res.status(400).json({
                error: true,
                message: error.message
            });
            return;
        }
        console.error(error);
        res.status(500).send("Erro ao criar situação.");
    }
});
Router.put("/situations/:id", async (req, res) => {
    try {
        const { id } = req.params;
        var data = req.body;
        const schema = yup.object().shape({
            nameSituation: yup.string().required("O campo 'nameSituation' é obrigatório.")
                .min(3, "O campo 'nameSituation' deve ter no mínimo 3 caracteres.")
        });
        await schema.validate(data, { abortEarly: false });
        const situationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situations);
        const situations = await situationRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!situations) {
            res.status(404).send("Situação não encontrada.");
            return;
        }
        const existingSituation = await situationRepository.findOne({
            where: {
                nameSituation: data.nameSituation,
                id: (0, typeorm_1.Not)(situations.id)
            }
        });
        if (existingSituation) {
            res.status(400).json({
                error: true,
                message: "Já existe uma situação com esse nome."
            });
            return;
        }
        situationRepository.merge(situations, data);
        const updatedSituation = await situationRepository.save(situations);
        res.status(200).json(updatedSituation);
    }
    catch (error) {
        if (error instanceof yup.ValidationError) {
            res.status(400).json({
                error: true,
                message: error.message
            });
            return;
        }
        console.error(error);
        res.status(500).send("Erro ao atualizar situação.");
        return;
    }
});
Router.delete("/situations/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const situationRepository = data_source_1.AppDataSource.getRepository(Situations_1.Situations);
        const situations = await situationRepository.findOneBy({ id: parseInt(String(id), 10) });
        if (!situations) {
            res.status(404).send("Situação não encontrada.");
            return;
        }
        await situationRepository.remove(situations);
        res.status(200).json({ message: "Situação removida com sucesso!" });
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Erro ao apagar situação.");
        return;
    }
});
exports.default = Router;
//# sourceMappingURL=SituationsController.js.map