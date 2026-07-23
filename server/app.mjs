import express from "express";
import connectionPool from "./utils/db.mjs";


const app = express();
const port = 4001;
app.use(express.json());

app.get("/test", (req, res) => {
  return res.json("Server API is working 🚀");
});

app.get("/assignments", async (req, res) => {
  try {
    const assignments = await connectionPool.query("SELECT * FROM assignments");
    return res.status(200).json({
      "data": [{ "assignment_data_1": {} }, { "assignment_data_2": {} }, { "assignment_data_3": {} }]
    });
  } catch (error) {
    return res.status(500).json({ "message": "Server could not read assignment because database connection" });
  }
});

app.get("/assignments/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const assignment = await connectionPool.query("SELECT * FROM assignments WHERE id = $1", [id]);
    return res.status(200).json({
      "data": { "assignment_data_1": {} }
    });
  } catch (error) {
    return res.status(404).json({ "message": "Server could not find a requested assignment" });
  }
});

app.put("/assignments/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { title, content, category } = req.body;
    const assignment = await connectionPool.query("UPDATE assignments SET title = $1, content = $2, category = $3 WHERE id = $4", [title, content, category, id]);
    return res.status(200).json({ "message": "Updated assignment successfully" });
  } catch (error) {
    return res.status(404).json({ "message": "Server could not find a requested assignment to update" });
  }
});

app.delete("/assignments/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const assignment = await connectionPool.query("DELETE FROM assignments WHERE id = $1", [id]);

    if (!assignment) {
      return res.status(404).json({ "message": "Server could not find a requested assignment to delete" });
    }

    return res.status(200).json({ "message": "Deleted assignment successfully" });
  } catch (error) {
    return res.status(500).json({ "message": "Server could not delete assignment because database connection" });
  }
});

app.post("/assignments", async (req, res) => {
  try {

    const { title, content, category } = req.body;

    if (!title || !content || !category) {
      return res.status(400).json({
        message: "Server could not create assignment because there are missing data from client",
      });
    }

    await connectionPool.query(
      `INSERT INTO assignments (title, content, category) VALUES ($1, $2, $3)`,
      [title, content, category]
    );

    return res.status(201).json({
      message: "Assignment created successfully",
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server could not create assignment because database connection",
      error: error.message,
    });
  }
});

app.listen(port, () => {
  console.log(`Server is running at ${port}`);
});
