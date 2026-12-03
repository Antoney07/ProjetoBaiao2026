declare global {
    namespace Express {
        interface Request {
            userId?: string;
            email?: string;
            name?: string;
        }
    }
}
declare const Router: import("express-serve-static-core").Router;
export default Router;
//# sourceMappingURL=AuthController.d.ts.map