import db from "../config/database.js";


export const getDashboardDetails = async (req, res)=>{
  try {
    
    const clients = await db.query("SELECT COUNT(*) FROM clients WHERE status = 'Active'");
    
    const projects = await db.query("SELECT COUNT(*) FROM projects WHERE status = 'In Progress'");
    
    const pendingTasks = await db.query("SELECT COUNT(*) FROM tasks WHERE status = 'Pending'");
    
    const completedTasks = await db.query("SELECT COUNT(*) FROM tasks WHERE status = 'Completed'");

    res.json({
      activeClients: Number(clients.rows[0].count),
      projectsInProgress: Number(projects.rows[0].count),
      pendingTasks: Number(pendingTasks.rows[0].count),
      completedTasks: Number(completedTasks.rows[0].count),
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);
    res.status(500).json({ message: "Server Error" });
  }
}