import Product from "../model/product.js";

export const getAllProducts = async (req, res, next) => {
    try {
        const products = await Product.find()
        return res.status(200).json({ products })
    } catch (error) {
        next(error)
    }
}

// Get Produk berdasarkan kategori
export const getProductsByCategory = async (req, res, next) => {
    const { category } = req.params;

    const allowedCategories = [
            'wedding',
            'prewededding',
            'graduation',
            'other',
            'studio',
            'maternity',
            'product'
        ];
    if (!allowedCategories.includes(category.toLowerCase())) {
        return res.status(400).json({ message: 'Kategori tidak valid' });
    }

    try {
        const products = await Product.find({ category: category.toLowerCase() });

        if (products.length === 0) {
            return res.status(404).json({ message: 'Produk dengan kategori ini tidak ditemukan' });
        }

        return res.status(200).json({ products });
    } catch (error) {
        next(error);
    }
};


export const getProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        return res.status(200).json({ product })
    } catch (error) {
        next(error)
    }
}

export const createProduct = async (req, res, next) => {
    const { name, category, description } = req.body;
    const image = req.file.path;

    try {
        const newProduct = new Product({ 
            name,
            category,
            description,
            image
        })
        const savedProduct = await newProduct.save()
        return res.status(200).json({ message:"Succesfully added product", savedProduct })
    } catch (error) {
        next(error);
    }
}

export const updateProduct = async (req, res, next) => {
    const { id } = req.params;
    const { name, category, description } = req.body;
    try {
        const newProduct = {
            name,
            category,
            description,
        }
        if(req.file) newProduct.image = req.file.path
        const savedProduct = await Product.findOneAndUpdate(
            { _id: id },
            { $set: newProduct },
            { new: true }
        )
        return res.status(200).json({ message:"Succesfully updated product", savedProduct})
    } catch (error) {
        next(error);
    }
}

export const deleteProduduct = async (req, res, next) => {
    const { id } = req.params;
    try {
        const delProduct = await Product.findByIdAndDelete({ _id: id })
        return res.status(200).json({ message: "Succesfully deleted product", delProduct })
    } catch (error) {
        next(error)   
    }
}