import express, { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Situations } from "../entity/Situations";
import { PaginationServices } from "../services/PaginationServices";
import { Not } from "typeorm";
import * as yup from "yup";

const Router = express.Router();

Router.get("/situations", async (req: Request, res: Response) => {
    try {
        const situationRepository = AppDataSource.getRepository(Situations);  
        
        const page = Number(req.query.page) || 1;

        const limit = Number (req.query.limit) || 10;

        const result = await PaginationServices.paginate(situationRepository, page, limit, { id: "DESC" });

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

Router.get("/situations/:id", async (req: Request, res: Response) => {
    try {

        const { id } = req.params;
        const situationRepository = AppDataSource.getRepository(Situations);
        const situations = await situationRepository.findOneBy({ id: parseInt(String(id), 10) });
        
        if (!situations) {
            res.status(404).send("Situação não encontrada.");
            return;
        }
        
        res.status(200).json(situations);
        return;
    } catch (error) {
        console.error(error);
        res.status(500).send("Erro ao visualizar situação.");
        return;
    }
});

Router.post("/situations", async (req: Request, res: Response) => {
    try {
        var data = req.body;

        const schema = yup.object().shape({
            nameSituation: yup.string().required("O campo 'nameSituation' é obrigatório.")
            .min(3, "O campo 'nameSituation' deve ter no mínimo 3 caracteres.")
        });

        await schema.validate(data, { abortEarly: false });

        const newSituationRepository = AppDataSource.getRepository(Situations);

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

    } catch (error) {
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

Router.put("/situations/:id", async (req: Request, res: Response) => {
    try {

        const { id } = req.params;
        var data = req.body;

        const schema = yup.object().shape({
            nameSituation: yup.string().required("O campo 'nameSituation' é obrigatório.")
            .min(3, "O campo 'nameSituation' deve ter no mínimo 3 caracteres.")
        });

        await schema.validate(data, { abortEarly: false });

        const situationRepository = AppDataSource.getRepository(Situations);

        const situations = await situationRepository.findOneBy({ id: parseInt(String(id), 10) });

        if (!situations) {
            res.status(404).send("Situação não encontrada.");
            return;
        }

        const existingSituation = await situationRepository.findOne({
            where: {
                nameSituation: data.nameSituation,
                id: Not(situations.id)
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
        

    } catch (error) {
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

Router.delete("/situations/:id", async (req: Request, res: Response) => {
    try {

        const { id } = req.params;
    
        const situationRepository = AppDataSource.getRepository(Situations);
        const situations = await situationRepository.findOneBy({ id: parseInt(String(id), 10) });

        if (!situations) {
            res.status(404).send("Situação não encontrada.");
            return;
        }
        
        await situationRepository.remove(situations);
        res.status(200).json({ message: "Situação removida com sucesso!" });
        

    } catch (error) {
        console.error(error);
        res.status(500).send("Erro ao apagar situação.");
        return;
    }
});

export default Router;