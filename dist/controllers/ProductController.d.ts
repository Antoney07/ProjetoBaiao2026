import { Request, Response } from "express";
interface Product {
    id: string;
    [key: string]: unknown;
}
interface ProductRepository {
    find(): Promise<Product[]>;
    findOne(id: string): Promise<Product | null>;
    create(data: Omit<Product, "id">): Promise<Product>;
    update(id: string, data: Partial<Omit<Product, "id">>): Promise<Product | null>;
    delete(id: string): Promise<boolean>;
}
export declare class ProductController {
    private readonly repository;
    constructor(repository?: ProductRepository);
    index: (_req: Request, res: Response) => Promise<Response>;
    show: (req: Request, res: Response) => Promise<Response>;
    store: (req: Request, res: Response) => Promise<Response>;
    update: (req: Request, res: Response) => Promise<Response>;
    destroy: (req: Request, res: Response) => Promise<Response>;
    findAll: (_req: Request, res: Response) => Promise<Response>;
    findById: (req: Request, res: Response) => Promise<Response>;
    create: (req: Request, res: Response) => Promise<Response>;
    remove: (req: Request, res: Response) => Promise<Response>;
}
declare const _default: ProductController;
export default _default;
//# sourceMappingURL=ProductController.d.ts.map