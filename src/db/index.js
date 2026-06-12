import mongoose from "mongoose";

const connectDB = async()=>{
    try{
        await mongoose.connect(process.env.MONGOURI)
        console.log("Database connection successfully done")
    }
    catch(e){
        console.log(e)
    }
    
}

export default connectDB;