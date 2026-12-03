"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddRecoverPasswordToUsers1789085363453 = void 0;
const typeorm_1 = require("typeorm");
class AddRecoverPasswordToUsers1789085363453 {
    async up(queryRunner) {
        await queryRunner.addColumn("users", new typeorm_1.TableColumn({
            name: "recoverPassword",
            type: "varchar",
            length: "255",
            isNullable: true,
            isUnique: true
        }));
        await queryRunner.query("ALTER TABLE `users` MODIFY COLUMN `recoverPassword` varchar(255) NULL AFTER `password`");
    }
    async down(queryRunner) {
        await queryRunner.dropColumn("users", "recoverPassword");
    }
}
exports.AddRecoverPasswordToUsers1789085363453 = AddRecoverPasswordToUsers1789085363453;
//# sourceMappingURL=1789085363453-AddRecoverPasswordToUsers.js.map