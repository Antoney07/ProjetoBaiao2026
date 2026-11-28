"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddPasswordToUsers1789085354216 = void 0;
const typeorm_1 = require("typeorm");
class AddPasswordToUsers1789085354216 {
    async up(queryRunner) {
        await queryRunner.addColumn("users", new typeorm_1.TableColumn({
            name: "password",
            type: "varchar",
            isNullable: false,
        }));
        await queryRunner.query("ALTER TABLE users MODIFY COLUMN password VARCHAR(255) AFTER email;");
    }
    async down(queryRunner) {
        await queryRunner.dropColumn("users", "password");
    }
}
exports.AddPasswordToUsers1789085354216 = AddPasswordToUsers1789085354216;
//# sourceMappingURL=1789085354216-AddPasswordToUsers.js.map