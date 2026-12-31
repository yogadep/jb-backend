import { mongoose, Schema} from "mongoose";

const postSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    image: {
        type: String, // Nama file gambar
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'admins',
        required: true
    }
},
{
    timestamps: true,
}
);

postSchema.index({ createdAt: -1 });

const Post = mongoose.model('post', postSchema)

export default Post