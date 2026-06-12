import mongoose from 'mongoose';

const tokenBlacklistSchema = new mongoose.Schema(
    {
        token:{
            type:String,
            required:[true, "Token is requied to blacklist"],
            unique:[true, "Token is already blacklisted"]
        }
    },
    {timestamps:true}
)

tokenBlacklistSchema.index({ createdAt: 1 }, {
    expireAfterSeconds: 60 * 60 * 24 * 3 // 3 days
})
//it says that the the blacklisted token which is created here will be deleted after 3 days , so that our database will not get store with the garbage values 
export const TokenBlacklist = mongoose.model("TokenBlacklist", tokenBlacklistSchema)