import mongoose, { model, Schema } from "mongoose";
import express, { Application, Request, Response } from "express";

const app: Application = express();
app.use(express.json());
const port = 4060;

mongoose
  .connect("mongodb://localhost:27017/intensDb")
  .then(() => { 
    console.log("Working DB");
  })

  .catch((err: any) => {
    console.log("An error occurred", err.message);
  });

interface IUser {
  name: string;
  email: string;
  password: string;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
});

const User = model<IUser>("myUsers", userSchema);

app.get("/users", async (request: Request, response: Response) => {
  try {
    const getAllUsers = await User.find();
    response
      .status(200)
      .json({ message: "All users gotten successfully", getAllUsers });
  } catch (err: any) {
    response
      .status(500)
      .json({ message: "An error has occured", err: err.message });
  }
});

app.get("/get-one/:id", async (req: Request, res: Response) => {
  try {
    // const {id} = req.params
    const getAUser = await User.findById(req.params.id);
    if (!getAUser) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ message: "User gotten", getAUser });
  } catch (err: any) {
    res.status(500).json({ message: "An error occured", err: err.message });
  }
});

app.post("/create-user", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await User.findOne({email});

    if (userExists) {
      return res.status(404).json({ message: "User Exists" });
    }

    const newUser = await User.create({
      name,
      email,
      password,
    });

    return res.status(201).json({ message: "User created successfully", data: newUser });
  } catch (err: any) {
    res.status(500).json({ message: "An error occured", err: err.message });
  }
});

app.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as Pick<IUser, "email" | "password">;
    const checkLogin = await User.findOne({ email });
    if (!checkLogin || checkLogin.password !== password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    res.status(200).json({
      message: "Log in successfully",
      status: true,
      name: checkLogin.name,
      email: checkLogin.email,
      _id: checkLogin._id,
    });
  } catch (err: any) {
    res.status(500).json({ message: "An error occured", status: false });
  }
});

app.patch("/update-user/:id", async (req: Request, res: Response) => {
  try {
    const { email, name, password } = req.body as Partial<IUser>;

    const updateUser = await User.findByIdAndUpdate( 
      req.params.id,
      { name, email, password },
      { new: true }
    );
    if (!updateUser) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User updated successfully", updateUser });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.delete("/delete-user/:id", async (req: Request, res: Response) => {
  try {
    const userToDelete = await User.findByIdAndDelete(req.params.id);

    if (!userToDelete) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.status(200).json({ message: "User deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.delete("/delete-every", async (req: Request, res: Response) => {
  try {
    await User.deleteMany();
    return res.status(200).json({ message: "Users deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});
// app.all("*", async (req: Request, res: Response) => {
//   return res.status(200).json({ message: "No routes lead here" });
// });

app.listen(port, () => {
  console.log(`http://localhost:${port}`);
});
