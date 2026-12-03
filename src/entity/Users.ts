import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, BeforeUpdate, BeforeInsert, AfterLoad } from "typeorm"
// @ts-ignore: bcrypt requires its package and the corresponding TypeScript declarations
import * as bcrypt from "bcrypt"
import { Situations } from "./Situations"

@Entity("users")
export class Users {
    @PrimaryGeneratedColumn()
    id!: number

    @Column()
    name!: string

    @Column({ unique: true })
    email!: string

    @Column()
    password!: string

    @Column({ type: "varchar", length: 255, nullable: true, unique: true })
    recoverPassword!: string | null

    @ManyToOne(() => Situations, (situation) => situation.users)
    @JoinColumn({ name: "situationId" })
    situation!: Situations;

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
    createdAt!: Date;

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP" })
    updatedAt!: Date;

    // Guarda a senha (já criptografada) como veio do banco, para só
    // criptografar de novo quando ela realmente for alterada.
    private loadedPassword?: string;

    @AfterLoad()
    storeLoadedPassword(): void {
        this.loadedPassword = this.password;
    }

    @BeforeInsert()
    @BeforeUpdate()
    async hashPassword(): Promise<void> {
        if (this.password && this.password !== this.loadedPassword) {
            this.password = await bcrypt.hash(this.password, 10);
            this.loadedPassword = this.password;
        }
    }

    async comparePassword(password: string): Promise<boolean> {
        return bcrypt.compare(password, this.password);
    }
}