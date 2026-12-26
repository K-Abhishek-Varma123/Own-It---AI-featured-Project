import mongoose from "mongoose";

const aiHistorySchema = mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true
    },
    prompt: {
        type: String,
        required: true,
        trim: true
    },
    reply: {
        type: String,
        required: true
    }
},{
    timestamps: true
});

const aiHistoryModel = mongoose.model("aihistory", aiHistorySchema);

export default aiHistoryModel;