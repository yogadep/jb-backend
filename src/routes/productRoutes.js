import { Router } from "express";
import { 
         getAllProducts,
         getProduct,
         createProduct,
         updateProduct,
         deleteProduduct,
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

const productRouter = Router()

productRouter.get('/', getAllProducts)
             .get('/:category', getProductsByCategory)
             .post('/', verifyToken, checkRole('admin'), upload.single('image'), createProductValidation, result, createProduct);
productRouter.get('/:id', getProduct)
             .put('/:id', verifyToken, checkRole('admin'), upload.single('image'), updateProductValidation, result, updateProduct)
             .delete('/:id', verifyToken, checkRole('admin'), deleteProduduct)

export default productRouter;