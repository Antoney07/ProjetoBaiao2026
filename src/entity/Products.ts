import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm"
import { ProductCategories } from "./ProductCategories"
import { ProductSituations } from "./ProductSituations"

@Entity("products")
export class Products {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    name!: string

    @Column({ unique: true })
    slug!: string

    @Column({ type: "longtext" })
    description!: string

    // O MySQL devolve DECIMAL como texto; o transformer converte para number.
    @Column({
        type: "decimal",
        precision: 10,
        scale: 2,
        transformer: {
            to: (value?: number) => value,
            from: (value?: string | null) => (value === null || value === undefined ? value : parseFloat(value)),
        },
    })
    price!: number

    @ManyToOne(() => ProductSituations, (productSituation) => productSituation.products)
    @JoinColumn({ name: "productSituationId" })
    productSituation!: ProductSituations;

    @ManyToOne(() => ProductCategories, (productCategory) => productCategory.products)
    @JoinColumn({ name: "productCategoryId" })
    productCategory!: ProductCategories;

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
    createdAt!: Date;

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP" })
    updatedAt!: Date;
}
