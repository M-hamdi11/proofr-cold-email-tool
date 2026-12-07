import mongoose from "mongoose";


export async function db_connect(){
    await mongoose.connect(process.env.MONGOURI as string)
    console.log("database connected successfully")

}