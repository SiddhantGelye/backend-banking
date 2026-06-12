import {Router} from 'express';
import { logoutUser, registerUser, signInUser } from '../controllers/auth.controllers.js';
import { verifyJWT } from '../middleware/auth.middleware.js';


const router = Router();


router.route("/registerUser").post(registerUser);
router.route("/signIn").post(signInUser);
router.route("/logoutUser").post(verifyJWT, logoutUser)


export {router as AuthRouter}
