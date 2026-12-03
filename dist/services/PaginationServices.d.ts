import { FindOptionsOrder, ObjectLiteral, Repository } from "typeorm";
interface PaginationResult<T> {
    error: boolean;
    data: T[];
    currentPage: number;
    lastPage: number;
    totalRecords: number;
    relations?: string[];
}
export declare class PaginationServices {
    static paginate<T extends ObjectLiteral>(repository: Repository<T>, page?: number, limit?: number, order?: FindOptionsOrder<T>, relations?: string[]): Promise<PaginationResult<T>>;
}
export {};
//# sourceMappingURL=PaginationServices.d.ts.map