"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductController = void 0;
class ProductController {
    repository;
    constructor(repository) {
        this.repository = repository ?? new MemoryProductRepository();
    }
    index = async (_req, res) => {
        try {
            return res.status(200).json(await this.repository.find());
        }
        catch (error) {
            return res.status(500).json({ message: "Erro ao listar produtos", error });
        }
    };
    show = async (req, res) => {
        try {
            const product = await this.repository.findOne(req.params.id);
            if (!product)
                return res.status(404).json({ message: "Produto não encontrado" });
            return res.status(200).json(product);
        }
        catch (error) {
            return res.status(500).json({ message: "Erro ao buscar produto", error });
        }
    };
    store = async (req, res) => {
        try {
            const product = await this.repository.create(req.body);
            return res.status(201).json(product);
        }
        catch (error) {
            return res.status(400).json({ message: "Erro ao criar produto", error });
        }
    };
    update = async (req, res) => {
        try {
            const product = await this.repository.update(req.params.id, req.body);
            if (!product)
                return res.status(404).json({ message: "Produto não encontrado" });
            return res.status(200).json(product);
        }
        catch (error) {
            return res.status(400).json({ message: "Erro ao atualizar produto", error });
        }
    };
    destroy = async (req, res) => {
        try {
            const deleted = await this.repository.delete(req.params.id);
            if (!deleted)
                return res.status(404).json({ message: "Produto não encontrado" });
            return res.status(204).send();
        }
        catch (error) {
            return res.status(500).json({ message: "Erro ao remover produto", error });
        }
    };
    // Names commonly used in Express routes.
    findAll = this.index;
    findById = this.show;
    create = this.store;
    remove = this.destroy;
}
exports.ProductController = ProductController;
class MemoryProductRepository {
    products = new Map();
    async find() {
        return Array.from(this.products.values());
    }
    async findOne(id) {
        return this.products.get(id) ?? null;
    }
    async create(data) {
        const product = { ...data, id: crypto.randomUUID() };
        this.products.set(product.id, product);
        return product;
    }
    async update(id, data) {
        const current = this.products.get(id);
        if (!current)
            return null;
        const updated = { ...current, ...data, id };
        this.products.set(id, updated);
        return updated;
    }
    async delete(id) {
        return this.products.delete(id);
    }
}
exports.default = new ProductController();
//# sourceMappingURL=ProductController.js.map