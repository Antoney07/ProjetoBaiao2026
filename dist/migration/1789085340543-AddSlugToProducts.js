"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddSlugToProducts1789085340543 = void 0;
const typeorm_1 = require("typeorm");
class AddSlugToProducts1789085340543 {
    async up(queryRunner) {
        await queryRunner.addColumn("products", new typeorm_1.TableColumn({
            name: "slug",
            type: "varchar",
            isUnique: true,
            isNullable: true,
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropColumn("products", "slug");
    }
}
exports.AddSlugToProducts1789085340543 = AddSlugToProducts1789085340543;
//# sourceMappingURL=1789085340543-AddSlugToProducts.js.map