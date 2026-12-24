import taskModel from "../model/task.model.js";

async function getTask(req,res)
{
    try{
        const userId = req.userId;
        const task = await taskModel.find({
            userId
        });
        res.status(200).json({
            message: "Fetched Successfully",
            task
        });
    }
    catch(err)
    {
        console.log(err.message || "failed to fetch the tasks");
        return res.status(500).json({
            message: "Error on fetching the tasks"
        })
    }
}

async function createTask(req,res) {
    try{
        const { description } = req.body;
        if(!description)
        {
            return res.status(401).json({
                message: "description missing"
            })
        }
        const id = req.userId;

        const task = await taskModel.create({
            userId: id,
            description
        });
        res.status(201).json({
            message: "task created successfully",
            task
        });
    }
    catch(err)
    {
        console.log(err.message || "failed to create task");
        return res.status(500).json({
            message: "Error on creating task"
        });
    }
}
async function deleteTask(req,res)
{
    try{
        const { id } = req.params;
        const task = await taskModel.findOneAndDelete({
            _id: id
        });
        if(!task)
        {
            return res.status(400).json({
                message: "Task Not found"
            })
        }
        res.status(200).json({
            message: "Task Deleted Successfully",
            task // to store in history.
        });
    }
    catch(err)
    {
        console.log(err.message || "Unable to delete task");
        return res.status(500).json({
            message: "Failed to delete task"
        })
    }
}

async function updateTask(req,res) {
    try{
        const { description }  = req.body;
        const { id } = req.params;
        const userId = req.userId;
        const task = await taskModel.findOneAndUpdate(
        {
            _id: id,
            userId
        },
        {
            description
        },
        {
            new:true,
            runValidators: true
        });
        if(!task)
        {
            return res.status(409).json({
                message: "Updation failed task not found"
            })
        }
        res.status(200).json({
            message: "Task Successfully Updated",
            task
        });
    }
    catch (error) {
        // Catches invalid MongoDB ObjectIds (CastError) or validation errors
        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid task ID format" });
        }
        return res.status(500).json({ 
            message: "Internal server error", 
            error: error.message 
        });
    }
}

async function getOneTask(req,res)
{
    try{
        const { id } = req.params;
        const userId  = req.userId;
        const task = await taskModel.findOne({
            _id: id,
            userId
        })
    
        if(!task)
        {
            return res.status(409).json({
                message: "Task not exist"
            })
        }
        res.status(200).json({
            message: "Task fetched successfully",
            task
        });
    }
    catch(err)
    {
        console.log(err.message || "Failed to fetch the task");
        return res.status(500).json({
            message: "Internal server error"
        })
    }
}
//should write.
async function done(req,res)
{

}

export default { getTask, createTask, deleteTask, updateTask, getOneTask };