import doctorModel from "../models/doctorModel.js";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import appointmentModel from "../models/appointmentModel.js";

const changeAvailability = async (req, res) => {
    try {
        const { docId } = req.body;
        const docData = await doctorModel.findById(docId)
        await doctorModel.findByIdAndUpdate(docId, { available: !docData.available })
        res.json({ success: true, message: "Availability changed" })
    } catch (error) {
        console.log(error)
        res.json(error.message)
    }
}

const doctorList = async (req, res) => {
    try {
        const doctors = await doctorModel.find({}).select(['-password', '-email'])
        res.json({ success: true, doctors, messsage: "Doctors fetched" })
    } catch (error) {
        console.log(error)
        res.json(error.message)
    }
}

const loginDoctor = async (req, res) => {
    try {
        const { email, password } = req.body;
        const doctor = await doctorModel.findOne({ email })
        if (doctor) {
            const flag = await bcrypt.compare(password, doctor.password)
            if (flag) {
                const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET)
                res.json({ success: true, token })
            }
            else {
                res.json({ success: false, message: "Invalid Credential" })
            }
        }
        else {
            res.json({ success: false, message: "Invalid Credential" })
        }
    } catch (error) {
        console.log(error)
        res.json(error.message)
    }
}

const appointmentsDoctor = async (req, res) => {
    try {
        const docId = req.docId
        const appointments = await appointmentModel.find({ docId })

        res.json({ success: true, appointments })
    } catch (error) {
        console.log(error)
        res.json(error.message)
    }
}

const appointmentComplete = async (req, res) => {
    try {

        const { appointmentId } = req.body
        const docId = req.docId

        const appointmentData = await appointmentModel.findById(appointmentId)
        if (appointmentData && appointmentData.docId === docId) {
            await appointmentModel.findByIdAndUpdate(appointmentId, { isCompleted: true })
            return res.json({ success: true, message: 'Appointment Completed' })
        }
        else {
            return res.json({ success: false, message: 'Mark Failed' })
        }

    } catch (error) {
        console.log(error)
        res.json(error.message)
    }
}

const appointmentCancel = async (req, res) => {
    try {

        const { appointmentId } = req.body
        const docId = req.docId

        const appointmentData = await appointmentModel.findById(appointmentId)
        if (appointmentData && appointmentData.docId === docId) {
            await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })
            return res.json({ success: true, message: 'Appointment canelled' })
        }
        else {
            return res.json({ success: false, message: 'Cancellaton Failed' })
        }

    } catch (error) {
        console.log(error)
        res.json(error.message)
    }
}

const doctorDashboard = async (req, res) => {
    try {

        const docId = req.docId
        const appointments = await appointmentModel.find({ docId })

        let earnings = 0;

        appointments.map((item) => {
            if (item.isCompleted || item.payment) {
                earnings += item.amount
            }
        })

        let patients = []
        appointments.map((item) => {
            if (!patients.includes(item.userId)) {
                patients.push(item.userId)
            }
        })

        const dashData = {
            earnings,
            appointments: appointments.length,
            patients: patients.length,
            latestAppointment: appointments.reverse().slice(0, 5)
        }


        res.json({ success: true, dashData })

    } catch (error) {
        console.log(error)
        res.json(error.message)
    }
}

const doctorProfile = async (req, res) => {
    try {
        const docId = req.docId
        const docData = await doctorModel.findById(docId).select('-password')
        console.log(docData)
        if (!docData) {
            return res.json({ success: false, message: "Data not found" })
        }
        return res.json({ success: true, docData })

    } catch (error) {
        console.log(error)
        res.json(error.message)
    }
}

const updateDoctorProfile = async (req, res) => {
    try {

        const docId = req.docId
        const { fees, address, available } = req.body

        await doctorModel.findByIdAndUpdate(docId, { fees, address, available })
        res.json({ success: true, message: "Profile Updated" })

    } catch (error) {
        console.log(error)
        res.json(error.message)
    }
}



export { changeAvailability, doctorList, loginDoctor, appointmentsDoctor, appointmentComplete, appointmentCancel, doctorDashboard, doctorProfile, updateDoctorProfile }