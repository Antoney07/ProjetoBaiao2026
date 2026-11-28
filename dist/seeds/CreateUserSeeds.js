"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Users_1 = require("../entity/Users");
const Situations_1 = require("../entity/Situations");
class CreateUserSeeds {
    async run(dataSource) {
        console.log("Iniciando a criação do usuário...");
        const userRepository = dataSource.getRepository(Users_1.Users);
        const situationRepository = dataSource.getRepository(Situations_1.Situations);
        const existingUser = await userRepository.count();
        if (existingUser > 0) {
            console.log("Usuário já existe. Pulando a criação do usuário.");
            return;
        }
        const situation = await situationRepository.findOneBy({ id: 1 });
        if (!situation) {
            console.error("Situação com ID 1 não encontrada. Certifique-se de que a situação exista antes de criar o usuário.");
            return;
        }
        const users = [
            {
                id: 1,
                name: "Antony",
                email: "antony@example.com",
                password: "123456",
                situation: situation
            },
            {
                id: 2,
                name: "Maria",
                email: "maria@example.com",
                password: "123456",
                situation: situation
            }
        ];
        await userRepository.save(users);
        console.log("Usuário criado com sucesso!");
    }
}
exports.default = CreateUserSeeds;
//# sourceMappingURL=CreateUserSeeds.js.map