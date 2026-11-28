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

export class ProductController {
  private readonly repository: ProductRepository;

  constructor(repository?: ProductRepository) {
    this.repository = repository ?? new MemoryProductRepository();
  }

  index = async (_req: Request, res: Response): Promise<Response> => {
    try {
      return res.status(200).json(await this.repository.find());
    } catch (error) {
      return res.status(500).json({ message: "Erro ao listar produtos", error });
    }
  };

  show = async (req: Request, res: Response): Promise<Response> => {
    try {
      const product = await this.repository.findOne(req.params.id);
      if (!product) return res.status(404).json({ message: "Produto não encontrado" });
      return res.status(200).json(product);
    } catch (error) {
      return res.status(500).json({ message: "Erro ao buscar produto", error });
    }
  };

  store = async (req: Request, res: Response): Promise<Response> => {
    try {
      const product = await this.repository.create(req.body);
      return res.status(201).json(product);
    } catch (error) {
      return res.status(400).json({ message: "Erro ao criar produto", error });
    }
  };

  update = async (req: Request, res: Response): Promise<Response> => {
    try {
      const product = await this.repository.update(req.params.id, req.body);
      if (!product) return res.status(404).json({ message: "Produto não encontrado" });
      return res.status(200).json(product);
    } catch (error) {
      return res.status(400).json({ message: "Erro ao atualizar produto", error });
    }
  };

  destroy = async (req: Request, res: Response): Promise<Response> => {
    try {
      const deleted = await this.repository.delete(req.params.id);
      if (!deleted) return res.status(404).json({ message: "Produto não encontrado" });
      return res.status(204).send();
    } catch (error) {
      return res.status(500).json({ message: "Erro ao remover produto", error });
    }
  };

  // Names commonly used in Express routes.
  findAll = this.index;
  findById = this.show;
  create = this.store;
  remove = this.destroy;
}

class MemoryProductRepository implements ProductRepository {
  private readonly products = new Map<string, Product>();

  async find(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async findOne(id: string): Promise<Product | null> {
    return this.products.get(id) ?? null;
  }

  async create(data: Omit<Product, "id">): Promise<Product> {
    const product = { ...data, id: crypto.randomUUID() } as Product;
    this.products.set(product.id, product);
    return product;
  }

  async update(id: string, data: Partial<Omit<Product, "id">>): Promise<Product | null> {
    const current = this.products.get(id);
    if (!current) return null;

    const updated = { ...current, ...data, id };
    this.products.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.products.delete(id);
  }
}

export default new ProductController();
