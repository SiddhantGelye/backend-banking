import mongoose from 'mongoose';

import { User } from '../models/user.models.js';
import { TokenBlacklist } from '../models/tokenBlacklist.models.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import { sendEmail, userRegistrationEmailGenContent } from '../services/sendEmail.services.js';

/**
 * -user registration controller
 * -POST /api/v1/user/registerUser
 */
const registerUser  = asyncHandler(async(req, res)=>{
    const {email,  name, password} = req.body;
    const existingUser = await User.findOne({email})
    if(existingUser){
        throw new ApiError(401, "user Already Exist");
    }
    const user = await User.create({
        email, name, password 
    })

    const createdUser = await User.findById(user._id).select(
        "-password "
    )

    res.status(201)
    .json(
        new ApiResponse(201, {user : createdUser}, "User registered successfully. Please check your email to verify your account")
    )

   await sendEmail({
        email: user?.email,
        subject: "User Registration",
        mailgenContent: await userRegistrationEmailGenContent(user.name)
    })
    return;
});

/**
 * -User signIn controller
 * -POST /api/v1/user/signIn
 */

const signInUser = asyncHandler(async(req, res)=>{
    const options = {
        httpOnly: true,
        secure:true
    }
    const {email, password} = req.body;
    if(!email){
        throw new ApiError(401, "Email is required")
    }

    if(!password){
        throw new ApiError(401, "Password is requireds")
    }

    const user = await User.findOne({email}).select("+password +systemUser ")
    res.clearCookie("accessToken", options);
    if(!user){
        return res.status(401).json(new ApiError( {statusCode:401,  message:"User not found"}))
    }


    const isPasswordValid = await user.isPasswordCorrect(password);
    if(!isPasswordValid){
        throw new ApiError(401, "Invalid Credentials")
    }
    

    const accessToken = await user.generateAccessToken();

    const loggedInUser = await User.findById(user._id).select("-password")

     
    

    

    return res
            .status(201)
            .cookie('accessToken', accessToken, options)
            .json(
                new ApiResponse(
                    200,
                    {
                        user:loggedInUser,
                    },
                    "User logged In successfully"
                )
            )

})

const logoutUser = asyncHandler(async(req, res)=>{
    //whenever user log out and the access Token get deleted from the cookies, but what if our token get visible to the other person, so even after logging out the hacker have the access to the database if they have our access Token , so we have to make a token blacklisting after logging out ,.
    const userId = req.user._id;

    const user = await User.findById(userId);
    const token = req?.cookies.accessToken;

    if(!token ){
        return res.status(200).json({
            message:"User logged out successfully"
        })
    }

    const options = {
        httpOnly : true, // this will be secure cookies
        secure: true // only browser can manipute this cookies
    }
    //clearing the cookies 
    await TokenBlacklist.create({token})
    res.clearCookie("accessToken", options);
    // res.clearCookie("refreshToken", options);        
    return res.status(200).json(new ApiResponse(200,{}, "User logged out successfully"))
})


export {registerUser, signInUser, logoutUser}