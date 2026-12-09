import express from "express";
import { validateLogin, validateSignup , validateForgotPassword, validateResetPassword} from "../validations/auth.validation.js";
import { loginCustomer, registerCustomer, forgotPassword, resetPassword} from "../controllers/auth.controller.js";


const router = express.Router();

router.post("/register", validateSignup, registerCustomer);
router.post("/login", validateLogin, loginCustomer);
router.post("/forgot-password", validateForgotPassword, forgotPassword);
router.post("/reset-password", validateResetPassword, resetPassword)


export default router;
