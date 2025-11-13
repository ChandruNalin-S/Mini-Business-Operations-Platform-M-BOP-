import db from "../config/database.js";
import { v4 as uuidv4 } from "uuid";


export const createProject = async (req, res)=>{
  try{
    const {client_id, project } = req.body;

    if(!client_id && !project){
      return res.status(406).json({message:"Client id and Project name is required!"});
    }

    const checkProject = await  db.query("SELECT client_id FROM projects WHERE client_id = $1 AND project = $2 AND status = 'In Progress' ;",[client_id, project]);

    if(checkProject.rows.length > 0){
      return res.status(400).json({message:"Project already recorded and Progress!"});
    }

    const project_id = uuidv4();

    const newProjectRecord =  await db.query("INSERT INTO projects(project_id, client_id, project) VALUES($1, $2, $3) RETURNING * ;",[project_id, client_id, project]);

    return res.status(201).json({
      message:"Project created successfully.",
      newProjectData: newProjectRecord.rows
    });
  }
  catch(err){
    console.log("Project create issue:",err);
    return res.status(500).json({message:"Issue to create Project, Please wait a moment."});
  }
};

export const getProjects = async (req, res)=>{
  try{
    const projectDetails = await db.query("SELECT * FROM projects");

    if(projectDetails.rows.length === 0){
      return res.status(404).json({message:"No Project Available!"});
    }

    return res.status(200).json({
      message:"Project details",
      projectData: projectDetails.rows
    });

  }
  catch(err){
    console.log("Issue to Get Project Details:",err);
    return res.status(500).json({message:"Issue to Get Project details. please wait a moment"});
  }
};


export const updateProject = async (req,res)=>{
  try{
    const {project_id, project, client_id, status} = req.body;

    if(!client_id && !project_id && !project && !status){
      return res.status(406).json({message:"Not acceptable, All field are required."});
    }

    const checkProject = await db.query("SELECT project_id FROM projects WHERE project_id = $1",[project_id]);

    if(checkProject.rows.length === 0){
      return res.status(404).json({message:"Project not found!"});
    }

    const [{project_id:projectId}] = checkProject.rows;

    await db.query(
      "UPDATE projects SET client_id = $1, project = $2, status = $3 WHERE project_id = $4;",
      [client_id, project, status, projectId ]
    );

    return res.status(200).json({message:"Project details updated successfully."});

  }
  catch(err){
    console.log("issue in update the project:",err);
    return res.status(500).json({message:"Issue in Project update, Please wait a moment."});
  }
}


export const deleteProject = async (req,res)=>{
  try{
    const {id} = req.params;

    if(!id){
      return res.status(406).json({message:"Not acceptable, Project id must required!"});
    }

    const checkProject = await db.query("SELECT project_id FROM projects WHERE project_id = $1;",[id]);

    if(checkProject.rows.length === 0){
      return res.status(404).json({message:"Project Data not found, Must refresh the page or wait for a moment"});
    }

    await db.query("DELETE FROM projects WHERE project_id = $1;",[id]);

    return res.status(202).json({message:"Project data is deleted successfully."});

  }
  catch(err){
    console.log("issue in delete the project:",err);
    return res.status(500).json({message:"Issue in project delete, Please wait a moment."});
  }
}
