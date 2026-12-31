import { Router } from "express";
import {
    createUserValidation,
    updateUserValidation,
    result
} from "../middleeware/userValidation.js";
import {
    createAdmin,
    deleteAdmin,
    getAdmin,
    getAdmins,
    updateAdmin,
} from "../controller/adminController.js";
import { verifyToken } from "../middleeware/verifficationToken.js";
import { checkRole } from "../middleeware/checkRole.js";
import { checkId } from "../middleeware/checkId.js";

const adminRouter = Router();

// Semua data admin hanya untuk admin yang sudah login
adminRouter.use(verifyToken, checkRole('admin'))
adminRouter.param('id', checkId)

adminRouter.get('/', getAdmins)
    .post('/', createUserValidation, result, createAdmin)
adminRouter.get('/:id', getAdmin)
    .put('/:id', updateUserValidation, result, updateAdmin)
    .delete('/:id', deleteAdmin)

export default adminRouter;
