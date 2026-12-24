import mongoose from "mongoose";

const taskSchema = mongoose.Schema({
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

const taskModel = mongoose.model("Task", taskSchema);

export default taskModel;