import validator from "validator"
import bcrypt from "bcrypt"
import {v2 as cloudinary} from "cloudinary"
import doctorModel from "../models/doctorModel.js"
import jwt from "jsonwebtoken"
import appointmentModel from "../models/appointmentModel.js"
import userModel from '../models/userModel.js'

const addDoctor = async(req,res)=>{

    try {
        const {name,email,password,speciality,degree,experience,about,fees,address} = req.body
        const imageFile = req.file
        
        if(!imageFile || !name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address){
            return res.json({success:false,message:"fill all details"})
        }

        if(!validator.isEmail(email)){
            return res.json({message:"invalid email"})
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password,salt)

        const imageUpload = await cloudinary.uploader.upload(imageFile.path,{resource_type:"image"})
        const imageUrl = imageUpload.secure_url

        const doctorData = {
            name,
            email,
            password:hashedPassword,
            image:imageUrl,
            speciality,
            degree,
            experience,
            fees,
            // We are getting address in object format we need to convert it into string
            address:JSON.parse(address),
            about,
            date:Date.now()
        }

        const newDoctor = new doctorModel(doctorData)
        await newDoctor.save()

        res.json({success:true,message:"doctor added"})

        
    } catch (error) {
        res.json(error.message)
        throw new Error(error.message)
    }
}

const loginAdmin = async(req,res)=>{
    try {
        const {email,password} = req.body

        if(!email || !password){
            res.json({message:"fill all fields"})
        }
        if(email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD){
            const token = jwt.sign(email+password,process.env.JWT_SECRET)

            res.json({message:"Admin logged in",token,success:"true"})
        }
        else{
            res.json({message:"Invalid credentials"})
        }

    } catch (error) {
        res.json(error.message)
        console.log(error.message)
    }
}

const allDoctors = async(req,res)=>{
    try {
        const doctors = await doctorModel.find({}).select('-password')
        res.json({success:true,doctors})

    } catch (error) {
        res.json(error.message)
        console.log(error.message)
    }
}

const appointmentsAdmin = async(req,res)=>{
    try {
        
        const appointments = await appointmentModel.find({})
        res.json({success:true,appointments})

    } catch (error) {
         res.json(error.message)
        console.log(error.message)
    }
}

const appointmentCancel = async(req,res)=>{
   try {
      
      const {appointmentId} = req.body

      const appointmentData = await appointmentModel.findById(appointmentId)
      
       await appointmentModel.findByIdAndUpdate(appointmentId,{cancelled:true})
 
       const {docId,slotDate,slotTime} = appointmentData
       const doctorData = await doctorModel.findById(docId)

       let slots_booked = doctorData.slots_booked

       slots_booked[slotDate] = slots_booked[slotDate].filter((e)=>e!==slotTime)

       await doctorModel.findByIdAndUpdate(docId,{slots_booked})

       res.json({success:true,message:"Appointment cancelled"})
   } catch (error) {
      console.log(error)
      res.json({message:error.message})
   }
}

const adminDashboard = async(req,res)=>{
    try {
        
      const doctors = await doctorModel.find({})
      const appointments = await appointmentModel.find({})
      const users = await userModel.find({})

      const dashData = {
        doctors:doctors.length,
        patients:users.length,
        appointments:appointments.length,
        // To get latest appointments we did reverse
        latestAppointments:[...appointments].reverse().slice(0,5)
      };

      res.json({success:true,dashData})

    } catch (error) {
        console.log(error)
      res.json({message:error.message})
    }
}


export {addDoctor,loginAdmin,allDoctors,appointmentsAdmin,appointmentCancel,adminDashboard} 