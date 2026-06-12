import { User } from "../models/user.models.js";
import {asyncHandler} from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import jwt from "jsonwebtoken";
import { TokenBlacklist } from "../models/tokenBlacklist.models.js";


const verifyJWT = asyncHandler(async(req, res, next)=>{
    const token = req?.cookies.accessToken;
    if(!token){
        throw new ApiError(401, "Unauthorized Access, No Token Provided");
    }

    const isBlacklisted = await TokenBlacklist.findOne({token})
    if(isBlacklisted){
        return res.status(400).json({
            message:"Unauthorized token, Token is invalid "
        })
    }
    try{
        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

        const user = await User.findById(decodedToken._id).select("-password -refreshToken");
        if(!user){
            throw new ApiError(401, "Invalid Access Token");
        }
        req.user = user;  
        next();
    }
    catch(e){
        throw new ApiError(401, "Invalid Access Token");
    }
})


const verifySystemUser = async(req, res, next)=>{
    const token = req?.cookies.accessToken;
    if(!token){
        return res.status(400).json({
            message:"Unauthorized, Token not available"
        })
    }

    try{
        const decodedToken = await jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

        const user= await User.findById(decodedToken._id).select("-password +systemUser")

        if(!user){
            return res.status(401).json({
                message:"No user found "
            })
        }

        if(!user.systemUser){
            return res.status(403).json({
                message:"Forbidden User, not a system User"
            })
        }
        req.user = user;
        next();
        
    }catch(e){
        return res.status(400).json({
            error:`Error in ${e.message}`,
            message:"Invalid token Access"
        })
    }
}

export {verifyJWT, verifySystemUser}
