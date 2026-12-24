import mongoose from "mongoose";

const history = mongoose.Schema({
    userId : {
        type: String,
        required:true,
        index: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    isCompleted:{
        type: Boolean,
        default: false
    }
},{
    timestamps: true
});

const historyModel = mongoose.model("history",history);

export default historyModel;