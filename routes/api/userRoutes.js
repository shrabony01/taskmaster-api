import { Router } from "express";
import User from "../../models/User.js";
import { signToken } from "../../utils/auth.js";

const router = Router();
// POST /api/users/register - Register a new user and return a signed JWT
router.post('/register',async (requestAnimationFrame,res)=>{
    try{
        const {username,email,password} = req.body;

        if(!username || !email || !password){
            return res .status(400).json({message: 'Username, email, and password are required.'});
        }
        const existingUser = await User.findOne({email:email.toLoweCase() });
        if(existingUser){
            return res .status(400).json({message : 'A user with this email already exists.'});
        }

        const user = await User.create({username, email, password});
        const token = signToken(user);

        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(201).json({token, user: userResponse});
    }catch(err){
        res.status(400).json({ message: err.message });
    }
});
// POST /api/users/login - Validate credentials and return a signed JWT
router.post('/login',async(req,res)=>{
    try{
        const {email, password} = req.body;

        if(!email || !password){
            return res.status(400).json({message: 'Email and password are required.' });
        }

        const user = await User.findOne({ email: email.toLowerCase()});
        if(!user){
            return res.status(401).json({ message: 'Invalid email or password.' });
        }
        const isMatch = await user.isCorrectPassword(password);
        if(!isMatch){
            return res.status(401).json({ message: 'Invalid email or password.' });
        }
        const token= signToken(user);
        const userResponse = user.toObject();
        delete userResponse.password;

        res.json({token, user:userResponse});
    }catch(err){
        res.status(500).json({ message: err.message });
    }
});
export default router;