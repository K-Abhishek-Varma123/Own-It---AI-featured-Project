import taskModel from "../model/task.model.js";
import historyModel from "../model/history.model.js";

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
        const userId = req.userId;
        const task = await taskModel.findOne({
            _id: id,
            userId
        });
        if(!task)
        {
            return res.status(400).json({
                message: "Task Not found"
            })
        }
        const history = await historyModel.create({
            userId,
            description: task.description,
            isCompleted: false
        });
        const deletedTask = await taskModel.findOneAndDelete({
            _id: id,
            userId
        });
        if(!deletedTask)
        {
            await historyModel.findByIdAndDelete(history._id);
            return res.status(400).json({
                message: "Task Not found"
            });
        }
        res.status(200).json({
            message: "Task Deleted Successfully",
            task: deletedTask,
            history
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

async function getHistory(req,res)
{
    try{
        const history = await historyModel.find({
            userId: req.userId
        }).sort({ createdAt: -1 });
        return res.status(200).json({
            message: "History fetched successfully",
            history
        });
    }
    catch(err)
    {
        console.log(err.message || "Failed to fetch task history");
        return res.status(500).json({
            message: "Error on fetching task history"
        });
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
async function done(req,res)
{
    try{
        const userId = req.userId;
        const { id } = req.params;
        const task = await taskModel.findOne({
            _id: id,
            userId
        });
        if(!task)
        {
            return res.status(404).json({
                message: "Task not found"
            });
        }
        const history = await historyModel.create({
            userId,
            description: task.description,
            isCompleted: true
        });
        const deletedTask = await taskModel.findOneAndDelete({
            _id: id,
            userId
        });
        if(!deletedTask)
        {
            await historyModel.findByIdAndDelete(history._id);
            return res.status(404).json({
                message: "Task not found"
            });
        }
        return res.status(200).json({
            message: "Task completed successfully",
            task: history,
            history
        });
    }
    catch(err)
    {
        console.log(err.message || "Failed to complete task");
        return res.status(500).json({
            message: "Failed to complete task"
        });
    }
}
export async function findMyTasks(userId) {
    return taskModel.find({ userId })
                    .sort({ createdAt: -1, _id: -1 })
                    .limit(3);
}

export async function getMyTasks(params) {
    try{
        const tasks = await findMyTasks(params);
        return tasks;
    }
    catch(err)
    {
        console.log(err.message || "failed to fetch tasks");
        return res.status(500).json({
            message: "Server error while fetching tasks"
        })
    }
}

export default { getTask, createTask, deleteTask, updateTask, getOneTask, getHistory, done, getMyTasks };