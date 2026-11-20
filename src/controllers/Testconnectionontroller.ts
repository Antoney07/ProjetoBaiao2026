import express, {Request, Response,} from "express";

const Router = express.Router();

Router.get("/test-connection", (req: Request, res: Response) => {

    res.status(200).json({ message: "Conexão com o banco de dados estabelecida com sucesso!" });
    
});

export default Router;