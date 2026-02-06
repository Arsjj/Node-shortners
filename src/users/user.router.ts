import { Router } from "express";
import { createUser, loginUser, logoutUser } from "./user.controller";

const userRouter = Router()

userRouter.post('/sign-up', createUser);
userRouter.post('/login', loginUser);
userRouter.post('/logout', logoutUser)

export default userRouter;