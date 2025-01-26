import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        enum: [
            'wedding',
            'prewededding',
            'graduation',
            'other',
            'studio',
            'maternity',
            'product'
         ],
        required: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    image: {
        type: String,
        required: true
    }
},
{
    timestamps: true
});

const Product = mongoose.model("Product", productSchema);

export default Product;
