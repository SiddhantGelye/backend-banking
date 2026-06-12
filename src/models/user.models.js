import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken'


const userSchema =  new mongoose.Schema(
    {
        email:{
            type:String,
            required:[true, "Email is required for creating a user"],
            trim:true,
            lowercase:true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please fill a valid email address"],
            unique:[true, "Email already exist."]
        },
        name:{
            type:String,
            required:[true, "Name is required for creating an Account"]
        },
        password:{
            type:String,
            required:[true, "Password is required for creating an account"],
            minlenght:[6, "Password should contain more than 6 characters"],
            select: false
        },
        systemUser:{
            type:Boolean,
            default:false,
            immutable:true,
            select:false
        }
    },
    {timestamps:true}
)

userSchema.pre("save", async function(next){
    if(!this.isModified("password")){
        return;
    }

    this.password = await bcrypt.hash(this.password, 10);
})

userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password, this.password);
}

userSchema.methods.generateRefreshToken=  async function(){
    return jwt.sign(
        {
            _id : this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {expiresIn : "1d"}
    )   
}

userSchema.methods.generateAccessToken =  async function(){
    return jwt.sign(
        {
            _id : this._id,
            email: this.email,
            username : this.username
        },
        process.env.ACCESS_TOKEN_SECRET,
        {expiresIn : "1d"}
    )   
}

export const User = mongoose.model("User", userSchema)