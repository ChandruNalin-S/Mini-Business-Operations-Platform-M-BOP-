import db from "../config/database.js";
import { v4 as uuidv4 } from "uuid";


export const createTask = async (req, res)=>{
  try{
    const {project_id, task, project, deadline } = req.body;

    if(!project_id && !task && !project && !deadline){
      return res.status(406).json({message:"All fields are required!"});
    }

    const checktask = await db.query("SELECT task_id FROM tasks WHERE project_id = $1 AND task = $2 AND project = $3 AND status = 'Pending' ;",[project_id, task, project]);

    if(checktask.rows.length > 0){
      return res.status(400).json({message:"Task already recorded and Pending!"});
    }

    const task_id = uuidv4();

    const newTaskRecord =  await db.query("INSERT INTO tasks(task_id, project_id, task, project, deadline) VALUES($1, $2, $3, $4, $5) RETURNING * ;",[task_id, project_id, task, project, deadline]);

    return res.status(201).json({
      message:"Task created successfully.",
      newTaskData: newTaskRecord.rows
    });
  }
  catch(err){
    console.log("Task create issue:",err);
    return res.status(500).json({message:"Issue to create task, Please wait a moment."});
  }
};

export const getTasks = async (req, res)=>{
  try{
    const taskDetails = await db.query("SELECT * FROM tasks");

    if(taskDetails.rows.length === 0){
      return res.status(404).json({message:"No tasks Available!"});
    }

    return res.status(200).json({
      message:"Task details",
      taskData: taskDetails.rows
    });

  }
  catch(err){
    console.log("Issue to Get task Details:",err);
    return res.status(500).json({message:"Issue to Get task details. please wait a moment"});
  }
};


export const updateTask = async (req,res)=>{
  try{
    const {task_id, project_id, task, project, deadline, status} = req.body;

    if(!task_id && !project_id && !project && !task && deadline && !status){
      return res.status(406).json({message:"Not acceptable, All field are required."});
    }

    const checkTask = await db.query("SELECT task_id FROM tasks WHERE task_id = $1",[task_id]);

    if(checkTask.rows.length === 0){
      return res.status(404).json({message:"Task not found!"});
    }

    const [{task_id:taskId}] = checkTask.rows;

    await db.query(
      "UPDATE tasks SET project_id = $1, task = $2, project = $3, deadline = $4, status = $5 WHERE task_id = $6;",
      [project_id, task, project, deadline, status, taskId]
    );

    return res.status(200).json({message:"Task details updated successfully."});

  }
  catch(err){
    console.log("issue in update the Task:",err);
    return res.status(500).json({message:"Issue in Task update, Please wait a moment."});
  }
}


export const deleteTask = async (req,res)=>{
  try{
    const {id} = req.params;

    if(!id){
      return res.status(406).json({message:"Not acceptable, Task id must required!"});
    }

    const checkTask = await db.query("SELECT task_id FROM tasks WHERE task_id = $1;",[id]);

    if(checkTask.rows.length === 0){
      return res.status(404).json({message:"Task Data not found, Must refresh the page or wait for a moment"});
    }

    await db.query("DELETE FROM tasks WHERE task_id = $1;",[id]);

    return res.status(202).json({message:"Task data is deleted successfully."});

  }
  catch(err){
    console.log("issue in delete the task:",err);
    return res.status(500).json({message:"Issue in task delete, Please wait a moment."});
  }
}
