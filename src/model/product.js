import mongoose from "mongoose";

export const CATEGORIES = [
    'wedding',
    'prewededding',
    'graduation',
    'other',
    'studio',
    'maternity',
    'product'
];

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        enum: CATEGORIES,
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

productSchema.index({ category: 1, createdAt: -1 });
productSchema.index({ createdAt: -1 });

const Product = mongoose.model("Product", productSchema);

export default Product;
