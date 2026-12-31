import { Router } from "express";
import { createUser,
         deleteUser,
         getUser,
         getUsers,
         updateUser 
        } from "../controller/userController.js";
import { createUserValidation,
         updateUserValidation,
         result      
       } from "../middleeware/userValidation.js";
import { verifyToken } from "../middleeware/verifficationToken.js";
import { checkRole } from "../middleeware/checkRole.js";
import { checkId } from "../middleeware/checkId.js";

const userRouter = Router()

userRouter.param('id', checkId)

// Pendaftaran akun terbuka untuk umum, sisanya hanya untuk admin
userRouter.post('/', createUserValidation, result, createUser)
userRouter.use(verifyToken, checkRole('admin'))
userRouter.get('/', getUsers)
userRouter.get('/:id', getUser)
          .put('/:id', updateUserValidation, result, updateUser)
          .delete('/:id', deleteUser)

export default userRouter;
