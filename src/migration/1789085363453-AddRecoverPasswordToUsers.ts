import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddRecoverPasswordToUsers1789085363453 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn("users", new TableColumn({
            name: "recoverPassword",
            type: "varchar",
            length: "255",
            isNullable: true,
            isUnique: true
        }));

       await queryRunner.query(  "ALTER TABLE `users` MODIFY COLUMN `recoverPassword` varchar(255) NULL AFTER `password`");
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn("users", "recoverPassword");
    }

}