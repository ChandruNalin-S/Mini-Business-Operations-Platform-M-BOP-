import db from "../config/database.js";
import { v4 as uuidv4 } from "uuid";

/**
 req.user: {
    user_id: 'bb9d12e0-f4f8-499d-9106-70cfe354d91d',
    email: 'chandrusakthivelc@gmail.com',
    role: 'admin',
    iat: 1762853748,
    exp: 1762854348
  }
*/

export const createClient = async (req, res)=>{
  try{
    const {name, email} = req.body;

    if(!name && !email){
      return res.status(406).json({message:"Name and Email is required!"});
    }

    const checkClient = await  db.query("SELECT email FROM clients WHERE email = $1 AND status = 'Active';",[email]);

    if(checkClient.rows.length > 0){
      return res.status(400).json({message:"Email already exists and is active!"});
    }

    const client_id = uuidv4();

    const newClientRecord =  await db.query("INSERT INTO clients(client_id, name, email) VALUES($1, $2, $3) RETURNING * ; ",[client_id, name, email]);

    return res.status(201).json({
      message:"Client created successfully.",
      newClientData: newClientRecord.rows
    });
  }
  catch(err){
    console.log("client create issue:",err);
    return res.status(500).json({message:"Issue to create client, Please wait a moment."});
  }
};

export const getClients = async (req, res)=>{
  try{
    const clientDetails = await db.query("SELECT * FROM clients");

    if(clientDetails.rows.length === 0){
      return res.status(404).json({message:"No Client Available!"});
    }

    return res.status(200).json({
      message:"Clients details",
      clientsData: clientDetails.rows
    });

  }
  catch(err){
    console.log("Issue to Get Client Details:",err);
    return res.status(500).json({message:"Issue to Get Client details. please wait a moment"});
  }
};


export const updateClient = async (req,res)=>{
  try{
    const {client_id, name, email, status} = req.body;

    if(!client_id && !name && !email && !status){
      return res.status(406).json({message:"Not acceptable, All field are required."});
    }

    const checkClient = await db.query("SELECT client_id FROM clients WHERE client_id = $1",[client_id]);

    if(checkClient.rows.length === 0){
      return res.status(404).json({message:"Client not found!"});
    }

    const [{client_id:clientId}] = checkClient.rows;

    await db.query(
      "UPDATE clients SET name = $1, status = $2, email = $3 WHERE client_id = $4;",
      [name, status, email, clientId]
    );

    return res.status(200).json({message:"Client details updated successfully."});

  }
  catch(err){
    console.log("issue in update the client:",err);
    return res.status(500).json({message:"Issue in Client update, Please wait a moment."});
  }
}


export const deleteClient = async (req,res)=>{
  try{
    const {id} = req.params;

    if(!id){
      return res.status(406).json({message:"Not acceptable, Must client id required!"});
    }

    const checkClient = await db.query("SELECT client_id FROM clients WHERE client_id = $1;",[id]);

    if(checkClient.rows.length === 0){
      return res.status(404).json({message:"Client Data not found, Must refresh the page or wait for a moment"});
    }

    await db.query("DELETE FROM clients WHERE client_id = $1;",[id]);

    return res.status(202).json({message:"Client data is deleted successfully."});

  }
  catch(err){
    console.log("issue in delete the client:",err);
    return res.status(500).json({message:"Issue in Client delete, Please wait a moment."});
  }
}
