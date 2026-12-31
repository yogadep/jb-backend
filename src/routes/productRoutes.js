import { Router } from "express";
import { 
         getAllProducts,
         getProduct,
         createProduct,
         updateProduct,
         deleteProduct,
         getProductsByCategory
        } from "../controller/productController.js";
import { 
        createProductValidation,
        updateProductValidation,
        result 
       } from "../middleeware/productValidation.js";
import { upload } from "../middleeware/uploadPic.js";
import { verifyToken } from "../middleeware/verifficationToken.js";
import { checkRole } from "../middleeware/checkRole.js";
import { checkId } from "../middleeware/checkId.js";

const productRouter = Router()
const adminOnly = [verifyToken, checkRole('admin')]

productRouter.param('id', checkId)

productRouter.get('/', getAllProducts)
             .post('/', adminOnly, upload.single('image'), createProductValidation, result, createProduct)
// ID MongoDB selalu 24 karakter hex, jadi tidak tertukar dengan nama kategori
productRouter.get('/:id([0-9a-fA-F]{24})', getProduct)
             .get('/:category', getProductsByCategory)
productRouter.put('/:id', adminOnly, upload.single('image'), updateProductValidation, result, updateProduct)
             .delete('/:id', adminOnly, deleteProduct)

export default productRouter;
