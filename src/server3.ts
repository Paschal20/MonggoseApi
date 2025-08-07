import mongoose, { model, Schema } from "mongoose";
import express, { Application, Request, Response } from "express";
import { error } from "console";

const app: Application = express();
app.use(express.json());
const port = 4060;

mongoose
  .connect("mongodb://localhost:27017/Api")
  .then(() => console.log("Working DB"))
  .catch((err) => console.log("An error has occurred", err.message));

interface IUser {
  name: string;
  email: string;
  password: string;
}

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
});

const User = model("myUsers", userSchema);

app.get("/users", async (req: Request, res: Response) => {
  try {
    const users = await User.find();
    res.status(200).json({ message: "All users gotten successfully", users });
  } catch (err: any) {
    res
      .status(500)
      .json({ message: "An error has occurred", error: err.message });
  }
});

app.get("/get-one/:id", async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User gotten successfully", data: user });
  } catch (err: any) {
    res
      .status(500)
      .json({ message: "An error has occurred", error: err.message });
  }
});

app.post("/create-user", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists)
      return res.status(400).json({ message: "User already exixts" });
    const newUser = await User.create({ name, email, password });
    res
      .status(200)
      .json({ message: "User created successfully", data: newUser });
  } catch (err: any) {
    res
      .status(500)
      .json({ message: "An error has occurred", error: err.message });
  }
});

app.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || user.password !== password)
      return res.status(401).json({ message: "Invaild email or password" });

    res.status(200).json({
      message: "Log in successfully",
      name: user.name,
      email: user.email,
      _id: user._id,
    });
  } catch (err: any) {
    res
      .status(500)
      .json({ message: "An error has occurred", error: err.message });
  }
});

app.patch("/update-user/:id", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, password },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User updated successfully", updated });
  } catch (err: any) {
    res
      .status(500)
      .json({ message: "An error has occurred", error: err.message });
  }
});

app.delete("/delete-user/:id", async (req: Request, res: Response) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User deleted successfully" });
  } catch (err: any) {
    res
      .status(500)
      .json({ message: "An error has occurred", error: err.message });
  }
});

app.delete("/delete-every", async (req: Request, res: Response) => {
  try {
    await User.deleteMany();
    res.status(200).json({ message: "All Users deleted" });
  } catch (err: any) {
    res
      .status(500)
      .json({ message: "An error has occurred", error: err.message });
  }
});

app.listen(port, () => {
  console.log(`http://localhost:${port}`);
});
