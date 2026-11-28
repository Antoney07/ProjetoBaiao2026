import { DataSource } from "typeorm";

import { Users } from "../entity/Users";
import { Situations } from "../entity/Situations";


export default class CreateUserSeeds {
    public async run(dataSource: DataSource): Promise<void> {
        console.log("Iniciando a criação do usuário...");

        const userRepository = dataSource.getRepository(Users);
        const situationRepository = dataSource.getRepository(Situations);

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