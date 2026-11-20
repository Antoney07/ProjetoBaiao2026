"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const Router = express_1.default.Router();
Router.get("/test-connection", (req, res) => {
    res.status(200).json({ message: "Conexão com o banco de dados estabelecida com sucesso!" });
});
exports.default = Router;
//# sourceMappingURL=Testconnectionontroller.js.map